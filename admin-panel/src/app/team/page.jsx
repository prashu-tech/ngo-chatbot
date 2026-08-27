"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";
import Sidebar from "@/components/Sidebar";
import NavBar from "@/components/NavBar";
import TeamHeader from "@/components/team/TeamHeader";
import TeamStats from "@/components/team/TeamStats";
import AdminCard from "@/components/team/AdminCard";
import AdminModal from "@/components/team/AdminModal";
import EmptyTeamState from "@/components/team/EmptyTeamState";
import { showSuccess, showError, showInfo } from "@/lib/notifications";

const Page = () => {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [admins, setAdmins] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState(null);

  console.log("Team Page - User:", user);
  console.log("Team Page - Auth Loading:", authLoading);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        showError(
          "You must be logged in to manage team. Redirecting to login...",
        );
        router.push("/login");
      } else {
        // Super admin has full access
        if (user.role === "super-admin") {
          fetchTeamData();
        }
        // Regular admin needs specific permission
        else if (user.permissions?.canManageAdmins) {
          fetchTeamData();
        }
        // No permission - redirect
        else {
          showError(null, "You do not have permission to access this page");
          router.push("/dashboard");
        }
      }
    }
  }, [user, authLoading, router]);

  const fetchTeamData = async () => {
    try {
      // Fetch all admins
      const adminsResponse = await api.get("/admin/admins");
      const adminsData = adminsResponse.data.data || [];
      setAdmins(Array.isArray(adminsData) ? adminsData : []);

      // Calculate stats
      const stats = {
        totalAdmins: adminsData.length,
        superAdmins: adminsData.filter((a) => a.role === "super-admin").length,
        regularAdmins: adminsData.filter((a) => a.role === "admin").length,
        activeToday: adminsData.filter((a) => a.isActive).length,
      };
      setStats(stats);
    } catch (error) {
      showError(error, "Failed to load team data");
      setAdmins([]);
      setStats({});
    } finally {
      setLoading(false);
    }
  };

  const handleAddNew = () => {
    setEditingAdmin(null);
    setIsModalOpen(true);
  };

  const handleEdit = (admin) => {
    setEditingAdmin(admin);
    setIsModalOpen(true);
  };

  const handleSave = async (formData) => {
    try {
      if (editingAdmin) {
        // Update existing admin - TWO separate API calls

        // 1. Update basic info (firstName, lastName)
        await api.put(`/admin/admins/${editingAdmin._id}`, {
          firstName: formData.firstName,
          lastName: formData.lastName,
          isActive: formData.isActive,
        });

        // 2. Update permissions and role (if changed)
        await api.patch(`/admin/admins/${editingAdmin._id}/permissions`, {
          permissions: formData.permissions,
          role: formData.role,
        });

        showSuccess("Admin updated successfully! ✅");
      } else {
        // Create new admin
        await api.post("/admin/admins", formData);
        showSuccess("Admin created successfully! ✅");
      }

      setIsModalOpen(false);
      setEditingAdmin(null);
      fetchTeamData();
    } catch (error) {
      console.error("Failed to save admin:", error);
      showError(error, "Failed to save admin. Please try again.");
    }
  };

  const handleDelete = async (admin) => {
    if (!confirm(`Are you sure you want to deactivate ${admin.name}?`)) {
      return;
    }

    try {
      await api.patch(`/admin/admins/${admin._id}/deactivate`);
      showSuccess("Admin deactivated successfully ✅");
      fetchTeamData();
    } catch (error) {
      console.error("Failed to deactivate admin:", error);
      showError(error, "Failed to deactivate admin.");
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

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
          <TeamHeader onAddNew={handleAddNew} userRole={user.role} />

          {/* Stats Cards */}
          <TeamStats stats={stats} loading={loading} />

          {/* Admins Grid */}
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading team members...</p>
            </div>
          ) : !Array.isArray(admins) || admins.length === 0 ? (
            <EmptyTeamState onAddNew={handleAddNew} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {admins.map((admin) => (
                <AdminCard
                  key={admin._id}
                  admin={admin}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  currentUser={user}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      <AdminModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingAdmin(null);
        }}
        onSave={handleSave}
        editingAdmin={editingAdmin}
      />
    </div>
  );
};

export default Page;
