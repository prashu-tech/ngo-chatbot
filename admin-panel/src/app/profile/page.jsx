"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";
import Sidebar from "@/components/Sidebar";
import NavBar from "@/components/NavBar";
import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileCard from "@/components/profile/ProfileCard";
import PersonalInfoForm from "@/components/profile/PersonalInfoForm";
import ChangePasswordForm from "@/components/profile/ChangePasswordForm";
import PermissionsCard from "@/components/profile/PermissionsCard";
import { showSuccess, showError } from "@/lib/notifications";

const Page = () => {
  const router = useRouter();
  const { user, loading: authLoading, updateUser } = useAuth();

  const [saving, setSaving] = useState(false);
  const [changing, setChanging] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      showError(
        "You must be logged in to view your profile. Redirecting to login...",
      );
      router.push("/login");
    }
  }, [user, authLoading, router]);

  const handleSavePersonalInfo = async (formData) => {
    setSaving(true);
    try {
      // ✅ FIXED: Correct path with /auth/
      const response = await api.put("/admin/auth/profile", {
        firstName: formData.firstName,
        lastName: formData.lastName,
        // email: formData.email,  // Don't allow email change for security
      });

      // Update user in context
      if (updateUser) {
        updateUser(response.data.data);
      }

      showSuccess("Profile updated successfully.");
    } catch (error) {
      console.error("Failed to update profile:", error);
      showError(error, "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (formData) => {
    setChanging(true);
    try {
      // ✅ FIXED: Correct path with /auth/
      await api.put("/admin/auth/change-password", {
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
      });

      showSuccess("Password changed successfully.");
    } catch (error) {
      console.error("Failed to change password:", error);
      showError(error, "Failed to change password.");
    } finally {
      setChanging(false);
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
          <ProfileHeader />

          {/* Profile Card */}
          <div className="mb-6">
            <ProfileCard user={user} />
          </div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Personal Info Form */}
            <PersonalInfoForm
              user={user}
              onSave={handleSavePersonalInfo}
              saving={saving}
            />

            {/* Change Password Form */}
            <ChangePasswordForm
              onChangePassword={handleChangePassword}
              changing={changing}
            />
          </div>

          {/* Permissions Card */}
          <PermissionsCard user={user} />
        </div>
      </div>
    </div>
  );
};

export default Page;
