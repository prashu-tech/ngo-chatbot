"use client";

const LoginBranding = () => {
  return (
    <div className="hidden md:flex md:w-[40%] bg-gradient-to-b from-blue-600 to-blue-300 items-center justify-center">
      <div className="text-center">
        <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center mb-4 mx-auto shadow-lg">
          <span className="text-6xl">🤖</span>
        </div>
        <h1 className="text-white text-3xl font-bold mb-2">VSM Chatbot</h1>
        <p className="text-blue-100 text-lg">Admin Management System</p>
        <div className="mt-8 space-y-3 text-blue-100">
          <div className="flex items-center justify-center space-x-2">
            <span className="text-2xl">✅</span>
            <p>Manage Responses</p>
          </div>
          <div className="flex items-center justify-center space-x-2">
            <span className="text-2xl">🔄</span>
            <p>Train AI Bot</p>
          </div>
          <div className="flex items-center justify-center space-x-2">
            <span className="text-2xl">📊</span>
            <p>View Analytics</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginBranding;
