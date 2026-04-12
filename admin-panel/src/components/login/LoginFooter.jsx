"use client";

const LoginFooter = () => {
  return (
    <div className="mt-6 space-y-4 w-full max-w-md">
      {/* Helper Text */}
      <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
        <p className="text-xs text-gray-600 text-center">
          💡 <strong>First time?</strong> Create super admin in backend first
        </p>
      </div>

      {/* Footer Copyright */}
      <p className="text-xs text-gray-500 text-center">
        © 2025 VSM Thane. All rights reserved.
      </p>
    </div>
  );
};

export default LoginFooter;
