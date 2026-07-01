"use client";

import { useState, useEffect, useRef } from "react";
import { MessageSquare, Send, X, Sparkles, Mic, Volume2, ArrowDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

const QUICK_SUGGESTIONS = [
  "General Physician search karein",
  "Dr. Faisal ki timing kya hai?",
  "Lahore me clinic list",
  "Mera sirdard hai, kis doctor ke paas jaon?"
];

// Detect Urdu Script characters to apply Nastaliq fonts dynamically
const containsUrduScript = (text: string) => {
  const urduPattern = /[\u0600-\u06FF]/;
  return urduPattern.test(text);
};

export function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [hasNewMessage, setHasNewMessage] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Load chat history from sessionStorage
  useEffect(() => {
    try {
      const savedHistory = sessionStorage.getItem("dw_chat_history");
      if (savedHistory) {
        setMessages(JSON.parse(savedHistory));
      } else {
        // Welcome message in Roman Urdu & English
        setMessages([
          {
            role: "assistant",
            content: "Assalam-o-Alaikum! Main DoctorWaqt AI Assistant hoon. Main aap ki madad doctors aur un ki active schedules dhoondnay mein kar sakta hoon. \n\nHow can I help you today?",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }
    } catch (e) {
      console.error("Failed to load chat history:", e);
    }
  }, []);

  // Save chat history to sessionStorage
  const saveChatHistory = (updatedMessages: Message[]) => {
    try {
      sessionStorage.setItem("dw_chat_history", JSON.stringify(updatedMessages));
    } catch (e) {
      console.error("Failed to save chat history:", e);
    }
  };

  // Scroll to bottom
  const scrollToBottom = (behavior: "smooth" | "auto" = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom("auto");
    }
  }, [isOpen]);

  useEffect(() => {
    scrollToBottom("smooth");
  }, [messages, loading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMessage: Message = {
      role: "user",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    saveChatHistory(newMessages);
    setInputValue("");
    setLoading(true);

    try {
      // Map frontend messages format to API requirements
      const apiPayload = newMessages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiPayload }),
      });

      if (!res.ok) throw new Error("API call failed");

      const data = await res.json();
      const rawText = data.content?.[0]?.text || data.content || "Sorry, I couldn't process that.";

      const assistantMessage: Message = {
        role: "assistant",
        content: rawText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      const updatedHistory = [...newMessages, assistantMessage];
      setMessages(updatedHistory);
      saveChatHistory(updatedHistory);
    } catch (err) {
      console.error("Chat Error:", err);
      const errorMessage: Message = {
        role: "assistant",
        content: "Kuch takneeki masla hua hai (Connection Error). Please check your internet connection and try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  // Form submit handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(inputValue);
  };

  // Suggestion click
  const handleSuggestionClick = (suggestion: string) => {
    handleSendMessage(suggestion);
  };

  // Clear Chat History
  const clearChat = () => {
    if (confirm("Kya aap chat history delete karna chahte hain?")) {
      const welcome: Message = {
        role: "assistant",
        content: "Assalam-o-Alaikum! Main DoctorWaqt AI Assistant hoon. Main aap ki madad doctors aur un ki active schedules dhoondnay mein kar sakta hoon. \n\nHow can I help you today?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages([welcome]);
      sessionStorage.removeItem("dw_chat_history");
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      <AnimatePresence>
        {/* Chat Widget Panel */}
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed bottom-24 right-6 w-[400px] h-[580px] bg-white/90 backdrop-blur-xl rounded-2xl border border-gray-200 shadow-2xl flex flex-col overflow-hidden max-w-[calc(100vw-32px)] max-h-[calc(100vh-120px)]"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#1A6B3C] to-[#22875C] p-4 text-white flex items-center justify-between shadow-md">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center relative">
                  <Sparkles className="w-5 h-5 text-accent animate-pulse" />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 border-2 border-[#1A6B3C] rounded-full" />
                </div>
                <div>
                  <h3 className="font-bold text-sm tracking-wide flex items-center gap-1.5">
                    DoctorWaqt AI
                  </h3>
                  <p className="text-xs text-emerald-100/80">Online | Timetable Assistant</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={clearChat} 
                  title="Clear Chat"
                  className="text-white/60 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors text-xs font-semibold"
                >
                  Clear
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-white/80 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Messages Box */}
            <div 
              ref={chatContainerRef}
              className="flex-1 p-4 overflow-y-auto space-y-4 bg-gray-50/50"
            >
              {messages.map((msg, index) => {
                const isUser = msg.role === "user";
                const isUrduText = containsUrduScript(msg.content);
                return (
                  <div
                    key={index}
                    className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm border ${
                        isUser
                          ? "bg-gradient-to-br from-[#1A6B3C] to-[#22875C] text-white border-transparent rounded-tr-none"
                          : "bg-white text-gray-800 border-gray-100 rounded-tl-none"
                      }`}
                    >
                      <p
                        className={`text-sm leading-relaxed whitespace-pre-wrap ${
                          isUrduText 
                            ? "font-urdu text-base text-right font-medium tracking-normal leading-loose pt-1" 
                            : ""
                        }`}
                      >
                        {msg.content}
                      </p>
                      <p
                        className={`text-[9px] mt-1.5 font-medium ${
                          isUser ? "text-emerald-100/60 text-right" : "text-gray-400"
                        }`}
                      >
                        {msg.timestamp}
                      </p>
                    </div>
                  </div>
                );
              })}

              {/* Typing indicator */}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-gray-100 shadow-sm rounded-2xl rounded-tl-none px-4 py-3">
                    <div className="flex gap-1.5 items-center h-4 py-1">
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggestions Chips (shown when no loading & history is small) */}
            {messages.length < 5 && !loading && (
              <div className="px-4 py-2 border-t border-gray-100 bg-white overflow-x-auto flex gap-2 no-scrollbar">
                {QUICK_SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="flex-shrink-0 bg-gray-50 hover:bg-emerald-50 hover:text-[#1A6B3C] border border-gray-100 hover:border-emerald-200 text-[11px] font-medium px-3 py-1.5 rounded-full transition-all duration-150 active:scale-95 text-gray-600"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            {/* Input Box */}
            <form
              onSubmit={handleSubmit}
              className="p-3 bg-white border-t border-gray-200 flex gap-2 items-center"
            >
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Doctor ya timings search karein..."
                className="flex-1 input-base py-2.5 text-sm"
                disabled={loading}
              />
              <div className="flex items-center gap-1">
                {/* Voice button layout ready for Phase 5 */}
                <button
                  type="button"
                  title="Voice Input (Voice Phase)"
                  className="p-2.5 text-gray-400 hover:text-[#1A6B3C] hover:bg-gray-50 rounded-xl transition-all active:scale-95 border border-gray-100"
                >
                  <Mic className="w-4 h-4" />
                </button>
                <button
                  type="submit"
                  disabled={!inputValue.trim() || loading}
                  className="p-2.5 bg-[#1A6B3C] text-white rounded-xl hover:bg-[#155230] disabled:bg-gray-100 disabled:text-gray-400 transition-all duration-150 active:scale-95 shadow-sm"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <motion.button
        onClick={() => {
          setIsOpen(!isOpen);
          setHasNewMessage(false);
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="w-14 h-14 bg-gradient-to-br from-[#1A6B3C] to-[#22875C] text-white rounded-2xl shadow-2xl flex items-center justify-center cursor-pointer relative group focus:outline-none border-2 border-white/80"
        title="Ask DoctorWaqt AI"
      >
        <Sparkles className="w-6 h-6 animate-pulse group-hover:rotate-12 transition-transform duration-300" />
        <span className="absolute -top-1 -right-1 w-3 h-3 bg-accent rounded-full border-2 border-white animate-ping" />
        <span className="absolute -top-1 -right-1 w-3 h-3 bg-accent rounded-full border-2 border-white" />
      </motion.button>
    </div>
  );
}
