"use client";
import { useAuth } from '@/contexts/AuthContext';

const WelcomeBanner = () => {
  const { user } = useAuth();
  
  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? 'Good Morning' : currentHour < 18 ? 'Good Afternoon' : 'Good Evening';

  return (
    <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 mb-8 text-white">
      <h2 className="text-2xl font-bold mb-2">
        {greeting}, {user?.firstName}! 👋
      </h2>
      <p className="text-blue-100">
        Welcome to your dashboard. Here's what's happening with your chatbot today.
      </p>
    </div>
  );
};

export default WelcomeBanner;
