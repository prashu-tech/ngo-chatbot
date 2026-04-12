/**
 * useChat Hook
 * Main chat logic and state management
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import chatService from '@/services/chatService.js'; 
import { CONFIG } from '@/config/config.js'; 
import { generateSessionId } from '@/utils/formatters.js'; 

export const useChat = (initialRole = 'student') => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: CONFIG.MESSAGES.WELCOME,
      timestamp: new Date()
    }
  ]);

  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [userRole, setUserRole] = useState(initialRole);
  const [error, setError] = useState(null);
  const [sessionId] = useState(generateSessionId());
  const messagesEndRef = useRef(null);

  // Auto scroll to bottom
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: CONFIG.CHAT.SCROLL_BEHAVIOR });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Send message handler
  const sendMessage = useCallback(async (e) => {
    e?.preventDefault();

    if (!inputMessage.trim()) return;

    // Add user message
    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsLoading(true);
    setError(null);

    try {
      // Call API
      const response = await chatService.sendMessage(
        sessionId,
        inputMessage,
        userRole
      );

      // Add bot responses
      if (response.data?.botResponses?.length > 0) {
        response.data.botResponses.forEach((botResponse, index) => {
          setTimeout(() => {
            const botMsg = {
              id: Date.now() + index,
              sender: 'bot',
              text: botResponse,
              timestamp: new Date()
            };
            setMessages(prev => [...prev, botMsg]);
          }, index * CONFIG.CHAT.TYPING_DELAY);
        });
      }
    } catch (err) {
      console.error('Error sending message:', err);
      setError(err.message);

      const errorMsg = {
        id: Date.now(),
        sender: 'bot',
        text: CONFIG.MESSAGES.ERROR,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  }, [inputMessage, sessionId, userRole]);

  // Clear chat
  const clearChat = useCallback(() => {
    setMessages([
      {
        id: 1,
        sender: 'bot',
        text: CONFIG.MESSAGES.WELCOME,
        timestamp: new Date()
      }
    ]);
  }, []);

  return {
    messages,
    inputMessage,
    setInputMessage,
    isLoading,
    userRole,
    setUserRole,
    error,
    sessionId,
    sendMessage,
    clearChat,
    messagesEndRef
  };
};
