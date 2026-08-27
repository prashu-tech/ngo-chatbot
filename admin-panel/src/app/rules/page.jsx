"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { showSuccess, showError, showInfo } from "@/lib/notifications";

// Layout components
import Sidebar from "@/components/Sidebar";
import NavBar from "@/components/NavBar";

// Rule components
import RulesHeader from "@/components/rules/RulesHeader";
import RulesStats from "@/components/rules/RulesStats";
import RulesFilters from "@/components/rules/RulesFilters";
import RuleList from "@/components/rules/RuleList";
import RuleModal from "@/components/rules/RuleModal";

const RulesPage = () => {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [rules, setRules] = useState([]);
  const [stats, setStats] = useState({
    totalRules: 0,
    activeRules: 0,
    inactiveRules: 0,
    totalSteps: 0,
  });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterActive, setFilterActive] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editingRule, setEditingRule] = useState(null);

  // Check permission
  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        showError(
          "You must be logged in to manage rules. Redirecting to login...",
        );
        router.push("/login");
      } else if (!user.permissions?.canTrainBot) {
        showError(null, "You do not have permission to manage rules");
        router.push("/dashboard");
      }
    }
  }, [user, authLoading, router]);

  const fetchRules = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();

      if (searchQuery.trim()) {
        params.append("search", searchQuery.trim());
      }

      if (filterActive !== "all") {
        params.append("isActive", filterActive === "active");
      }

      const response = await api.get(`/admin/rules?${params.toString()}`);
      const rulesArray = response?.data?.data?.rules || [];

      const validRules = Array.isArray(rulesArray)
        ? rulesArray.filter((rule) => rule && rule._id)
        : [];

      setRules(validRules);

      const totalRules = validRules.length;
      const activeRules = validRules.filter((rule) => rule.isActive).length;
      const inactiveRules = totalRules - activeRules;
      const totalSteps = validRules.reduce(
        (sum, rule) => sum + (rule.steps?.length || 0),
        0,
      );

      setStats({
        totalRules,
        activeRules,
        inactiveRules,
        totalSteps,
      });
    } catch (error) {
      console.error("Failed to fetch rules:", error);
      showError(error, "Failed to load rules");
      setRules([]);
      setStats({
        totalRules: 0,
        activeRules: 0,
        inactiveRules: 0,
        totalSteps: 0,
      });
    } finally {
      setLoading(false);
    }
  }, [searchQuery, filterActive]);

  // Fetch rules
  useEffect(() => {
    if (user?.permissions?.canTrainBot) {
      fetchRules();
    }
  }, [fetchRules, user]);

  const handleDelete = async (id) => {
    const confirmed = confirm(
      "Are you sure you want to delete this rule? This action cannot be undone.",
    );

    if (!confirmed) return;

    try {
      await api.delete(`/admin/rules/${id}`);
      showSuccess("Rule deleted successfully! ✅");
      fetchRules();
    } catch (error) {
      console.error("Failed to delete rule:", error);
      showError(error, "Failed to delete rule");
    }
  };

  const handleToggleActive = async (rule) => {
    try {
      if (rule.isActive) {
        await api.patch(`/admin/rules/${rule._id}/deactivate`);
        showSuccess("Rule deactivated successfully! ✅");
      } else {
        await api.patch(`/admin/rules/${rule._id}/reactivate`);
        showSuccess("Rule activated successfully! ✅");
      }

      fetchRules();
    } catch (error) {
      console.error("Failed to toggle rule status:", error);
      showError(error, "Failed to update rule status");
    }
  };

  const handleEdit = (rule) => {
    setEditingRule(rule);
    setShowModal(true);
  };

  const handleCreate = () => {
    setEditingRule(null);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingRule(null);
  };

  const handleModalSuccess = () => {
    setShowModal(false);
    setEditingRule(null);
    showSuccess("Rule saved successfully! ✅");

    fetchRules();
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
          <RulesHeader onCreateRule={handleCreate} />

          <RulesStats stats={stats} loading={loading} />

          <RulesFilters
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            filterActive={filterActive}
            setFilterActive={setFilterActive}
          />

          <RuleList
            rules={rules}
            loading={loading}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onToggleActive={handleToggleActive}
            onCreateRule={handleCreate}
          />

          {showModal && (
            <RuleModal
              rule={editingRule}
              onClose={handleModalClose}
              onSuccess={handleModalSuccess}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default RulesPage;
