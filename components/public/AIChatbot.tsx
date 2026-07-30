"use client";

import { useState, useEffect, useRef } from "react";
import { MessageSquare, Send, X, Sparkles, Mic, Volume2, Square, Paperclip, FileText } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  role: "user" | "assistant";
  content: string | any[];
  timestamp: string;
}

const QUICK_SUGGESTIONS = [
  "General Physician dhundo",
  "Abhi konsa doctor available hai?",
  "Dr. Faisal ka schedule",
  "Mujhe sir dard hai, konsa doctor behtar hai?"
];

const containsUrduScript = (text: string) => /[\u0600-\u06FF]/.test(text);

const extractText = (content: string | any[]): string => {
  if (typeof content === "string") return content;
  return content.find((c: any) => c.type === "text")?.text || "";
};

const extractImageUrl = (content: string | any[]): string | null => {
  if (typeof content === "string") return null;
  const item = content.find((c: any) => c.type === "image_url");
  if (!item) return null;
  return item.image_url.url; // Returns base64
};

const getFileType = (base64Url: string) => {
  if (base64Url.startsWith("data:application/pdf")) return "pdf";
  if (base64Url.startsWith("data:application/vnd.openxmlformats") || base64Url.startsWith("data:application/msword")) return "doc";
  return "image";
};

export function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{ url: string; name: string; type: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Voice states
  const [recordingTime, setRecordingTime] = useState(0);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const speechRecognitionRef = useRef<any>(null);
  const isRecordingRef = useRef(false);
  const accumulatedTranscriptRef = useRef("");
  const audioChunksRef = useRef<BlobPart[]>([]);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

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
    if ((!textToSend.trim() && !selectedFile) || loading) return;

    // Stop speaking if new message sent
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }

    let messageContent: any = textToSend;
    if (selectedFile) {
      messageContent = [];
      if (textToSend.trim()) messageContent.push({ type: "text", text: textToSend });
      // We pass the base64 url via image_url object for all files. 
      // The backend will check the mime type inside the base64 and parse accordingly.
      messageContent.push({ type: "image_url", image_url: { url: selectedFile.url } });
    }

    const userMessage: Message = {
      role: "user",
      content: messageContent,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    saveChatHistory(newMessages);
    setInputValue("");
    setSelectedFile(null);
    setLoading(true);

    try {
      // Only send last 6 messages — keeps request small & fast
      const trimmedMessages = newMessages.slice(-6).map(m => ({ role: m.role, content: m.content }));

      // 20 second timeout — prevents hanging requests
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 20000);

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: trimmedMessages }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!res.ok) throw new Error("API call failed");

      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        // Fallback for non-streaming error responses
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
        setLoading(false);
        return;
      }

      // Handle streaming response
      const reader = res.body?.getReader();
      if (!reader) throw new Error("No reader available");

      const decoder = new TextDecoder();
      let streamedContent = "";

      const assistantMessage: Message = {
        role: "assistant",
        content: "",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages([...newMessages, assistantMessage]);
      setLoading(false); // Hide spinner when streaming starts

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        streamedContent += chunk;

        setMessages(prev => {
          const updated = [...prev];
          updated[updated.length - 1].content = streamedContent;
          return updated;
        });
      }

      // Save to history when stream finishes
      const finalHistory = [...newMessages, { ...assistantMessage, content: streamedContent }];
      saveChatHistory(finalHistory);

    } catch (err: any) {
      const isTimeout = err?.name === "AbortError";
      setMessages(prev => [...prev, {
        role: "assistant",
        content: isTimeout
          ? "⏱️ Response mein zyada waqt lag raha hai. Please dobara try karein."
          : "Network error aaya. Please internet check karein aur dobara try karein.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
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
  const toggleRecording = async () => {
    setVoiceError(null);
    if (isRecording) {
      isRecordingRef.current = false;
      // Stop Web Speech Recognition if active
      if (speechRecognitionRef.current) {
        try { speechRecognitionRef.current.stop(); } catch (e) {}
        speechRecognitionRef.current = null;
      }
      // Stop MediaRecorder if active
      if (mediaRecorderRef.current) {
        try { mediaRecorderRef.current.stop(); } catch (e) {}
      }
      setIsRecording(false);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      setRecordingTime(0);
      return;
    }

    const SpeechRecognition = typeof window !== "undefined" && ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        speechRecognitionRef.current = recognition;
        isRecordingRef.current = true;
        accumulatedTranscriptRef.current = "";

        recognition.continuous = true;
        recognition.interimResults = true;
        // Universal supported locale tag (navigator.language || 'en-US') for 100% browser compatibility & Roman text output
        recognition.lang = typeof navigator !== "undefined" && navigator.language ? navigator.language : "en-US";

        recognition.onresult = (event: any) => {
          let fullText = "";
          // Loop from i = 0 to retain ALL sentences across all pauses
          for (let i = 0; i < event.results.length; i++) {
            fullText += event.results[i][0].transcript + " ";
          }
          const cleanText = fullText.replace(/\s+/g, " ").trim();
          if (cleanText) {
            accumulatedTranscriptRef.current = cleanText;
            setInputValue(cleanText);
          }
        };

        recognition.onerror = (event: any) => {
          console.error("Speech recognition error:", event.error);
          if (event.error === "language-not-supported") {
            try {
              recognition.lang = "en-US";
              recognition.start();
              return;
            } catch (e) {}
          }
          if (event.error === "not-allowed") {
            isRecordingRef.current = false;
            setIsRecording(false);
            if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
            setRecordingTime(0);
            setVoiceError("Microphone access denied or unavailable. Please check your browser permissions.");
          }
        };

        recognition.onend = () => {
          // If user hasn't clicked stop button, auto-restart to prevent auto-pause cutoff
          if (isRecordingRef.current) {
            try {
              recognition.start();
              return;
            } catch (e) {}
          }

          setIsRecording(false);
          if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
          setRecordingTime(0);
          const finalText = (accumulatedTranscriptRef.current || inputValue).trim();
          if (finalText) {
            handleSendMessage(finalText);
          } else if (!voiceError) {
            setVoiceError("Sorry, I couldn't understand that. Please try again or type your message.");
          }
        };

        recognition.start();
        setIsRecording(true);
        setRecordingTime(0);
        timerIntervalRef.current = setInterval(() => {
          setRecordingTime(prev => prev + 1);
        }, 1000);
        return;
      } catch (err) {
        console.warn("SpeechRecognition init failed, falling back to MediaRecorder", err);
      }
    }

    // Fallback: Native MediaRecorder + API
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Audio = (reader.result as string).split(',')[1];
          setLoading(true);
          try {
            const res = await fetch("/api/transcribe", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ base64Audio, mimeType: 'audio/webm' }),
            });
            const data = await res.json();
            if (data.text && data.text.trim().length > 0) {
              handleSendMessage(data.text.trim());
            } else {
              setVoiceError("Sorry, I couldn't understand that. Please try again or type your message.");
              setLoading(false);
            }
          } catch (e) {
            console.error(e);
            setVoiceError("Sorry, I couldn't understand that. Please try again or type your message.");
            setLoading(false);
          }
        };
        
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      timerIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (err) {
      console.error("Microphone access denied or error", err);
      setVoiceError("Microphone access denied or unavailable. Please check your browser permissions.");
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File size should be less than 5MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const url = reader.result as string;
        setSelectedFile({
          url,
          name: file.name,
          type: getFileType(url)
        });
      };
      reader.readAsDataURL(file);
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
            className="fixed bottom-0 right-0 w-full h-[100dvh] sm:bottom-24 sm:right-6 sm:w-[400px] sm:h-[600px] sm:max-h-[calc(100vh-120px)] bg-[#EFEAE2] sm:bg-white sm:rounded-2xl border-0 sm:border border-gray-200 shadow-2xl flex flex-col overflow-hidden z-[100]"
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
                const textContent = extractText(msg.content);
                const fileUrl = extractImageUrl(msg.content);
                const fileType = fileUrl ? getFileType(fileUrl) : null;
                const isUrdu = containsUrduScript(textContent);
                
                return (
                  <div key={index} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                    <div className={`relative max-w-[85%] rounded-2xl px-4 py-2.5 shadow-sm border ${
                      isUser ? "bg-[#DCF8C6] text-[#111B21] border-transparent rounded-tr-none" 
                             : "bg-white text-[#111B21] border-[#E2E8F0] rounded-tl-none group"
                    }`}>
                      {fileUrl && fileType === "image" && (
                        <img src={fileUrl} alt="Uploaded attachment" className="w-full max-h-48 object-cover rounded-xl mb-2 border border-black/10" />
                      )}
                      {fileUrl && fileType !== "image" && (
                        <div className="flex items-center gap-2 bg-black/10 p-2 rounded-lg mb-2">
                          <FileText className="w-6 h-6 text-emerald-100" />
                          <span className="text-xs font-medium text-emerald-50 truncate max-w-[150px]">Document attached</span>
                        </div>
                      )}
                      {textContent && (
                      <p className={`text-sm leading-relaxed whitespace-pre-wrap ${isUrdu ? "font-urdu text-base text-right leading-loose" : ""}`}>
                        {textContent.split(/(\*\*.*?\*\*)/g).map((part, i) => {
                          if (part.startsWith("**") && part.endsWith("**")) {
                            return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>;
                          }
                          return <span key={i}>{part}</span>;
                        })}
                      </p>
                      )}
                      
                      <div className={`flex items-center justify-between mt-1 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] font-medium text-gray-500">
                            {msg.timestamp}
                          </span>
                          {isUser && (
                            <svg className="w-3.5 h-3.5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </div>
                        
                        {/* Speaker Button for AI */}
                        {!isUser && textContent && (
                          <button
                            onClick={() => speakText(textContent)}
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
            <div className="bg-white border-t border-[#E2E8F0] p-3 flex flex-col gap-2">
              {voiceError && (
                <div className="bg-red-50 text-red-600 text-xs px-3 py-2 rounded-xl flex items-center justify-between border border-red-100">
                  <span>{voiceError}</span>
                  <button type="button" onClick={() => setVoiceError(null)} className="p-0.5 hover:bg-red-100 rounded-md">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              {selectedFile && (
                <div className="relative flex items-center bg-[#F8FAFC] rounded-xl border border-gray-200 shadow-sm p-2 ml-2 w-max pr-8">
                  {selectedFile.type === "image" ? (
                    <img src={selectedFile.url} alt="Preview" className="w-10 h-10 object-cover rounded-lg mr-2" />
                  ) : (
                    <FileText className="w-10 h-10 p-2 bg-emerald-100 text-emerald-600 rounded-lg mr-2" />
                  )}
                  <div className="flex flex-col">
                    <span className="text-xs font-medium text-gray-700 max-w-[150px] truncate">{selectedFile.name}</span>
                    <span className="text-[10px] text-gray-500 uppercase">{selectedFile.type}</span>
                  </div>
                  <button type="button" onClick={() => setSelectedFile(null)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600 shadow-md">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
              <form onSubmit={handleSubmit} className="flex gap-2 items-center">
                <input
                  type="file"
                  accept="image/*,.pdf,.doc,.docx,.txt"
                  ref={fileInputRef}
                  className="hidden"
                  onChange={handleFileUpload}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Upload lab report or prescription"
                  className="p-2.5 text-[#64748B] hover:text-[#0F5C34] hover:bg-[#F1F5F9] rounded-xl transition-all"
                >
                  <Paperclip className="w-5 h-5" />
                </button>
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
                    title={isRecording ? "Stop Recording" : "Voice Note bhejein (Pakistani Roman Urdu)"}
                    className={`flex items-center justify-center p-2.5 rounded-xl transition-all ${
                      isRecording 
                        ? "bg-red-50 text-red-500 border border-red-200 animate-pulse w-20" 
                        : "text-[#64748B] hover:text-[#0F5C34] hover:bg-[#F1F5F9] border border-transparent w-10"
                    }`}
                  >
                    {isRecording ? (
                      <>
                        <Square className="w-4 h-4 fill-current mr-1" />
                        <span className="text-xs font-bold font-mono">0:{recordingTime.toString().padStart(2, '0')}</span>
                      </>
                    ) : (
                      <Mic className="w-5 h-5" />
                    )}
                  </button>
                  
                  {/* Send Button */}
                  <button
                    type="submit"
                    disabled={(!inputValue.trim() && !selectedFile) || loading}
                    className="p-2.5 bg-[#0F5C34] text-white rounded-xl hover:bg-[#0A3E23] disabled:bg-[#E2E8F0] disabled:text-[#94A3B8] transition-all"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </form>
            </div>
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
