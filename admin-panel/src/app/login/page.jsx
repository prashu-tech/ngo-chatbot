"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";
import { saveAuthData } from "@/lib/auth";
import LoginBranding from "@/components/login/LoginBranding";
import LoginHeader from "@/components/login/LoginHeader";
import LoginForm from "@/components/login/LoginForm";
import LoginFooter from "@/components/login/LoginFooter";
import { showSuccess, showError } from "@/lib/notifications";

const Page = () => {
  const router = useRouter();
  const { login } = useAuth();

  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fix hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSubmit = async (formData) => {
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/admin/auth/login", formData);

      const { token, admin } = response.data.data;

      saveAuthData(token, admin);

      login(token, admin);

      // Toast success message
      showSuccess("Login successful. Redirecting to dashboard...");

      router.push("/dashboard");
    } catch (err) {
      console.error("Login error:", err);

      // More specific inline error for the form
      if (err.response?.status === 401) {
        const msg = "Invalid email or password.";
        setError(msg);
        showError(msg); // or showError(err, msg)
      } else if (err.response?.status === 404) {
        const msg = "Admin account not found.";
        setError(msg);
        showError(msg);
      } else {
        const msg = "Login failed. Please try again.";
        setError(msg);
        showError(err, msg);
      }
    } finally {
      setLoading(false);
    }
  };

  // Don't render until client-side is ready
  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-500 to-blue-200">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap bg-gradient-to-b from-blue-500 to-blue-200 min-h-screen">
      {/* Left Section - Branding */}
      <LoginBranding />

      {/* Right Section - Login Form */}
      <div className="flex flex-col items-center justify-center w-full md:w-[60%] bg-white p-6 md:rounded-l-3xl">
        {/* Header */}
        <LoginHeader />

        {/* Form */}
        <LoginForm onSubmit={handleSubmit} loading={loading} error={error} />

        {/* Footer */}
        <LoginFooter />
      </div>
    </div>
  );
};

export default Page;
