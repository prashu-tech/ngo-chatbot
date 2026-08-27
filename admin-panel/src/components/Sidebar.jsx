"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

const Sidebar = () => {
  const pathname = usePathname();
  const { user } = useAuth();

  const menuItems = [
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: "📊",
      permission: null, // Everyone can access
    },
    {
      name: "Responses",
      href: "/responses",
      icon: "💬",
      permission: "canManageResponses",
    },
    {
      name: "NLU",
      href: "/NLU",
      icon: "🔄",
      permission: "canTrainBot",
    },
    {
      name: "Stories",
      href: "/stories",
      icon: "📖",
      permission: "canTrainBot",
    },
    {
      name: "Rule Management",
      href: "/rules",
      icon: "📏",
      permission: "canTrainBot",
    },
    {
      name: "Training",
      href: "/training",
      icon: "🤖",
      permission: "canTrainBot",
    },
    {
      name: "Analytics",
      href: "/analytics",
      icon: "📈",
      permission: "canViewAnalytics",
    },
    {
      name: "Team",
      href: "/team",
      icon: "👥",
      permission: "canManageAdmins",
    },
    {
      name: "Profile",
      href: "/profile",
      icon: "⚙️",
      permission: null,
    },
  ];

  const hasPermission = (permission) => {
    if (!permission) return true; // No permission required
    if (!user) return false; // Not logged in
    if (user.role === "super-admin") return true; // Super admin has all permissions
    return user.permissions?.[permission] === true; // Check specific permission
  };

  return (
    <div className="w-64 bg-gray-900 min-h-screen text-white hidden md:block">
      {/* Logo */}
      <div className="p-6 border-b border-gray-800">
        <h1 className="text-xl font-bold">VSM Admin</h1>
        <p className="text-sm text-gray-400 mt-1">Chatbot Management</p>
      </div>

      {/* User Info */}
      <div className="p-4 border-b border-gray-800">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
            <span className="text-lg">👤</span>
          </div>
          <div>
            <p className="text-sm font-medium">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-gray-400 capitalize">
              {user?.role?.replace("_", " ")}
            </p>
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <nav className="p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            if (!hasPermission(item.permission)) return null;

            const isActive = pathname === item.href;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-gray-300 hover:bg-gray-800"
                  }`}
                >
                  <span className="text-xl">{item.icon}</span>
                  <span className="font-medium">{item.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
        <p className="text-xs text-gray-500 text-center">© 2026 VSM Thane</p>
    </div>

  );
};

export default Sidebar;
