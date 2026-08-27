"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { showSuccess, showError, showInfo } from "@/lib/notifications";

// Layout components
import Sidebar from "@/components/Sidebar";
import NavBar from "@/components/NavBar";

// Stories components
import StoriesHeader from "@/components/stories/StoriesHeader";
import StoriesStats from "@/components/stories/StoriesStats";
import StoriesFilters from "@/components/stories/StoriesFilters";
import StoryList from "@/components/stories/StoryList";
import StoryModal from "@/components/stories/StoryModal";

const StoriesPage = () => {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [stories, setStories] = useState([]);
  const [stats, setStats] = useState({
    totalStories: 0,
    activeStories: 0,
    inactiveStories: 0,
    totalSteps: 0,
  });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterActive, setFilterActive] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editingStory, setEditingStory] = useState(null);

  // Check permission
  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        showError(
          "You must be logged in to manage stories. Redirecting to login...",
        );
        router.push("/login");
      } else if (!user.permissions?.canTrainBot) {
        showError(null, "You do not have permission to manage stories");
        router.push("/dashboard");
      }
    }
  }, [user, authLoading, router]);

  const fetchStories = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();

      if (searchQuery.trim()) {
        params.append("search", searchQuery.trim());
      }

      if (filterActive !== "all") {
        params.append("isActive", filterActive === "active");
      }

      const response = await api.get(`/admin/stories?${params.toString()}`);
      const storiesArray = response?.data?.data?.stories || [];

      const validStories = Array.isArray(storiesArray)
        ? storiesArray.filter((story) => story && story._id)
        : [];

      setStories(validStories);

      const totalStories = validStories.length;
      const activeStories = validStories.filter(
        (story) => story.isActive,
      ).length;
      const inactiveStories = totalStories - activeStories;
      const totalSteps = validStories.reduce(
        (sum, story) => sum + (story.steps?.length || 0),
        0,
      );

      setStats({
        totalStories,
        activeStories,
        inactiveStories,
        totalSteps,
      });
    } catch (error) {
      console.error("Failed to fetch stories:", error);
      showError(error, "Failed to load stories");
      setStories([]);
      setStats({
        totalStories: 0,
        activeStories: 0,
        inactiveStories: 0,
        totalSteps: 0,
      });
    } finally {
      setLoading(false);
    }
  }, [searchQuery, filterActive]);

  // Fetch stories
  useEffect(() => {
    if (user?.permissions?.canTrainBot) {
      fetchStories();
    }
  }, [fetchStories, user]);

  const handleDelete = async (id) => {
    const confirmed = confirm(
      "Are you sure you want to delete this story? This action cannot be undone.",
    );

    if (!confirmed) return;

    try {
      await api.delete(`/admin/stories/${id}`);
      showSuccess("Story deleted successfully! ✅");
      fetchStories();
    } catch (error) {
      console.error("Failed to delete story:", error);
      showError(error, "Failed to delete story");
    }
  };

  const handleToggleActive = async (story) => {
    try {
      if (story.isActive) {
        await api.patch(`/admin/stories/${story._id}/deactivate`);
        showSuccess("Story deactivated successfully! ✅");
      } else {
        await api.patch(`/admin/stories/${story._id}/reactivate`);
        showSuccess("Story activated successfully! ✅");
      }

      fetchStories();
    } catch (error) {
      console.error("Failed to toggle story status:", error);
      showError(error, "Failed to update story status");
    }
  };

  const handleEdit = (story) => {
    setEditingStory(story);
    setShowModal(true);
  };

  const handleCreate = () => {
    setEditingStory(null);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingStory(null);
  };

  const handleModalSuccess = () => {
    setShowModal(false);
    setEditingStory(null);
    showSuccess("Story saved successfully! ✅");

    fetchStories();
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user || !user.permissions?.canTrainBot) return null;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1">
        <NavBar />

        <div className="p-6">
          <StoriesHeader onCreateStory={handleCreate} />

          <StoriesStats stats={stats} loading={loading} />

          <StoriesFilters
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            filterActive={filterActive}
            setFilterActive={setFilterActive}
          />

          <StoryList
            stories={stories}
            loading={loading}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onToggleActive={handleToggleActive}
          />

          {showModal && (
            <StoryModal
              story={editingStory}
              onClose={handleModalClose}
              onSuccess={handleModalSuccess}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default StoriesPage;
