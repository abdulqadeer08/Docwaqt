"use client";

import { useState, useEffect, useRef } from "react";
import { MessageSquare, Send, X, Sparkles, Mic, Volume2, Square } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

const QUICK_SUGGESTIONS = [
  "General Physician dhundo",
  "Abhi konsa doctor available hai?",
  "Dr. Faisal ka schedule",
  "Mujhe sir dard hai, konsa doctor behtar hai?"
];

const containsUrduScript = (text: string) => /[\u0600-\u06FF]/.test(text);

export function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  
  // Voice states
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const recognitionRef = useRef<any>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = false;
        
        // Defaulting to ur-PK so it catches Urdu and Roman Urdu better
        recognitionRef.current.lang = "ur-PK";

        recognitionRef.current.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInputValue((prev) => prev ? `${prev} ${transcript}` : transcript);
          setIsRecording(false);
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error("Speech recognition error", event.error);
          setIsRecording(false);
        };

        recognitionRef.current.onend = () => {
          setIsRecording(false);
        };
      }
    }
  }, []);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("dw_chat_history");
      if (saved) {
        setMessages(JSON.parse(saved));
      } else {
        setMessages([{
          role: "assistant",
          content: "Assalam o Alaikum! Main DoctorWaqt AI Assistant hun.\n\nAap apna masla (symptoms) bata kar sahi doctor dhoond sakte hain, ya 'abhi kaunsa doctor available hai' pooch sakte hain.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const saveChatHistory = (updatedMessages: Message[]) => {
    try {
      sessionStorage.setItem("dw_chat_history", JSON.stringify(updatedMessages));
    } catch (e) {
      console.error(e);
    }
  };

  const scrollToBottom = (behavior: "smooth" | "auto" = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => { if (isOpen) scrollToBottom("auto"); }, [isOpen]);
  useEffect(() => { scrollToBottom("smooth"); }, [messages, loading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    // Stop speaking if new message sent
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }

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
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages.map(m => ({ role: m.role, content: m.content })) }),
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
      
      // Auto-read aloud (Optional - disabled by default to not annoy users, they can click volume manually)
    } catch (err) {
      setMessages(prev => [...prev, {
        role: "assistant",
        content: "Network error. Please try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(inputValue);
  };

  const clearChat = () => {
    if (confirm("Chat history delete karni hai?")) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      const welcome: Message = {
        role: "assistant",
        content: "Assalam o Alaikum! Main DoctorWaqt AI Assistant hun.\n\nAap apna masla bata kar sahi doctor dhoond sakte hain.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages([welcome]);
      sessionStorage.removeItem("dw_chat_history");
    }
  };

  // Voice Recording Toggle
  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert("Aapka browser voice recording support nahi karta. Please Chrome ya Edge use karein.");
      return;
    }
    
    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (e) {
        console.error("Could not start recording:", e);
      }
    }
  };

  // Read Aloud Function (TTS)
  const speakText = (text: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    // If currently speaking, stop
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const cleanText = text
      .replace(/👨‍⚕️|🏥|📅|📞|🟢/g, "") // Remove emojis
      .replace(/\*/g, ""); // Remove bold stars

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = containsUrduScript(text) ? "ur-PK" : "hi-IN"; // hi-IN speaks Roman Urdu much better than English voices!
    utterance.rate = 0.95; // slightly slower for better clarity

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-6 w-[400px] h-[580px] bg-white rounded-2xl border border-gray-200 shadow-2xl flex flex-col overflow-hidden max-w-[calc(100vw-32px)] max-h-[calc(100vh-120px)]"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#0F5C34] to-[#1A7A48] p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center relative">
                  <Sparkles className="w-5 h-5 text-amber-400" />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-[#0F5C34]" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">DoctorWaqt AI</h3>
                  <p className="text-xs text-emerald-100/80">Voice Supported</p>
                </div>
              </div>
              <div className="flex gap-1">
                <button onClick={clearChat} className="text-xs font-medium text-white/70 hover:text-white px-2 py-1 rounded hover:bg-white/10 transition-colors">
                  Clear
                </button>
                <button onClick={() => setIsOpen(false)} className="text-white/70 hover:text-white p-1 rounded hover:bg-white/10 transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Messages Box */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-[#F8FAFC]">
              {messages.map((msg, index) => {
                const isUser = msg.role === "user";
                const isUrdu = containsUrduScript(msg.content);
                
                return (
                  <div key={index} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                    <div className={`relative max-w-[85%] rounded-2xl px-4 py-3 shadow-sm border ${
                      isUser ? "bg-[#0F5C34] text-white border-transparent rounded-tr-none" 
                             : "bg-white text-[#0F172A] border-[#E2E8F0] rounded-tl-none group"
                    }`}>
                      <p className={`text-sm leading-relaxed whitespace-pre-wrap ${isUrdu ? "font-urdu text-base text-right leading-loose" : ""}`}>
                        {msg.content.split(/(\*\*.*?\*\*)/g).map((part, i) => {
                          if (part.startsWith("**") && part.endsWith("**")) {
                            return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>;
                          }
                          return <span key={i}>{part}</span>;
                        })}
                      </p>
                      
                      <div className={`flex items-center justify-between mt-2 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
                        <span className={`text-[10px] font-medium ${isUser ? "text-emerald-100/60" : "text-[#94A3B8]"}`}>
                          {msg.timestamp}
                        </span>
                        
                        {/* Speaker Button for AI */}
                        {!isUser && (
                          <button
                            onClick={() => speakText(msg.content)}
                            title="Parh kar sunao"
                            className="text-[#94A3B8] hover:text-[#0F5C34] p-1 rounded-full hover:bg-emerald-50 transition-colors opacity-0 group-hover:opacity-100"
                          >
                            {isSpeaking ? <Square className="w-3.5 h-3.5 fill-current" /> : <Volume2 className="w-4 h-4" />}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-[#E2E8F0] shadow-sm rounded-2xl rounded-tl-none px-4 py-3">
                    <div className="flex gap-1.5 items-center h-4">
                      <span className="w-1.5 h-1.5 bg-[#94A3B8] rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="w-1.5 h-1.5 bg-[#94A3B8] rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-1.5 h-1.5 bg-[#94A3B8] rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestions */}
            {messages.length < 3 && !loading && (
              <div className="px-4 py-2 bg-white border-t border-[#E2E8F0] flex gap-2 overflow-x-auto no-scrollbar">
                {QUICK_SUGGESTIONS.map(s => (
                  <button key={s} onClick={() => handleSendMessage(s)} className="flex-shrink-0 text-[11px] font-medium text-[#64748B] bg-[#F1F5F9] hover:bg-[#0F5C34]/10 hover:text-[#0F5C34] px-3 py-1.5 rounded-full transition-colors border border-transparent hover:border-[#0F5C34]/20">
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Input form */}
            <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-[#E2E8F0] flex gap-2 items-center">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Message ya symptoms likhein..."
                className="flex-1 px-4 py-2.5 bg-[#F1F5F9] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0F5C34]/20"
                disabled={loading}
              />
              <div className="flex items-center gap-1.5">
                {/* Voice Input Button */}
                <button
                  type="button"
                  onClick={toggleRecording}
                  title="Bol kar likhein"
                  className={`p-2.5 rounded-xl transition-all ${
                    isRecording 
                      ? "bg-red-50 text-red-500 border border-red-200 animate-pulse" 
                      : "text-[#64748B] hover:text-[#0F5C34] hover:bg-[#F1F5F9] border border-transparent"
                  }`}
                >
                  <Mic className="w-5 h-5" />
                </button>
                
                {/* Send Button */}
                <button
                  type="submit"
                  disabled={!inputValue.trim() || loading}
                  className="p-2.5 bg-[#0F5C34] text-white rounded-xl hover:bg-[#0A3E23] disabled:bg-[#E2E8F0] disabled:text-[#94A3B8] transition-all"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="w-14 h-14 bg-gradient-to-br from-[#0F5C34] to-[#0D9488] text-white rounded-2xl shadow-xl flex items-center justify-center relative border-2 border-white"
      >
        <Sparkles className="w-6 h-6" />
        <span className="absolute -top-1 -right-1 w-3 h-3 bg-amber-400 rounded-full border-2 border-white animate-pulse" />
      </motion.button>
    </div>
  );
}
