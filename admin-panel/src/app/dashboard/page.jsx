"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";
import Sidebar from "@/components/Sidebar";
import NavBar from "@/components/NavBar";
import WelcomeBanner from "@/components/dashboard/WelcomeBanner";
import StatsCard from "@/components/dashboard/StatsCard";
import QuickActionsCard from "@/components/dashboard/QuickActionsCard";
import TopQuestionsCard from "@/components/dashboard/TopQuestionsCard";
import RecentActivityCard from "@/components/dashboard/RecentActivityCard";
import { showSuccess, showError } from "@/lib/notifications";

const Page = () => {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [stats, setStats] = useState({
    totalConversations: 0,
    activeUsers: 0,
    totalResponses: 0,
    totalMessages: 0,
  });
  const [topQuestions, setTopQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      showError(
        "You must be logged in to access the dashboard. Redirecting to login...",
      );
      router.push("/login");
    } else if (user) {
      fetchDashboardData();
    }
  }, [user, authLoading, router]);

  const fetchDashboardData = async () => {
    try {
      // Fetch overview stats
      const statsResponse = await api.get("/admin/analytics/overview");
      setStats(statsResponse.data.data || {});

      // Fetch top questions
      const questionsResponse = await api.get(
        "/admin/analytics/popular-questions?limit=5",
      );
      setTopQuestions(questionsResponse.data.data || []);

      showSuccess("Dashboard data loaded successfully.");
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);

      showError(error, "Failed to load dashboard data.");
    } finally {
      setLoading(false);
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

        {/* Dashboard Content */}
        <div className="p-6">
          {/* Welcome Banner */}
          <WelcomeBanner />

          {/* Stats Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatsCard
              title="Total Conversations"
              value={stats.totalConversations || 0}
              icon="💬"
              bgColor="bg-blue-100"
              loading={loading}
            />
            <StatsCard
              title="Active Users (24h)"
              value={stats.activeUsers || 0}
              icon="👥"
              bgColor="bg-green-100"
              loading={loading}
            />
            <StatsCard
              title="Total Responses"
              value={stats.totalResponses || 0}
              icon="📝"
              bgColor="bg-purple-100"
              loading={loading}
            />
            <StatsCard
              title="Total Messages"
              value={stats.totalMessages || 0}
              icon="✉️"
              bgColor="bg-orange-100"
              loading={loading}
            />
          </div>

          {/* Quick Actions */}
          <QuickActionsCard />

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Questions */}
            <TopQuestionsCard questions={topQuestions} loading={loading} />

            {/* Recent Activity */}
            <RecentActivityCard />
          </div>

          {/* Info Alert */}
          <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="text-lg font-semibold text-blue-900 mb-2">
              🎉 Dashboard is Ready!
            </h3>
            <p className="text-blue-700">
              Your admin panel is fully functional. You can now manage
              responses, train the bot, and view analytics.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;
