"use client";

const LoginHeader = () => {
  return (
    <div className="text-center mb-6">
      {/* Mobile Logo */}
      <div className="md:hidden flex justify-center mb-6">
        <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center shadow-lg">
          <span className="text-4xl">🤖</span>
        </div>
      </div>

      {/* Heading */}
      <h2 className="text-2xl md:text-3xl font-bold text-blue-600 mb-2">
        Welcome Back
      </h2>

      {/* Subheading */}
      <p className="text-lg md:text-xl font-medium text-blue-500">
        Login to manage your chatbot
      </p>
    </div>
  );
};

export default LoginHeader;
