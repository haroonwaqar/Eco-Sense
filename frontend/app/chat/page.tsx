'use client';

import { useState, useRef, useEffect } from 'react';
import { sendChatMessage, ChatReply } from '@/lib/api';
import { ChatMessage } from '@/components/chat/ChatMessage';
import { MessageInput } from '@/components/chat/MessageInput';
import { LoadingIndicator } from '@/components/chat/LoadingIndicator';
import { TopNavigation } from '@/components/TopNavigation';

/**
 * Chat Page Component
 * 
 * This component manages the chat state and coordinates between
 * the message display, input, and API communication.
 */
interface ChatMessageEntry {
  role: 'user' | 'ai';
  content: string;
  metadata?: any;
}

export default function ChatPage() {
  // State to store all messages (both user and AI)
  const [messages, setMessages] = useState<ChatMessageEntry[]>([]);
  
  // State to track if we're currently waiting for an AI response
  const [isLoading, setIsLoading] = useState(false);
  
  // State to store any error messages
  const [error, setError] = useState<string | null>(null);
  
  // Ref to the messages container - used for auto-scrolling
  const messagesEndRef = useRef<HTMLDivElement>(null);

  /**
   * Auto-scroll to bottom when new messages are added
   * This ensures users always see the latest message
   */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Load conversation from localStorage on mount
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem('ecosense_chat_v1');
      if (stored) {
        const parsed = JSON.parse(stored) as ChatMessageEntry[];
        if (Array.isArray(parsed)) {
          setMessages(parsed);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // Persist latest messages (truncate to last 40) whenever they change
  useEffect(() => {
    try {
      const toStore = messages.slice(-40);
      window.localStorage.setItem('ecosense_chat_v1', JSON.stringify(toStore));
    } catch {
      // ignore storage errors
    }
  }, [messages]);

  /**
   * Handle sending a message to the AI
   * 
   * @param message - The user's message text
   */
  const handleSendMessage = async (message: string) => {
    // Don't send empty messages
    if (!message.trim()) {
      return;
    }

    // Add user message to the chat immediately
    const userMessage = { role: 'user' as const, content: message };
    setMessages(prev => [...prev, userMessage]);
    
    // Clear any previous errors
    setError(null);
    
    // Set loading state
    setIsLoading(true);

    try {
      // Call the API to get AI response
      const reply: ChatReply = await sendChatMessage(message);
      
      // Add AI response to the chat (store metadata for future UI use)
      const aiMessage: ChatMessageEntry = { role: 'ai', content: reply.reply, metadata: reply.metadata };
      setMessages(prev => [...prev, aiMessage]);
      
    } catch (err) {
      // Handle errors gracefully
      const errorMessage = err instanceof Error ? err.message : 'Failed to get response from AI';
      setError(errorMessage);
      console.error('Error sending message:', err);
      
      // Optionally add an error message to the chat
      const errorChatMessage: ChatMessageEntry = { 
        role: 'ai', 
        content: `Sorry, I encountered an error: ${errorMessage}` 
      };
      setMessages(prev => [...prev, errorChatMessage]);
      
    } finally {
      // Always clear loading state, even if there was an error
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7FDF9]">
      <TopNavigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Chat Container */}
          <div className="chat-container">
            {/* Header */}
            <header className="chat-header">
              <h1>🌍 EcoSense Climate Assistant</h1>
              <p className="subtitle">Real-time weather, climate info & alerts for Pakistan</p>
            </header>

            {/* Messages area - scrollable container */}
            <div className="messages-container">
              {/* Show welcome message if no messages yet */}
              {messages.length === 0 && (
                <div className="welcome-message">
                  <p>🌍 Welcome to EcoSense AI Assistant!</p>
                  <p>I&apos;m your intelligent environmental monitoring assistant. I can help you with:</p>
                  <ul className="welcome-features">
                    <li>🌡️ Real-time environmental data (temperature, AQI, humidity)</li>
                    <li>🚨 Active alerts and warnings</li>
                    <li>📊 Historical trends and analytics</li>
                    <li>🌤️ Weather information for Pakistan cities</li>
                    <li>📈 Data insights and recommendations</li>
                    <li>🌱 Climate change information and solutions</li>
                  </ul>
                  <p><strong>Try asking:</strong></p>
                  <ul className="welcome-features">
                    <li>&quot;What&apos;s the current environmental status in Lahore?&quot;</li>
                    <li>&quot;Are there any active alerts?&quot;</li>
                    <li>&quot;Show me trends for the last month&quot;</li>
                    <li>&quot;What&apos;s the AQI in Karachi?&quot;</li>
                  </ul>
                </div>
              )}

              {/* Render all messages */}
              {messages.map((message, index) => (
                <ChatMessage
                  key={index}
                  role={message.role}
                  content={message.content}
                />
              ))}

              {/* Show loading indicator when waiting for AI response */}
              {isLoading && <LoadingIndicator />}

              {/* Invisible div at the bottom for auto-scrolling */}
              <div ref={messagesEndRef} />
            </div>

            {/* Error display (if any) */}
            {error && (
              <div className="error-banner">
                ⚠️ {error}
              </div>
            )}

            {/* Message input area */}
            <MessageInput
              onSendMessage={handleSendMessage}
              disabled={isLoading}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
