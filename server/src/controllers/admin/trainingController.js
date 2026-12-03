import dotenv from "dotenv";
import TrainingLog from "../../models/trainingLog.model.js";
import BotResponse from "../../models/botResponse.model.js";
import NluIntent from "../../models/nluIntent.model.js";
import Story from "../../models/story.model.js";
import Rule from "../../models/rule.model.js";
import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs/promises";
import path from "path";
import yaml from "js-yaml";

// Load environment variables FIRST
dotenv.config();

const execAsync = promisify(exec);

// Rasa project path (adjust based on your setup)
// const RASA_PATH = process.env.RASA_PATH;
// const DOMAIN_FILE = process.env.DOMAIN_FILE;
// const MODELS_PATH = process.env.MODELS_PATH;

// const NLU_FILE = path.join(RASA_PATH, "data", "nlu.yml");
// const STORIES_FILE = path.join(RASA_PATH, "data", "stories.yml");
// const RULES_FILE = path.join(RASA_PATH, "data", "rules.yml");


// Local Rasa paths are optional.
// Production Rasa runs as a separate service.
const RASA_PATH = process.env.RASA_PATH || null;
const DOMAIN_FILE = process.env.DOMAIN_FILE || null;
const MODELS_PATH = process.env.MODELS_PATH || null;

const NLU_FILE = RASA_PATH
  ? path.join(RASA_PATH, "data", "nlu.yml")
  : null;

const STORIES_FILE = RASA_PATH
  ? path.join(RASA_PATH, "data", "stories.yml")
  : null;

const RULES_FILE = RASA_PATH
  ? path.join(RASA_PATH, "data", "rules.yml")
  : null;

  

function clean(value = "") {
  return String(value || "").trim();
}

function normalizeExampleText(value = "") {
  return String(value || "")
    .replace(/\u00A0/g, " ")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .trim();
}

function buildNluYaml(intents = []) {
  const lines = ['version: "3.1"', "", "nlu:"];

  intents.forEach((intent) => {
    const intentName = clean(intent.intentName);
    if (!intentName || intentName.startsWith("utter_")) return;

    const validExamples = (intent.examples || [])
      .map((ex) => normalizeExampleText(ex))
      .filter(Boolean);

    if (validExamples.length === 0) return;

    lines.push(`- intent: ${intentName}`);
    lines.push(`  examples: |`);

    validExamples.forEach((ex) => {
      lines.push(`    - ${ex}`);
    });

    lines.push("");
  });

  return lines.join("\n");
}

function toUtterName(value = "") {
  const name = clean(value);
  if (!name) return "";
  return name.startsWith("utter_") ? name : `utter_${name}`;
}

function normalizeActionName(value = "") {
  return clean(value);
}

function isCustomAction(value = "") {
  return clean(value).startsWith("action_");
}

function isUtterAction(value = "") {
  return clean(value).startsWith("utter_");
}

function toActionName(value = "") {
  const name = clean(value);
  if (!name) return "";

  if (name.startsWith("utter_") || name.startsWith("action_")) {
    return name;
  }
  return `utter_${name}`; // default to utterance
}

function normalizeButtons(buttons = []) {
  if (!Array.isArray(buttons) || buttons.length === 0) return undefined;

  return buttons
    .map((btn) => ({
      title: clean(btn?.title),
      payload: clean(btn?.payload),
    }))
    .filter((btn) => btn.title && btn.payload);
}

async function loadDomainFile() {
  const domainContent = await fs.readFile(DOMAIN_FILE, "utf8");
  return yaml.load(domainContent) || {};
}

async function validateTrainingDataConsistency() {
  const [responses, nluIntents, stories, rules] = await Promise.all([
    BotResponse.find({ isActive: true }).lean(),
    NluIntent.find({ isActive: true }).lean(),
    Story.find({ isActive: true }).lean(),
    Rule.find({ isActive: true }).lean(),
  ]);

  const nluIntentSet = new Set(
    nluIntents.map((i) => clean(i.intentName)).filter(Boolean),
  );

  const responseSet = new Set(
    responses.map((r) => toUtterName(r.intentName)).filter(Boolean),
  );

  const missingIntentsInNlu = new Set();
  const missingResponses = new Set();
  const customActions = new Set();

  const invalidIntentSteps = new Set();

  const inspectSteps = (items) => {
    items.forEach((item) => {
      if (!Array.isArray(item.steps)) return;

      item.steps.forEach((step) => {
        const value = clean(step.value);

        if (step.type === "intent" && value) {
          if (value.startsWith("utter_") || value.startsWith("action_")) {
            invalidIntentSteps.add(value);
          } else if (!nluIntentSet.has(value)) {
            missingIntentsInNlu.add(value);
          }
        }

        if (step.type === "action" && value) {
          if (value.startsWith("utter_")) {
            if (!responseSet.has(value)) {
              missingResponses.add(value);
            }
          } else if (value.startsWith("action_")) {
            customActions.add(value);
          } else {
            missingResponses.add(toActionName(value));
          }
        }
      });
    });
  };

  inspectSteps(stories);
  inspectSteps(rules);

  return {
    valid:
      missingIntentsInNlu.size === 0 &&
      missingResponses.size === 0 &&
      invalidIntentSteps.size === 0,
    missingIntentsInNlu: [...missingIntentsInNlu],
    missingResponses: [...missingResponses],
    invalidIntentSteps: [...invalidIntentSteps],
    customActions: [...customActions],
  };
}

async function writeYamlFile(filePath, data) {
  const yamlContent = yaml.dump(data, {
    lineWidth: -1,
    noRefs: true,
  });

  await fs.writeFile(filePath, yamlContent, "utf8");
}

async function buildDomainData() {
  const [responses, nluIntents, stories, rules] = await Promise.all([
    BotResponse.find({ isActive: true }).lean(),
    NluIntent.find({ isActive: true }).lean(),
    Story.find({ isActive: true }).lean(),
    Rule.find({ isActive: true }).lean(),
  ]);

  // Start fresh - Do NOT trust existing domain.yml completely
  let domainData = { version: "3.1" };

  // 1. Collect Real User Intents ONLY
  const intentSet = new Set();

  // From NLU
  nluIntents.forEach((i) => {
    const name = clean(i.intentName);
    if (name && !name.startsWith("utter_")) {
      intentSet.add(name);
    }
  });

  // From Stories & Rules
  const collectIntents = (items) => {
    items.forEach((item) => {
      if (!Array.isArray(item.steps)) return;
      item.steps.forEach((step) => {
        if (step.type === "intent") {
          const name = clean(step.value);
          if (name && !name.startsWith("utter_")) {
            intentSet.add(name);
          }
        }
      });
    });
  };

  collectIntents(stories);
  collectIntents(rules);

  // 2. Responses (utterances)
  const responsesObj = {};

  responses.forEach((res) => {
    const key = toUtterName(res.intentName);
    if (!key) return;

    const formattedResponses = Array.isArray(res.responses)
      ? res.responses
          .map((r) => {
            const item = {};
            if (clean(r.text)) item.text = clean(r.text);
            if (clean(r.image)) item.image = clean(r.image);
            const buttons = normalizeButtons(r.buttons);
            if (buttons?.length) item.buttons = buttons;
            return item;
          })
          .filter((item) => Object.keys(item).length > 0)
      : [];

    if (formattedResponses.length > 0) {
      responsesObj[key] = formattedResponses;
    }
  });

  // 3. Add fallback responses for utterances used in stories/rules
  const usedUtterances = new Set();
  [...stories, ...rules].forEach((item) => {
    if (!Array.isArray(item.steps)) return;
    item.steps.forEach((step) => {
      if (step.type === "action") {
        const act = clean(step.value);
        if (act.startsWith("utter_")) {
          usedUtterances.add(act);
        }
      }
    });
  });

  usedUtterances.forEach((utter) => {
    if (!responsesObj[utter]) {
      responsesObj[utter] = [
        { text: `Default response for ${utter.replace("utter_", "")}` }
      ];
    }
  });

  // 4. Custom Actions
  const customActions = new Set();
  [...stories, ...rules].forEach((item) => {
    if (!Array.isArray(item.steps)) return;
    item.steps.forEach((step) => {
      if (step.type === "action") {
        const act = clean(step.value);
        if (act.startsWith("action_")) {
          customActions.add(act);
        }
      }
    });
  });

  // Final Assembly
  domainData.intents = [...intentSet].sort();
  domainData.responses = responsesObj;
  domainData.actions = [...customActions].sort();

  return {
    domainData,
    stats: {
      intentCount: intentSet.size,
      responseCount: Object.keys(responsesObj).length,
      actionCount: customActions.size,
    },
  };
}

async function buildNluData() {
  const intents = await NluIntent.find({ isActive: true }).lean();

  const filteredIntents = intents
    .map((intent) => {
      const intentName = clean(intent.intentName);
      if (!intentName || intentName.startsWith("utter_")) return null;

      const validExamples = (intent.examples || [])
        .map((ex) => normalizeExampleText(ex))
        .filter(Boolean);

      if (validExamples.length === 0) return null;

      return {
        intentName,
        examples: validExamples,
      };
    })
    .filter(Boolean);

  const yamlContent = buildNluYaml(filteredIntents);

  return {
    yamlContent,
    count: filteredIntents.length,
  };
}

async function buildStoriesData() {
  const stories = await Story.find({ isActive: true }).lean();

  const storiesData = {
    version: "3.1",
    stories: [],
  };

  stories.forEach((story) => {
    const storyName = clean(story.storyName);
    if (!storyName) return;

    const storyObj = {
      story: storyName,
      steps: [],
    };

    if (Array.isArray(story.steps)) {
      story.steps.forEach((step) => {
        const value = clean(step.value);
        if (!value) return;

        if (step.type === "intent") {
          storyObj.steps.push({ intent: value });
        } else if (step.type === "action") {
          storyObj.steps.push({ action: toActionName(value) });
        }
      });
    }

    if (storyObj.steps.length > 0) {
      storiesData.stories.push(storyObj);
    }
  });

  return {
    storiesData,
    count: stories.length,
  };
}

async function buildRulesData() {
  const rules = await Rule.find({ isActive: true }).lean();

  const rulesData = {
    version: "3.1",
    rules: [],
  };

  rules.forEach((rule) => {
    const ruleName = clean(rule.ruleName);
    if (!ruleName) return;

    const ruleObj = {
      rule: ruleName,
      steps: [],
    };

    if (Array.isArray(rule.steps)) {
      rule.steps.forEach((step) => {
        const value = clean(step.value);
        if (!value) return;

        if (step.type === "intent") {
          ruleObj.steps.push({ intent: value });
        } else if (step.type === "action") {
          ruleObj.steps.push({ action: toActionName(value) }); // ← Important
        }
      });
    }

    if (ruleObj.steps.length > 0) {
      rulesData.rules.push(ruleObj);
    }
  });

  return {
    rulesData,
    count: rules.length,
  };
}

/**
 * @desc    Sync bot responses from DB to domain.yml
 * @route   POST /api/admin/training/sync
 * @access  Private (Admin with canTrainBot permission)
 */

export const syncResponsesToDomain = async (req, res) => {
  try {
    res.json({
      success: true,
      message: "Responses are now handled inside buildDomainData() - No action needed",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Start Rasa training
 * @route   POST /api/admin/training/start
 * @access  Private
 */
export const startTraining = async (req, res) => {
  try {
    const validation = await validateTrainingDataConsistency();

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "Training data invalid",
        data: validation,
      });
    }

    const version = `v${Date.now()}`;

    const trainingLog = await TrainingLog.create({
      version,
      status: "in-progress",
      triggeredBy: req.admin._id,
      startedAt: new Date(),
      changes: req.body.changes || [],
    });

    res.json({
      success: true,
      message: "Training started successfully. Syncing data...",
      data: { trainingId: trainingLog._id, version },
    });

    executeTraining(trainingLog._id, version);
  } catch (error) {
    console.error("Start training error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Execute Rasa training (background process)
 */

async function executeTraining(trainingLogId, version) {
  try {
    const startTime = Date.now();

    await TrainingLog.findByIdAndUpdate(trainingLogId, {
      status: "in-progress",
    });

    console.log(`🔄 [${version}] Syncing latest data before training...`);

    // 🔥 FORCE SYNC BEFORE TRAINING
    await syncAllTrainingDataInternal();

    console.log(`✅ [${version}] Sync completed. Starting Rasa training...`);

    const { stdout, stderr } = await execAsync(
      `"C:/Users/LENOVO/ngo-chatbot/rasa-bot/venv/Scripts/rasa.exe" train`,
      {
        cwd: RASA_PATH,
        timeout: 900000, // 15 minutes
      },
    );

    const endTime = Date.now();
    const trainingTime = Math.round((endTime - startTime) / 1000);

    // Get latest model
    const modelFiles = await fs.readdir(MODELS_PATH).catch(() => []);
    const latestModel = modelFiles
      .filter((f) => f.endsWith(".tar.gz"))
      .sort()
      .reverse()[0];

    const modelPath = latestModel ? path.join(MODELS_PATH, latestModel) : null;

    await TrainingLog.findByIdAndUpdate(trainingLogId, {
      status: "completed",
      completedAt: new Date(),
      modelPath,
      logs: stdout + (stderr ? "\n" + stderr : ""),
      metrics: { trainingTime },
    });

    console.log(`✅ Training completed: ${version} in ${trainingTime}s`);
  } catch (error) {
    console.error("❌ Training failed:", error.message);

    await TrainingLog.findByIdAndUpdate(trainingLogId, {
      status: "failed",
      completedAt: new Date(),
      error: error.message,
      logs: error.stderr || error.stdout || error.message,
    });
  }
}


// Internal sync function (without HTTP response)
// Internal sync (no HTTP response)
async function syncAllTrainingDataInternal() {
  try {
    console.log("🚀 Starting FULL SYNC before training...");
    console.log("📍 RASA_PATH being used:", RASA_PATH);
    console.log("📍 NLU_FILE path:", NLU_FILE);

    // Force delete old files to ensure clean write
    await Promise.allSettled([
      fs.unlink(NLU_FILE).catch(() => {}),
      fs.unlink(STORIES_FILE).catch(() => {}),
      fs.unlink(RULES_FILE).catch(() => {}),
    ]);

    // 1. Domain
    console.log("📤 Syncing Domain...");
    const domainResult = await buildDomainData();
    await writeYamlFile(DOMAIN_FILE, domainResult.domainData);
    console.log(
      `✅ Domain synced | Intents: ${domainResult.domainData.intents?.length || 0}`,
    );

    // 2. NLU
    console.log("📤 Syncing NLU...");
    const nluResult = await buildNluData();
    await fs.writeFile(NLU_FILE, nluResult.yamlContent, "utf8");
    console.log(`✅ NLU synced | Intents: ${nluResult.count}`);

    // 3. Stories
    console.log("📤 Syncing Stories...");
    const storiesResult = await buildStoriesData();
    await writeYamlFile(STORIES_FILE, storiesResult.storiesData);
    console.log(`✅ Stories synced | Count: ${storiesResult.count}`);

    // 4. Rules
    console.log("📤 Syncing Rules...");
    const rulesResult = await buildRulesData();
    await writeYamlFile(RULES_FILE, rulesResult.rulesData);
    console.log(`✅ Rules synced | Count: ${rulesResult.count}`);

    console.log("🎉 ALL FILES SYNCED SUCCESSFULLY!");
    return true;
  } catch (err) {
    console.error("❌ CRITICAL SYNC ERROR:", err.message);
    console.error(err.stack);
    return false;
  }
}

/**
 * @desc    Get training status
 * @route   GET /api/admin/training/status/:id
 * @access  Private
 */
export const getTrainingStatus = async (req, res) => {
  try {
    const trainingLog = await TrainingLog.findById(req.params.id).populate(
      "triggeredBy",
      "name email",
    );

    if (!trainingLog) {
      return res.status(404).json({
        success: false,
        message: "Training log not found",
      });
    }

    res.json({
      success: true,
      data: { training: trainingLog },
    });
  } catch (error) {
    console.error("Get training status error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch training status",
      error: error.message,
    });
  }
};

/**
 * @desc    Get training history
 * @route   GET /api/admin/training/history
 * @access  Private
 */
export const getTrainingHistory = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const { status } = req.query;

    const query = {};
    if (status) query.status = status;

    const trainings = await TrainingLog.find(query)
      .populate("triggeredBy", "name email")
      .sort({ createdAt: -1 })
      .limit(limit);

    res.json({
      success: true,
      count: trainings.length,
      data: { trainings },
    });
  } catch (error) {
    console.error("Get training history error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch training history",
      error: error.message,
    });
  }
};

/**
 * @desc    Get latest training
 * @route   GET /api/admin/training/latest
 * @access  Private
 */
export const getLatestTraining = async (req, res) => {
  try {
    const training = await TrainingLog.findOne()
      .populate("triggeredBy", "name email")
      .sort({ createdAt: -1 });

    if (!training) {
      return res.json({
        success: true,
        data: { training: null },
      });
    }

    res.json({
      success: true,
      data: { training },
    });
  } catch (error) {
    console.error("Get latest training error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch latest training",
      error: error.message,
    });
  }
};

/**
 * @desc    List available models
 * @route   GET /api/admin/training/models
 * @access  Private
 */
export const listModels = async (req, res) => {
  try {
    const modelFiles = await fs.readdir(MODELS_PATH);

    const models = modelFiles
      .filter((file) => file.endsWith(".tar.gz"))
      .map((file) => {
        const fullPath = path.join(MODELS_PATH, file);
        return {
          name: file,
          path: fullPath,
          timeStamp: file.match(/\d{8}-\d{6}/)?.[0] || null,
        };
      })
      .sort((a, b) => b.name.localeCompare(a.name));

    res.json({
      success: true,
      count: models.length,
      data: { models },
    });
  } catch (error) {
    console.error("List models error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to list models",
      error: error.message,
    });
  }
};

/**
 * @desc    Validate Rasa installation
 * @route   GET /api/admin/training/validate
 * @access  Private
 */
export const validateRasaInstallation = async (req, res) => {
  try {
    const { stdout } = await execAsync(
      `"C:/Users/LENOVO/ngo-chatbot/rasa-bot/venv/Scripts/rasa.exe" --version`,
      { cwd: RASA_PATH },
    );

    // Check if domain.yml exists
    const domainExists = await fs
      .access(DOMAIN_FILE)
      .then(() => true)
      .catch(() => false);

    // Check if models directory exists
    const modelsExists = await fs
      .access(MODELS_PATH)
      .then(() => true)
      .catch(() => false);

    res.json({
      success: true,
      data: {
        rasaInstalled: true,
        rasaVersion: stdout.trim(),
        domainFileExists: domainExists,
        modelsDirectoryExists: modelsExists,
        rasaPath: RASA_PATH,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      data: {
        rasaInstalled: false,
        error: error.message,
      },
    });
  }
};


/**
 * @desc    Sync domain (intents, responses, actions, slots, etc.) from DB to domain.yml
 * @route   POST /api/admin/training/sync-domain
 * @access  Private (Admin with canTrainBot permission)
 */
export const syncDomainToFile = async (req, res) => {
  try {
    console.log("📤 Syncing Domain (explicit endpoint)...");

    const { domainData, stats } = await buildDomainData();

    await writeYamlFile(DOMAIN_FILE, domainData);

    console.log(
      `✅ Domain synced | Intents: ${domainData.intents?.length || 0}, ` +
        `Responses: ${stats.responseCount}, Actions: ${stats.actionCount}`
    );

    return res.json({
      success: true,
      message: "Domain synced to domain.yml successfully.",
      data: {
        intentCount: domainData.intents?.length || 0,
        responseCount: stats.responseCount,
        actionCount: stats.actionCount,
      },
    });
  } catch (error) {
    console.error("Sync domain error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to sync domain to domain.yml",
      error: error.message,
    });
  }
};



/**
 * @desc    Sync NLU intents from DB to data/nlu.yml
 * @route   POST /api/admin/training/sync-nlu
 * @access  Private
 */
export const syncNluToFile = async (req, res) => {
  try {
    const intents = await NluIntent.find({ isActive: true }).lean();

    if (intents.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No NLU intents found",
      });
    }

    const filteredIntents = intents
      .map((intent) => {
        const intentName = clean(intent.intentName);
        if (!intentName || intentName.startsWith("utter_")) return null;

        const validExamples = (intent.examples || [])
          .map((ex) => normalizeExampleText(ex))
          .filter(Boolean);

        if (validExamples.length === 0) return null;

        return {
          intentName,
          examples: validExamples,
        };
      })
      .filter(Boolean);

    const yamlContent = buildNluYaml(filteredIntents);

    await fs.writeFile(NLU_FILE, yamlContent, "utf8");

    res.json({
      success: true,
      message: `Successfully synced ${filteredIntents.length} NLU intents`,
      count: filteredIntents.length,
    });
  } catch (error) {
    console.error("Sync NLU error:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * @desc    Sync stories from DB to data/stories.yml
 * @route   POST /api/admin/training/sync-stories
 * @access  Private
 */
export const syncStoriesToFile = async (req, res) => {
  try {
    // Get all active stories from DB
    const stories = await Story.find({ isActive: true });

    if (stories.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No active stories found to sync",
      });
    }

    // Build stories data structure
    const storiesData = {
      version: "3.1",
      stories: [],
    };

    // Add each story with its steps
    stories.forEach((story) => {
      const storyObj = {
        story: story.storyName,
        steps: [],
      };

      // Convert steps to Rasa format
      story.steps.forEach((step) => {
        if (step.type === "intent") {
          storyObj.steps.push({ intent: clean(step.value) });
        } else if (step.type === "action") {
          storyObj.steps.push({ action: toActionName(step.value) }); // ← Important
        }
      });

      storiesData.stories.push(storyObj);
    });

    // Convert to YAML format
    const yamlContent = yaml.dump(storiesData, {
      lineWidth: -1,
      noRefs: true,
    });

    // Write to stories.yml file
    const STORIES_FILE = path.join(RASA_PATH, "data", "stories.yml");

    await fs.writeFile(STORIES_FILE, yamlContent, "utf8");

    res.json({
      success: true,
      message: `Successfully synced ${stories.length} stories to stories.yml`,
      data: {
        syncedStories: stories.length,
        totalSteps: stories.reduce((sum, story) => sum + story.steps.length, 0),
        storyNames: stories.map((s) => s.storyName),
      },
    });
  } catch (error) {
    console.error("Sync stories error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to sync stories to stories.yml",
      error: error.message,
    });
  }
};

/**
 * @desc    Sync rules from DB to data/rules.yml
 * @route   POST /api/admin/training/sync-rules
 * @access  Private
 */
export const syncRulesToFile = async (req, res) => {
  try {
    // Get all active rules from DB
    const rules = await Rule.find({ isActive: true });

    if (rules.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No active rules found to sync",
      });
    }

    // Build rules data structure
    const rulesData = {
      version: "3.1",
      rules: [],
    };

    // Add each rule with its steps
    rules.forEach((rule) => {
      const ruleObj = {
        rule: rule.ruleName,
        steps: [],
      };

      // Convert steps to Rasa format
      rule.steps.forEach((step) => {
        if (step.type === "intent") {
          ruleObj.steps.push({ intent: step.value });
        } else if (step.type === "action") {
          ruleObj.steps.push({ action: toActionName(step.value) });
        }
      });

      rulesData.rules.push(ruleObj);
    });

    // Convert to YAML format
    const yamlContent = yaml.dump(rulesData, {
      lineWidth: -1,
      noRefs: true,
    });

    // Write to rules.yml file
    const RULES_FILE = path.join(RASA_PATH, "data", "rules.yml");

    await fs.writeFile(RULES_FILE, yamlContent, "utf8");

    res.json({
      success: true,
      message: `Successfully synced ${rules.length} rules to rules.yml`,
      data: {
        syncedRules: rules.length,
        totalSteps: rules.reduce((sum, rule) => sum + rule.steps.length, 0),
        ruleNames: rules.map((r) => r.ruleName),
      },
    });
  } catch (error) {
    console.error("Sync rules error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to sync rules to rules.yml",
      error: error.message,
    });
  }
};

/**
 * @desc    Sync ALL training data (domain + nlu + stories + rules) in one call
 * @route   POST /api/admin/training/sync-all
 * @access  Private (Admin with canTrainBot permission)
 */
export const syncAllTrainingData = async (req, res) => {
  try {
    const results = {};

    // 1. Domain
    try {
      const { domainData, stats } = await buildDomainData();
      await writeYamlFile(DOMAIN_FILE, domainData);
      results.domain = { success: true, count: stats.responseCount };
    } catch (e) {
      results.domain = { success: false, message: e.message };
    }

    // 2. NLU
    try {
      const { yamlContent, count } = await buildNluData();
      await fs.writeFile(NLU_FILE, yamlContent, "utf8");
      results.nlu = { success: true, count };
    } catch (e) {
      results.nlu = { success: false, message: e.message };
    }

    // 3. Stories
    try {
      const { storiesData, count } = await buildStoriesData();
      await writeYamlFile(STORIES_FILE, storiesData);
      results.stories = { success: true, count };
    } catch (e) {
      results.stories = { success: false, message: e.message };
    }

    // 4. Rules
    try {
      const { rulesData, count } = await buildRulesData();
      await writeYamlFile(RULES_FILE, rulesData);
      results.rules = { success: true, count };
    } catch (e) {
      results.rules = { success: false, message: e.message };
    }

    const overallSuccess = Object.values(results).some((r) => r.success);

    res.json({
      success: overallSuccess,
      message: overallSuccess
        ? "All training data synced successfully"
        : "Some syncs failed",
      data: results,
    });
  } catch (error) {
    console.error("Sync all error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
