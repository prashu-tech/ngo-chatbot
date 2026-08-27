"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { showSuccess, showError, showInfo } from "@/lib/notifications";

// Import layout components
import Sidebar from "@/components/Sidebar";
import NavBar from "@/components/NavBar";

// Import training components
import TrainingHeader from "@/components/NLU/TrainingHeader.jsx";
import TrainingFilters from "@/components/NLU/TrainingFilters.jsx";
import IntentList from "@/components/NLU/IntentList.jsx";
import IntentModal from "@/components/NLU/IntentModal.jsx";

const TrainingPage = () => {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  // State
  const [intents, setIntents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterActive, setFilterActive] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editingIntent, setEditingIntent] = useState(null);

  // Check permission
  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        showError(
          "You must be logged in to manage NLU training. Redirecting to login...",
        );
        router.push("/login");
      } else if (!user.permissions?.canTrainBot) {
        showError(
          "You do not have permission to train the bot. Redirecting to dashboard...",
        );
        router.push("/dashboard");
      }
    }
  }, [user, authLoading, router]);

  // Fetch intents
  useEffect(() => {
    if (user?.permissions?.canTrainBot) {
      fetchIntents();
    }
  }, [searchQuery, filterActive, user]);

  const fetchIntents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();

      if (searchQuery) {
        params.append("search", searchQuery);
      }

      if (filterActive !== "all") {
        params.append("isActive", filterActive === "active");
      }

      const response = await api.get(`/admin/nlu/intents?${params}`);
      setIntents(response.data.data.intents || []);
    } catch (error) {
      console.error("Failed to fetch intents:", error);
      showError(error, "Failed to load training data.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (
      !confirm(
        "Are you sure you want to delete this intent? This action cannot be undone.",
      )
    ) {
      return;
    }

    try {
      await api.delete(`/admin/nlu/intents/${id}`);
      showSuccess("Intent deleted successfully.");

      fetchIntents();
    } catch (error) {
      console.error("Failed to delete intent:", error);
      showError(error, "Failed to delete intent.");
    }
  };

  const handleToggleActive = async (intent) => {
    try {
      const endpoint = intent.isActive ? "deactivate" : "reactivate";
      await api.patch(`/admin/nlu/intents/${intent._id}/${endpoint}`);

      showSuccess(
        `Intent ${intent.isActive ? "deactivated" : "activated"} successfully.`,
      );
      fetchIntents();
    } catch (error) {
      console.error("Failed to toggle intent:", error);
      showError(error, "Failed to update intent status.");
    }
  };

  const handleEdit = (intent) => {
    setEditingIntent(intent);
    setShowModal(true);
  };

  const handleCreate = () => {
    setEditingIntent(null);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingIntent(null);
  };

  const handleModalSuccess = () => {
    setShowModal(false);
    setEditingIntent(null);
    showSuccess("Intent saved successfully.");
    fetchIntents();
  };

  // Calculate stats
  const totalIntents = intents.length;
  const activeIntents = intents.filter((i) => i.isActive).length;

  // Show loading while checking auth
  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render if no user or no permission
  if (!user) return null;

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1">
        {/* Top NavBar */}
        <NavBar />

        {/* Page Content */}
        <div className="p-6">
          {/* Header */}
          <TrainingHeader onCreateIntent={handleCreate} />

          {/* Filters */}
          <TrainingFilters
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            filterActive={filterActive}
            setFilterActive={setFilterActive}
            totalIntents={totalIntents}
            activeIntents={activeIntents}
          />

          {/* Intent List */}
          <IntentList
            intents={intents}
            loading={loading}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onToggleActive={handleToggleActive}
          />

          {/* Create/Edit Modal */}
          {showModal && (
            <IntentModal
              intent={editingIntent}
              onClose={handleModalClose}
              onSuccess={handleModalSuccess}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default TrainingPage;
