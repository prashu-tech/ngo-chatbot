// app/stories/page.jsx
"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

// Import layout components
import Sidebar from "@/components/Sidebar";
import NavBar from "@/components/NavBar";

// Import stories components
import StoriesHeader from "@/components/stories/StoriesHeader";
import StoriesStats from "@/components/stories/StoriesStats";
import StoriesFilters from "@/components/stories/StoriesFilters";
import StoryList from "@/components/stories/StoryList";
import StoryModal from "@/components/stories/StoryModal";

const StoriesPage = () => {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  // State
  const [stories, setStories] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterActive, setFilterActive] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editingStory, setEditingStory] = useState(null);

//   // Check permission
//   useEffect(() => {
//     if (!authLoading) {  
//       if (!user) {
//         router.push("/login");
//       } else if (!user.permissions?.canManageStories) {
//         alert("You do not have permission to manage stories");
//         router.push("/dashboard");
//       }
//     }
//   }, [user, authLoading, router]);

  // Fetch stories
  useEffect(() => {
    if (user?.permissions?.canManageStories) {
      fetchStories();
    }
  }, [searchQuery, filterActive, user]);

  const fetchStories = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();

      if (searchQuery) {
        params.append("search", searchQuery);
      }

      if (filterActive !== "all") {
        params.append("isActive", filterActive === "active");
      }

      console.log("📤 API Call:", `/admin/stories?${params}`);

      const response = await api.get(`/admin/stories?${params}`);

      console.log("📥 RAW API RESPONSE:", response.data);

      // Extract stories safely
      const apiData = response.data;
      const dataWrapper = apiData?.data;
      const storiesArray = dataWrapper?.stories;

      if (!Array.isArray(storiesArray)) {
        console.error("❌ stories is NOT an array!");
        setStories([]);
        setStats({
          totalStories: 0,
          activeStories: 0,
          inactiveStories: 0,
          totalSteps: 0,
        });
        setLoading(false);
        return;
      }

      // Filter out invalid items
      const validStories = storiesArray.filter((item) => 
        item !== null &&
        item !== undefined &&
        typeof item === "object" &&
        item._id
      );

      console.log("✅ Valid stories:", validStories.length);

      // Set state
      setStories(validStories);

      // Calculate stats
      const totalStories = validStories.length;
      const activeStories = validStories.filter((s) => s.isActive).length;
      const inactiveStories = totalStories - activeStories;
      const totalSteps = validStories.reduce((sum, story) => sum + (story.steps?.length || 0), 0);

      setStats({
        totalStories,
        activeStories,
        inactiveStories,
        totalSteps,
      });

    } catch (error) {
      console.error("❌ API Error:", error);
      alert("Failed to load stories");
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
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this story? This action cannot be undone.")) {
      return;
    }

    try {
      await api.delete(`/admin/stories/${id}`);
      alert("Story deleted successfully! ✅");
      fetchStories();
    } catch (error) {
      console.error("Failed to delete story:", error);
      alert(error.response?.data?.message || "Failed to delete story");
    }
  };

  const handleToggleActive = async (story) => {
    try {
      await api.patch(`/admin/stories/${story._id}/toggle`);
      alert(
        `Story ${story.isActive ? "deactivated" : "activated"} successfully! ✅`
      );
      fetchStories();
    } catch (error) {
      console.error("Failed to toggle story:", error);
      alert("Failed to update story status");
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
    fetchStories();
  };

  // Show loading while checking auth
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
          <StoriesHeader onCreateStory={handleCreate} />

          {/* Stats */}
          <StoriesStats stats={stats} loading={loading} />

          {/* Filters */}
          <StoriesFilters
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            filterActive={filterActive}
            setFilterActive={setFilterActive}
          />

          {/* Story List */}
          <StoryList
            stories={stories}
            loading={loading}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onToggleActive={handleToggleActive}
          />

          {/* Create/Edit Modal */}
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