"use client";

import { useChat } from "@/hooks";
import { ChatHeader, ChatMessage, ChatInput } from ".";
import { TypingIndicator } from "../Loader/TypingIndicator";
import { ROLE_QUESTIONS, ROLE_INFO } from "@/config/questions";
import { useState } from "react";

export const ChatBot = ({ initialRole = null, onClose }) => {
  const {
    messages,
    inputMessage,
    setInputMessage,
    isLoading,
    userRole,
    setUserRole,
    sendMessage,
    messagesEndRef,
  } = useChat(initialRole);

  const [showRoleSelection, setShowRoleSelection] = useState(!initialRole);
  const [showQuestions, setShowQuestions] = useState(false);

  const handleRoleSelect = (role) => {
    setUserRole(role);
    setShowRoleSelection(false);
    setShowQuestions(true);
  };

  const handleQuestionClick = (question) => {
    setInputMessage(question.query);
    setShowQuestions(false);
    setTimeout(() => {
      const form = document.getElementById("chat-form");
      if (form) {
        form.dispatchEvent(
          new Event("submit", { bubbles: true, cancelable: true }),
        );
      }
    }, 100);
  };


  // Combine consecutive bot messages into one message
  const groupedMessages = messages.slice(1).reduce((acc, msg) => {
    const lastMessage = acc[acc.length - 1];

    // If the previous message is also from the bot,
    // append the new text to the same message.
    if (msg.sender !== "user" && lastMessage && lastMessage.sender !== "user") {
      lastMessage.text += "\n\n" + msg.text;
      lastMessage.timestamp = msg.timestamp;
    } else {
      acc.push({ ...msg });
    }

    return acc;
  }, []);


  const currentQuestions = userRole ? ROLE_QUESTIONS[userRole] : [];

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-gray-900 via-gray-950 to-black text-white relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-0 left-0 w-96 h-96 bg-purple-500 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-orange-500 rounded-full blur-3xl animate-pulse-slow"></div>
      </div>

      {/* HEADER WITH CLOSE BUTTON */}
      <ChatHeader
        userRole={userRole}
        onRoleChange={(newRole) => {
          setUserRole(newRole);
          setShowQuestions(true);
        }}
        onClose={onClose}
        showCloseButton={true}
      />

      {/* MESSAGES CONTAINER */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 scrollbar-thin scrollbar-thumb-purple-500/30 scrollbar-track-transparent relative z-10">
        {/* ROLE SELECTION SCREEN WITH ANIMATED BOT */}
        {showRoleSelection && (
          <div className="text-center py-6 px-4 animate-fadeIn">
            <h3 className="text-2xl font-bold mb-2 bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent animate-pulse">
              Welcome to VSM Thane!
            </h3>
            <p className="text-gray-400 text-sm mb-6">
              I'm here to help you 24/7. Please select your role to get started:
            </p>

            {/* ROLE SELECTION BUTTONS */}
            <div className="grid grid-cols-1 gap-3 max-w-sm mx-auto">
              {Object.entries(ROLE_INFO).map(([role, info]) => (
                <button
                  key={role}
                  onClick={() => handleRoleSelect(role)}
                  className={`p-4 bg-gradient-to-r ${info.color} rounded-xl hover:shadow-lg hover:shadow-purple-500/30 hover:scale-105 transition-all duration-300 text-left`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{info.emoji}</span>
                    <div>
                      <h4 className="font-bold text-white">{info.title}</h4>
                      <p className="text-xs text-white/80">
                        {info.description}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* QUESTIONS SCREEN */}
        {showQuestions && !showRoleSelection && currentQuestions.length > 0 && (
          <div className="space-y-3 animate-fadeIn">
            <div className="text-center mb-4">
              <h4 className="text-lg font-semibold text-white mb-2">
                {ROLE_INFO[userRole]?.emoji} {ROLE_INFO[userRole]?.title}{" "}
                Questions
              </h4>
              <p className="text-sm text-gray-400">
                Select a question to get your answer:
              </p>
            </div>

            {currentQuestions.map((question) => (
              <button
                key={question.id}
                onClick={() => handleQuestionClick(question)}
                className="w-full p-3 bg-gradient-to-r from-gray-800 to-gray-900 hover:from-purple-600/30 hover:to-orange-500/30 border border-gray-700 hover:border-purple-500/50 rounded-xl text-left text-sm transition-all duration-300 hover:scale-102 hover:shadow-lg hover:shadow-purple-500/20"
              >
                {question.text}
              </button>
            ))}

            <button
              onClick={() => setShowQuestions(false)}
              className="w-full mt-4 p-3 bg-gray-800 hover:bg-gray-700 border border-gray-600 rounded-xl text-sm transition-all"
            >
              ✍️ Or type your own question
            </button>
            <button
              onClick={() => {
                setUserRole(null);
                setShowQuestions(false);
                setShowRoleSelection(true);
              }}
              className="w-full mt-2 p-3 bg-gray-800 hover:bg-gray-700 border border-gray-600 rounded-xl text-sm transition-all"
            >
              ⬅️ Back to Role Selection
            </button>
          </div>
        )}

        {/* MESSAGES */}
        {!showRoleSelection && !showQuestions && (
          <div className="space-y-4">
            {groupedMessages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
            ))}
            {isLoading && <TypingIndicator />}

            {messages.length > 1 && (
              <button
                onClick={() => setShowQuestions(true)}
                className="w-full p-3 bg-gradient-to-r from-purple-600/20 to-orange-500/20 hover:from-purple-600/40 hover:to-orange-500/40 border border-purple-500/30 rounded-xl text-sm transition-all"
              >
                📋 Show more questions
              </button>
            )}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* INPUT FORM */}
      {!showRoleSelection && !showQuestions && (
        <ChatInput
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onSubmit={sendMessage}
          isLoading={isLoading}
          formId="chat-form"
        />
      )}

      {/* Powered by badge */}
      <div className="px-4 py-2 text-center border-t border-gray-800 relative z-10">
        <p className="text-xs text-gray-600">
          Powered by{" "}
          <span className="font-semibold bg-gradient-to-r from-purple-400 to-orange-400 bg-clip-text text-transparent">
            VSM AI
          </span>
        </p>
      </div>
    </div>
  );
};

export default ChatBot;
