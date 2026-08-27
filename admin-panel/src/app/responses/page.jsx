"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { showSuccess, showError, showInfo } from "@/lib/notifications";

// Import layout components
import Sidebar from "@/components/Sidebar";
import NavBar from "@/components/NavBar";

// Import responses components
import ResponsesHeader from "@/components/responses/ResponsesHeader";
import ResponsesFilters from "@/components/responses/ResponsesFilters";
import ResponseList from "@/components/responses/ResponseList";
import ResponseModal from "@/components/responses/ResponseModal";
import ResponsesStats from "@/components/responses/ResponseStats";

const ResponsesPage = () => {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  // State
  const [responses, setResponses] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [filterActive, setFilterActive] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editingResponse, setEditingResponse] = useState(null);

  // Check permission
  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        showError(
          "You must be logged in to manage responses. Redirecting to login...",
        );
        router.push("/login");
      } else if (!user.permissions?.canManageResponses) {
        alert("You do not have permission to manage responses");
        router.push("/dashboard");
      }
    }
  }, [user, authLoading, router]);

  // Fetch responses
  useEffect(() => {
    if (user?.permissions?.canManageResponses) {
      fetchResponses();
    }
  }, [searchQuery, selectedCategory, filterActive, user]);

  const fetchResponses = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();

      if (searchQuery) {
        params.append("search", searchQuery);
      }

      if (selectedCategory) {
        params.append("category", selectedCategory);
      }

      if (filterActive !== "all") {
        params.append("isActive", filterActive === "active");
      }

      console.log("📤 API Call:", `/admin/responses?${params}`);

      const response = await api.get(`/admin/responses?${params}`);

      console.log("═══════════════════════════════════");
      console.log("📥 RAW API RESPONSE:");
      console.log("  - response:", response);
      console.log("  - response.data:", response.data);
      console.log("  - response.data.success:", response.data.success);
      console.log("  - response.data.count:", response.data.count);
      console.log("  - response.data.data:", response.data.data);
      console.log(
        "  - response.data.data.responses:",
        response.data.data.responses,
      );
      console.log("═══════════════════════════════════");

      // ✅ Extract responses safely
      const apiData = response.data;
      const dataWrapper = apiData?.data;
      const responsesArray = dataWrapper?.responses;

      console.log("🔍 Type Check:");
      console.log("  - apiData type:", typeof apiData);
      console.log("  - dataWrapper type:", typeof dataWrapper);
      console.log("  - responsesArray type:", typeof responsesArray);
      console.log("  - Is array?:", Array.isArray(responsesArray));

      if (!Array.isArray(responsesArray)) {
        console.error("❌ responses is NOT an array!");
        setResponses([]);
        setStats({
          totalResponses: 0,
          activeResponses: 0,
          inactiveResponses: 0,
          totalCategories: 0,
        });
        setLoading(false);
        showError(
          "Failed to load responses. The server returned an unexpected format.",
        );
        return;
      }

      console.log("📊 Array Details:");
      console.log("  - Length:", responsesArray.length);

      // ✅ Check each item
      responsesArray.forEach((item, index) => {
        console.log(`  [${index}]:`, {
          type: typeof item,
          isNull: item === null,
          isUndefined: item === undefined,
          _id: item?._id,
          intentName: item?.intentName,
          displayName: item?.displayName,
        });
      });

      // ✅ Filter out invalid items
      const validResponses = responsesArray.filter((item, index) => {
        const isValid =
          item !== null &&
          item !== undefined &&
          typeof item === "object" &&
          item._id;
        if (!isValid) {
          console.warn(
            `⚠️ Filtering out invalid item at index ${index}:`,
            item,
          );
        }
        return isValid;
      });

      console.log("✅ Valid responses:", validResponses.length);
      console.log(
        "❌ Invalid responses filtered:",
        responsesArray.length - validResponses.length,
      );

      // ✅ Set state with valid responses only
      setResponses(validResponses);

      // Calculate stats
      const totalResponses = validResponses.length;
      const activeResponses = validResponses.filter((r) => r.isActive).length;
      const inactiveResponses = totalResponses - activeResponses;
      const categories = [
        ...new Set(validResponses.map((r) => r.category).filter(Boolean)),
      ];

      setStats({
        totalResponses,
        activeResponses,
        inactiveResponses,
        totalCategories: categories.length,
      });

      console.log("📈 Stats calculated:", {
        totalResponses,
        activeResponses,
        inactiveResponses,
        totalCategories: categories.length,
      });
    } catch (error) {
      console.error("❌ API Error:", error);
      console.error("  - Error message:", error.message);
      console.error("  - Error response:", error.response);
      console.error("  - Error data:", error.response?.data);

      showError(error, "Failed to load responses.");
      setResponses([]);
      setStats({
        totalResponses: 0,
        activeResponses: 0,
        inactiveResponses: 0,
        totalCategories: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (
      !confirm(
        "Are you sure you want to delete this response? This action cannot be undone.",
      )
    ) {
      return;
    }

    try {
      await api.delete(`/admin/responses/${id}`);
      showSuccess("Response deleted successfully.");
      fetchResponses();
    } catch (error) {
      console.error("Failed to delete response:", error);
      showError(error, "Failed to delete response.");
    }
  };

  const handleToggleActive = async (response) => {
    try {
      await api.patch(`/admin/responses/${response._id}/toggle`);
      showSuccess(
        `Response ${
          response.isActive ? "deactivated" : "activated"
        } successfully.`,
      );
      fetchResponses();
    } catch (error) {
      console.error("Failed to toggle response:", error);
      showError(error, "Failed to update response status.");
    }
  };

  const handleEdit = (response) => {
    setEditingResponse(response);
    setShowModal(true);
  };

  const handleCreate = () => {
    setEditingResponse(null);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingResponse(null);
  };

  const handleModalSuccess = () => {
    setShowModal(false);
    setEditingResponse(null);
    showSuccess("Response saved successfully.");

    fetchResponses();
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
          <ResponsesHeader onCreateResponse={handleCreate} />

          {/* Stats */}
          <ResponsesStats stats={stats} loading={loading} />

          {/* Filters */}
          <ResponsesFilters
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            filterActive={filterActive}
            setFilterActive={setFilterActive}
          />

          {/* Response List */}
          <ResponseList
            responses={responses}
            loading={loading}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onToggleActive={handleToggleActive}
          />

          {/* Create/Edit Modal */}
          {showModal && (
            <ResponseModal
              response={editingResponse}
              onClose={handleModalClose}
              onSuccess={handleModalSuccess}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default ResponsesPage;
