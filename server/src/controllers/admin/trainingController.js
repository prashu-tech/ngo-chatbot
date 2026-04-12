import dotenv from 'dotenv';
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
import { totalmem, version } from "os";
import { timeStamp } from "console";
import { response } from 'express';

// Load environment variables FIRST
dotenv.config();


const execAsync = promisify(exec);

// Rasa project path (adjust based on your setup)
const RASA_PATH = process.env.RASA_PATH;
const DOMAIN_FILE = process.env.DOMAIN_FILE;
const MODELS_PATH = process.env.MODELS_PATH;


/**
 * @desc    Sync bot responses from DB to domain.yml
 * @route   POST /api/admin/training/sync
 * @access  Private (Admin with canTrainBot permission)
 */

export const syncResponsesToDomain = async (req, res) => {
  try {
    // Get all active responses from DB
    const responses = await BotResponse.find({ isActive: true });

    if (responses.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No active responses found to sync",
      });
    }

    // Read existing domain.yml
    let domainData;
    try {
      const domainContent = await fs.readFile(DOMAIN_FILE, "utf8");
      domainData = yaml.load(domainContent);
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Failed to read domain.yml file",
      });
    }

    // update intents and responses
    const intents = responses.map((r) => r.intentName);
    const responsesObj = {};

    responses.forEach((response) => {
      responsesObj[response.intentName] = response.responses.map((r) => {
        const item = { text: r.text };
        if (r.image) item.image = r.image;
        if (r.buttons && r.buttons.length > 0) item.buttons = r.buttons;
        return item;
      });
    });

    // update domain object
    domainData.intents = intents;
    domainData.responses = responsesObj;

    // write back to domain.yml
    const yamlContent = yaml.dump(domainData, {
      lineWidth: -1,
      noRefs: true,
    });

    await fs.writeFile(DOMAIN_FILE, yamlContent, "utf8");
    res.json({
      success: true,
      message: `Successfully synced ${responses.length} responses to domain.yml`,
      data: {
        syncedResponses: responses.length,
        intents: intents,
      },
    });
  } catch (error) {
    console.error("Sync responses error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to sync responses to domain.yml",
    });
  }
};

/**
 * @desc    Start Rasa training
 * @route   POST /api/admin/training/start
 * @access  Private (Admin with canTrainBot permission)
 */

export const startTraining = async (req, res) => {
  try {
    // Create training log
    const version = `v${Date.now()}`;
    const trainingLog = await TrainingLog.create({
      version,
      status: "in-progress",
      triggeredBy: req.admin._id,
      startedAt: new Date(),
      changes: req.body.changes || [],
    });

    // Send immediate response
    res.json({
      success: true,
      message: "Training started successfully",
      data: {
        trainingId: trainingLog._id,
        version: version,
        status: "in-progress",
      },
    });

    // Execute training in background
    executeTraining(trainingLog._id, version);
  } catch (error) {
    console.error("Start training error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to start training",
    });
  }
};

/**
 * Execute Rasa training (background process)
 */

async function executeTraining(trainingLogId, version) {
  try {
    const startTime = Date.now();

    // update status
    await TrainingLog.findByIdAndUpdate(trainingLogId, {
      status: "in-progress",
    });

    // Execute rasa train command
   const { stdout, stderr } = await execAsync(
  `"C:/Users/LENOVO/ngo-chatbot/rasa-bot/venv/Scripts/rasa.exe" train`,
  {
    cwd: RASA_PATH,
    timeout: 600000,
  }
);


    const endTime = Date.now();
    const trainingTime = Math.round((endTime - startTime) / 1000);

    // Find the latest model file
    const modelFiles = await fs.readdir(MODELS_PATH);
    const latestModel = modelFiles
      .filter((file) => file.endsWith(".tar.gz"))
      .sort()
      .reverse()[0];

    const modelPath = path.join(MODELS_PATH, latestModel);

    // Update training log with success
    await TrainingLog.findByIdAndUpdate(trainingLogId, {
      status: "completed",
      completedAt: new Date(),
      modelPath: modelPath,
      logs: stdout,
      metrics: {
        trainingTime: trainingTime,
      },
    });

    console.log(`✅ Training completed: ${version} in ${trainingTime}s`);
  } catch (error) {
    // Update training log with error
    await TrainingLog.findByIdAndUpdate(trainingLogId, {
      status: "failed",
      completedAt: new Date(),
      error: error.message,
      logs: error.stderr || error.message,
    });

    console.error("❌ Training failed:", error.message);
  }
}

/**
 * @desc    Get training status
 * @route   GET /api/admin/training/status/:id
 * @access  Private (Admin)
 */

export const getTrainingStatus = async (req, res) => {
  try {
    const trainingLog = await TrainingLog.findById(req.params.id).populate(
      "triggeredBy",
      "name email"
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
    });
  }
};

/**
 * @desc    Get training history
 * @route   GET /api/admin/training/history
 * @access  Private (Admin)
 */

export const getTrainingHistory = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const { status } = req.query;

    let query = {};
    if (status) {
      query.status = status;
    }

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
    });
  }
};

/**
 * @desc    Get latest training
 * @route   GET /api/admin/training/latest
 * @access  Private (Admin)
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
    });
  }
};

/**
 * @desc    List available models
 * @route   GET /api/admin/training/models
 * @access  Private (Admin)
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
        // Extract timestamp from filename if present
        timeStamp: file.match(/\d{8}-\d{6}/)?.[0] || null,
      };
    })
    .sort((a, b) => b.name.localeCompare(a.name));  // latest first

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
    });
  }
};

/**
 * @desc    Validate Rasa installation
 * @route   GET /api/admin/training/validate
 * @access  Private (Admin)
 */


export const validateRasaInstallation = async (req, res) => {
  try {
    // Check if Rasa is installed
    const { stdout } = await execAsync(`"C:/Users/LENOVO/ngo-chatbot/rasa-bot/venv/Scripts/rasa.exe" --version`, { cwd: RASA_PATH });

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
}


// < --------------------------      ------------------------------------>

/**
 * @desc    Sync NLU intents from DB to data/nlu.yml
 * @route   POST /api/admin/training/sync-nlu
 * @access  Private (Admin with canTrainBot permission)
 */

export const syncNluToFile = async (req, res) => {
  try {
    // Get all active NLU intents from DB
    const intents = await NluIntent.find({ isActive: true });

    if (intents.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No active NLU intents found to sync",
      });
    }

    // Build NLU data structure
    const nluData = {
      version: "3.1",
      nlu: [],
    };

    // Add each intent with its examples
    intents.forEach((intent) => {
      if (intent.examples && intent.examples.length > 0) {
        const examplesText = intent.examples.map((ex) => `    - ${ex}`).join("\n");
        
        nluData.nlu.push({
          intent: intent.intentName,
          examples: `|\n${examplesText}`,
        });
      }
    });

    // Convert to YAML format
    const yamlContent = yaml.dump(nluData, {
      lineWidth: -1,
      noRefs: true,
      styles: {
        '!!str': 'literal' // This preserves the | style for multiline strings
      }
    });

    // Write to nlu.yml file
    const NLU_FILE = path.join(RASA_PATH, "data", "nlu.yml");
    
    await fs.writeFile(NLU_FILE, yamlContent, "utf8");

    res.json({
      success: true,
      message: `Successfully synced ${intents.length} NLU intents to nlu.yml`,
      data: {
        syncedIntents: intents.length,
        totalExamples: intents.reduce((sum, intent) => sum + intent.examples.length, 0),
        intentNames: intents.map(i => i.intentName),
      },
    });
  } catch (error) {
    console.error("Sync NLU error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to sync NLU data to nlu.yml",
      error: error.message,
    });
  }
};


//  < ---------------------------------          ------------------------------>

/**
 * @desc    Sync stories from DB to data/stories.yml
 * @route   POST /api/admin/training/sync-stories
 * @access  Private (Admin with canTrainBot permission)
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
          storyObj.steps.push({ intent: step.value });
        } else if (step.type === "action") {
          storyObj.steps.push({ action: step.value });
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
        storyNames: stories.map(s => s.storyName),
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



//  < ---------------------------------          ------------------------------>


/**
 * @desc    Sync rules from DB to data/rules.yml
 * @route   POST /api/admin/training/sync-rules
 * @access  Private (Admin with canTrainBot permission)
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
          ruleObj.steps.push({ action: step.value });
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
        ruleNames: rules.map(r => r.ruleName),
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




//  < ---------------------------------          ------------------------------>
//  < ---------------------------------          ------------------------------>



/**
 * @desc    Sync ALL training data (domain + nlu + stories + rules) in one call
 * @route   POST /api/admin/training/sync-all
 * @access  Private (Admin with canTrainBot permission)
 */
export const syncAllTrainingData = async (req, res) => {
  try {
    const results = {
      domain: { success: false, message: "" },
      nlu: { success: false, message: "" },
      stories: { success: false, message: "" },
      rules: { success: false, message: "" },
    };

    // 1. Sync Responses to domain.yml
    try {
      const responses = await BotResponse.find({ isActive: true });
      
      if (responses.length === 0) {
        results.domain.message = "No active responses found";
      } else {
        const domainContent = await fs.readFile(DOMAIN_FILE, "utf8");
        let domainData = yaml.load(domainContent);

        const intents = responses.map((r) => r.intentName);
        const responsesObj = {};

        responses.forEach((response) => {
          responsesObj[response.intentName] = response.responses.map((r) => {
            const item = { text: r.text };
            if (r.image) item.image = r.image;
            if (r.buttons && r.buttons.length > 0) item.buttons = r.buttons;
            return item;
          });
        });

        domainData.intents = intents;
        domainData.responses = responsesObj;

        const yamlContent = yaml.dump(domainData, {
          lineWidth: -1,
          noRefs: true,
        });

        await fs.writeFile(DOMAIN_FILE, yamlContent, "utf8");
        
        results.domain.success = true;
        results.domain.message = `Synced ${responses.length} responses`;
        results.domain.count = responses.length;
      }
    } catch (error) {
      results.domain.message = `Failed: ${error.message}`;
    }

    // 2. Sync NLU intents to nlu.yml
    try {
      const intents = await NluIntent.find({ isActive: true });

      if (intents.length === 0) {
        results.nlu.message = "No active NLU intents found";
      } else {
        const nluData = {
          version: "3.1",
          nlu: [],
        };

        intents.forEach((intent) => {
          if (intent.examples && intent.examples.length > 0) {
            const examplesText = intent.examples.map((ex) => `    - ${ex}`).join("\n");
            
            nluData.nlu.push({
              intent: intent.intentName,
              examples: `|\n${examplesText}`,
            });
          }
        });

        const yamlContent = yaml.dump(nluData, {
          lineWidth: -1,
          noRefs: true,
        });

        const NLU_FILE = path.join(RASA_PATH, "data", "nlu.yml");
        await fs.writeFile(NLU_FILE, yamlContent, "utf8");

        results.nlu.success = true;
        results.nlu.message = `Synced ${intents.length} NLU intents`;
        results.nlu.count = intents.length;
        results.nlu.totalExamples = intents.reduce((sum, i) => sum + i.examples.length, 0);
      }
    } catch (error) {
      results.nlu.message = `Failed: ${error.message}`;
    }

    // 3. Sync Stories to stories.yml
    try {
      const stories = await Story.find({ isActive: true });

      if (stories.length === 0) {
        results.stories.message = "No active stories found";
      } else {
        const storiesData = {
          version: "3.1",
          stories: [],
        };

        stories.forEach((story) => {
          const storyObj = {
            story: story.storyName,
            steps: [],
          };

          story.steps.forEach((step) => {
            if (step.type === "intent") {
              storyObj.steps.push({ intent: step.value });
            } else if (step.type === "action") {
              storyObj.steps.push({ action: step.value });
            }
          });

          storiesData.stories.push(storyObj);
        });

        const yamlContent = yaml.dump(storiesData, {
          lineWidth: -1,
          noRefs: true,
        });

        const STORIES_FILE = path.join(RASA_PATH, "data", "stories.yml");
        await fs.writeFile(STORIES_FILE, yamlContent, "utf8");

        results.stories.success = true;
        results.stories.message = `Synced ${stories.length} stories`;
        results.stories.count = stories.length;
        results.stories.totalSteps = stories.reduce((sum, s) => sum + s.steps.length, 0);
      }
    } catch (error) {
      results.stories.message = `Failed: ${error.message}`;
    }

    // 4. Sync Rules to rules.yml
    try {
      const rules = await Rule.find({ isActive: true });

      if (rules.length === 0) {
        results.rules.message = "No active rules found";
      } else {
        const rulesData = {
          version: "3.1",
          rules: [],
        };

        rules.forEach((rule) => {
          const ruleObj = {
            rule: rule.ruleName,
            steps: [],
          };

          rule.steps.forEach((step) => {
            if (step.type === "intent") {
              ruleObj.steps.push({ intent: step.value });
            } else if (step.type === "action") {
              ruleObj.steps.push({ action: step.value });
            }
          });

          rulesData.rules.push(ruleObj);
        });

        const yamlContent = yaml.dump(rulesData, {
          lineWidth: -1,
          noRefs: true,
        });

        const RULES_FILE = path.join(RASA_PATH, "data", "rules.yml");
        await fs.writeFile(RULES_FILE, yamlContent, "utf8");

        results.rules.success = true;
        results.rules.message = `Synced ${rules.length} rules`;
        results.rules.count = rules.length;
        results.rules.totalSteps = rules.reduce((sum, r) => sum + r.steps.length, 0);
      }
    } catch (error) {
      results.rules.message = `Failed: ${error.message}`;
    }

    // Check if at least one sync succeeded
    const overallSuccess = results.domain.success || results.nlu.success || results.stories.success || results.rules.success;

    res.status(overallSuccess ? 200 : 500).json({
      success: overallSuccess,
      message: overallSuccess 
        ? "Training data sync completed successfully" 
        : "All syncs failed",
      data: results,
    });

  } catch (error) {
    console.error("Sync all training data error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to sync training data",
      error: error.message,
    });
  }
};
