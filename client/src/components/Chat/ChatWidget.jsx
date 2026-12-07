"use client";

import { useState, useEffect } from "react";
import ChatBot from "./ChatBot";

export const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  console.log("ChatWidget rendered, isOpen:", isOpen); // Debug

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    if (isOpen && isMobile) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen, isMobile]);

  const handleClose = () => {
    console.log("❌ CLOSE BUTTON CLICKED! Closing chat..."); // Debug
    setIsOpen(false);
  };

  const handleToggle = () => {
    console.log("🔄 Toggle clicked, current isOpen:", isOpen); // Debug
    setIsOpen(!isOpen);
  };

  return (
    <>
      {isOpen && isMobile && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          onClick={() => {
            console.log("📱 Mobile overlay clicked");
            handleClose();
          }}
        />
      )}

      <div
        className={`fixed z-50 transition-all duration-300 ease-in-out ${
          isOpen
            ? "opacity-100 scale-100"
            : "opacity-0 scale-95 pointer-events-none"
        }`}
        style={{
          width: isMobile ? "100vw" : "400px",
          height: isMobile ? "100vh" : "600px",
          maxHeight: isMobile ? "100vh" : "85vh",
          bottom: isMobile ? "0" : "100px",
          right: isMobile ? "0" : "24px",
          borderRadius: isMobile ? "0" : "16px",
          boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
        }}
      >
        {isOpen && (
          <div className="w-full h-full overflow-hidden lg:rounded-2xl shadow-2xl">
            <ChatBot onClose={handleClose} />
          </div>
        )}
      </div>

      <button
        onClick={handleToggle}
        aria-label={isOpen ? "Close chat" : "Open chat"}
        className={`fixed bottom-6 right-6 z-50 group transition-all duration-300 ${
          isOpen ? "scale-0" : "scale-100"
        } animate-bounce-slow`}
      >
        <div className="relative">
          {/* Pulsing glow ring */}
          <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-orange-500 rounded-full blur opacity-75 group-hover:opacity-100 transition duration-300 animate-pulse"></div>

          {/* Main button */}
          <div className="relative w-16 h-16 bg-gradient-to-br from-purple-600 via-purple-700 to-orange-500 rounded-full shadow-2xl hover:shadow-purple-500/50 flex items-center justify-center transform group-hover:scale-110 transition-all duration-300">
            <svg
              className="w-8 h-8 text-white"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H8l-2 2V4h14v12z" />
            </svg>
          </div>

          {/* Online badge */}
          <span className="absolute top-0 right-0 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500 border-2 border-white"></span>
          </span>
        </div>
      </button>


{isOpen && (
  <button
    onClick={() => {
      console.log("🔴 Red close button clicked");
      handleClose();
    }}
    aria-label="Close chat"
    style={
      isMobile
        ? {
            top: "calc(env(safe-area-inset-top, 0px) + 12px)",
            right: "16px",
          }
        : {
            bottom: "24px",
            right: "24px",
          }
    }
    className="fixed z-[60] w-12 h-12 bg-red-500 hover:bg-red-600 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110"
  >
    <svg
      className="w-6 h-6 text-white"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2.5}
        d="M6 18L18 6M6 6l12 12"
      />
    </svg>
  </button>
)}

    </>
  );
};

export default ChatWidget;
