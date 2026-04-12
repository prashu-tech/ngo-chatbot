'use client';

import { Select } from '@/components/UI';
import { CONFIG } from '@/config/config';

export const ChatHeader = ({ userRole, onRoleChange, onClose, showCloseButton = true }) => {
  return (
    <div className="bg-gradient-to-r from-purple-600 via-purple-700 to-orange-600 px-4 py-3 shadow-lg border-b border-purple-500/30">
      <div className="flex justify-between items-center gap-3">
        {/* LEFT: Logo and Title */}
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg flex-shrink-0 ring-2 ring-purple-300/50">
            <span className="text-2xl">🤖</span>
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-white truncate">VSM AI</h2>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              <p className="text-xs text-purple-100">Online</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
