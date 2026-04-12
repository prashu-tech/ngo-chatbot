'use client';

import ChatWidget from '@/components/Chat/ChatWidget.jsx';

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* YOUR WEBSITE CONTENT HERE */}
      <div className="max-w-7xl mx-auto px-4 py-20">
        <h1 className="text-4xl font-bold mb-4">Welcome to VSM Thane</h1>
        <p className="text-gray-600 text-lg mb-8">
          Helping deserving students from Maharashtra pursue higher education.
        </p>
        
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-gradient-to-br from-purple-50 to-orange-50 p-8 rounded-xl">
            <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
            <p className="text-gray-700">
              VSM developed a unique mentor-student model to transform students into confident, responsible, and independent members of society.
            </p>
          </div>
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-8 rounded-xl">
            <h2 className="text-2xl font-bold mb-4">Our Programs</h2>
            <p className="text-gray-700">
              We offer mentorship, career guidance, engineering programs, hackathons, and social camps to support student growth.
            </p>
          </div>
        </div>

        {/* CHATBOT WIDGET - WILL APPEAR IN BOTTOM RIGHT */}
      </div>

      {/* FLOATING CHATBOT WIDGET */}
      <ChatWidget />
    </div>
  );
}
