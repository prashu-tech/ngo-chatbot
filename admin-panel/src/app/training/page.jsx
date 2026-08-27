"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";

import Sidebar from "@/components/Sidebar";
import NavBar from "@/components/NavBar";

import TrainingPageHeader from "@/components/training/TrainingPageHeader";
import SectionCard from "@/components/training/SectionCard";
import StatMini from "@/components/training/StatMini";
import SyncActionCard from "@/components/training/SyncActionCard";
import LatestTrainingCard from "@/components/training/LatestTrainingCard";
import TrainingHistoryTable from "@/components/training/TrainingHistoryTable";
import ModelsListCard from "@/components/training/ModelsListCard";
import { showSuccess, showError, showInfo } from "@/lib/notifications";

export default function TrainingPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [pageLoading, setPageLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [validation, setValidation] = useState(null);
  const [latestTraining, setLatestTraining] = useState(null);
  const [history, setHistory] = useState([]);
  const [models, setModels] = useState([]);

  const [syncSummary, setSyncSummary] = useState({
    domain: null,
    nlu: null,
    stories: null,
    rules: null,
    all: null,
  });

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      showError(
        "You must be logged in to manage training. Redirecting to login...",
      );
      router.push("/login");
      return;
    }

    if (!user.permissions?.canTrainBot) {
      showError(null, "You do not have permission to access the training page");
      router.push("/dashboard");
    }
  }, [authLoading, user, router]);

  const canAccessPage = useMemo(() => {
    return !!user?.permissions?.canTrainBot;
  }, [user]);

  const request = useCallback(async (url, options = {}) => {
    const response = await api.request({
      url,
      method: options.method || "GET",
      data: options.data,
      params: options.params,
    });

    return response?.data?.data ?? response?.data ?? null;
  }, []);

  const normalizeSyncResult = useCallback((data) => {
    if (!data) {
      return {
        message: "Completed successfully.",
      };
    }

    if (typeof data === "string") {
      return {
        message: data,
      };
    }

    return {
      ...data,
      message: data.message || data.summary || "Completed successfully.",
    };
  }, []);

  const loadValidation = useCallback(async () => {
    const data = await request("/admin/training/validate");
    setValidation(data || null);
    return data;
  }, [request]);

  const loadLatestTraining = useCallback(async () => {
    const data = await request("/admin/training/latest");
    const training = data?.training || data || null;
    setLatestTraining(training);
    return training;
  }, [request]);

  const loadHistory = useCallback(async () => {
    const data = await request("/admin/training/history", {
      params: { limit: 10 },
    });
    const trainings = data?.trainings || data?.history || [];
    setHistory(Array.isArray(trainings) ? trainings : []);
    return trainings;
  }, [request]);

  const loadModels = useCallback(async () => {
    const data = await request("/admin/training/models");
    const modelList = data?.models || data || [];
    setModels(Array.isArray(modelList) ? modelList : []);
    return modelList;
  }, [request]);

  const loadDashboard = useCallback(async () => {
    setError("");

    const results = await Promise.allSettled([
      loadValidation(),
      loadLatestTraining(),
      loadHistory(),
      loadModels(),
    ]);

    const rejected = results.filter((item) => item.status === "rejected");

    if (rejected.length > 0) {
      const firstError = rejected[0]?.reason;
      throw firstError;
    }

    return results;
  }, [loadValidation, loadLatestTraining, loadHistory, loadModels]);

  useEffect(() => {
    if (!canAccessPage) return;

    let active = true;

    const init = async () => {
      setPageLoading(true);
      setError("");
      setSuccess("");

      try {
        await loadDashboard();
      } catch (err) {
        if (!active) return;
        const errorMessage =
          err?.response?.data?.message ||
          err?.message ||
          "Failed to load training dashboard.";
        setError(errorMessage);
        showError(err, "Failed to load training dashboard");
      } finally {
        if (active) {
          setPageLoading(false);
        }
      }
    };

    init();

    return () => {
      active = false;
    };
  }, [canAccessPage, loadDashboard]);

  useEffect(() => {
    const status = latestTraining?.status;
    const shouldPoll = status === "in-progress" || status === "running";

    if (!shouldPoll) return;

    const interval = setInterval(async () => {
      await Promise.allSettled([
        loadLatestTraining(),
        loadHistory(),
        loadModels(),
      ]);
    }, 5000);

    return () => clearInterval(interval);
  }, [latestTraining?.status, loadLatestTraining, loadHistory, loadModels]);

  const runAction = useCallback(
    async (action, successMessage, syncKey = null) => {
      setActionLoading(true);
      setError("");
      setSuccess("");

      try {
        const data = await action();

        if (syncKey) {
          setSyncSummary((prev) => ({
            ...prev,
            [syncKey]: normalizeSyncResult(data),
          }));
        }

        await Promise.allSettled([
          loadLatestTraining(),
          loadHistory(),
          loadModels(),
        ]);

        setSuccess(successMessage);
        showSuccess(successMessage);
      } catch (err) {
        const errorMessage =
          err?.response?.data?.message ||
          err?.response?.data?.data?.message ||
          err?.message ||
          "Action failed.";
        setError(errorMessage);
        showError(err, errorMessage);
      } finally {
        setActionLoading(false);
      }
    },
    [loadHistory, loadLatestTraining, loadModels, normalizeSyncResult],
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setError("");
    setSuccess("");

    try {
      await loadDashboard();
      const successMessage = "Training dashboard refreshed successfully.";
      setSuccess(successMessage);
      showSuccess(successMessage);
    } catch (err) {
      const errorMessage =
        err?.response?.data?.message || err?.message || "Refresh failed.";
      setError(errorMessage);
      showError(err, "Failed to refresh dashboard");
    } finally {
      setRefreshing(false);
    }
  }, [loadDashboard]);

  const handleStartTraining = useCallback(() => {
    return runAction(
      () =>
        request("/admin/training/start", {
          method: "POST",
          data: { changes: [] },
        }),
      "Training started successfully. ✅",
    );
  }, [request, runAction]);

  const handleSyncDomain = useCallback(() => {
    return runAction(
      () => request("/admin/training/sync-domain", { method: "POST" }),
      "Domain synced to domain.yml successfully. ✅",
      "domain",
    );
  }, [request, runAction]);

  const handleSyncNlu = useCallback(() => {
    return runAction(
      () => request("/admin/training/sync-nlu", { method: "POST" }),
      "NLU synced to nlu.yml successfully. ✅",
      "nlu",
    );
  }, [request, runAction]);

  const handleSyncStories = useCallback(() => {
    return runAction(
      () => request("/admin/training/sync-stories", { method: "POST" }),
      "Stories synced to stories.yml successfully. ✅",
      "stories",
    );
  }, [request, runAction]);

  const handleSyncRules = useCallback(() => {
    return runAction(
      () => request("/admin/training/sync-rules", { method: "POST" }),
      "Rules synced to rules.yml successfully. ✅",
      "rules",
    );
  }, [request, runAction]);

  const handleSyncAll = useCallback(() => {
    return runAction(
      () => request("/admin/training/sync-all", { method: "POST" }),
      "All training files synced successfully. ✅",
      "all",
    );
  }, [request, runAction]);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
      </div>
    );
  }

  if (!user || !canAccessPage) {
    return null;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />

      <div className="min-w-0 flex-1">
        <NavBar />

        <main className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
          <TrainingPageHeader
            onRefresh={handleRefresh}
            onStartTraining={handleStartTraining}
            pageLoading={pageLoading || refreshing}
            actionLoading={actionLoading}
            canStartTraining={validation?.rasaInstalled}
            success={success}
            error={error}
            latestStatus={latestTraining?.status}
          />

          <SectionCard
            title="System readiness"
            subtitle="Quick checks before syncing or training."
          >
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatMini
                label="Rasa installed"
                value={
                  pageLoading
                    ? "Checking..."
                    : validation?.rasaInstalled
                      ? "Yes"
                      : "No"
                }
                hint={validation?.rasaVersion || "Version unavailable"}
              />

              <StatMini
                label="Domain file"
                value={
                  pageLoading
                    ? "Checking..."
                    : validation?.domainFileExists
                      ? "Found"
                      : "Missing"
                }
                hint="domain.yml availability"
              />

              <StatMini
                label="Models folder"
                value={
                  pageLoading
                    ? "Checking..."
                    : validation?.modelsDirectoryExists
                      ? "Ready"
                      : "Missing"
                }
                hint="models directory check"
              />

              <StatMini
                label="Rasa path"
                value={
                  pageLoading
                    ? "Checking..."
                    : validation?.rasaPath
                      ? "Configured"
                      : "Unknown"
                }
                hint={validation?.rasaPath || "-"}
              />
            </div>
          </SectionCard>

          <SectionCard
            title="Sync operations"
            subtitle="Generate Rasa training files directly from admin-managed data."
          >
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
              <SyncActionCard
                title="Domain → domain.yml"
                description="Sync intents, entities, slots, actions, and responses."
                buttonText="Sync domain"
                onClick={handleSyncDomain}
                loading={actionLoading}
                summary={syncSummary.domain}
              />
              <SyncActionCard
                title="NLU → nlu.yml"
                description="Sync active NLU intents and examples."
                buttonText="Sync NLU"
                onClick={handleSyncNlu}
                loading={actionLoading}
                summary={syncSummary.nlu}
              />

              <SyncActionCard
                title="Stories → stories.yml"
                description="Sync active conversation stories."
                buttonText="Sync stories"
                onClick={handleSyncStories}
                loading={actionLoading}
                summary={syncSummary.stories}
              />

              <SyncActionCard
                title="Rules → rules.yml"
                description="Sync the active training rules."
                buttonText="Sync rules"
                onClick={handleSyncRules}
                loading={actionLoading}
                summary={syncSummary.rules}
              />

              <SyncActionCard
                title="Full sync"
                description="Run domain, NLU, stories, and rules sync together."
                buttonText="Sync all"
                onClick={handleSyncAll}
                loading={actionLoading}
                summary={syncSummary.all}
                highlighted
              />
            </div>
          </SectionCard>

          <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            <LatestTrainingCard
              training={latestTraining}
              loading={pageLoading}
            />
            <ModelsListCard models={models} loading={pageLoading} />
          </div>

          <TrainingHistoryTable history={history} loading={pageLoading} />
        </main>
      </div>
    </div>
  );
}
