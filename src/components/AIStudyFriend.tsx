import React, { useState, useEffect, useRef } from "react";
import { Sparkles, Bot, User, Send, X, RefreshCw, Volume2, VolumeX, Copy, Check, MessageSquare, Flame, HelpCircle, BookOpen, Clock, Brain, Compass, Minimize2, Maximize2, Palette, Sun, Moon, Zap, ShieldAlert } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  suggestedFollowUps?: string[];
}

type Persona = "buddy" | "coach" | "tutor";
type ThemePreset = "cosmic" | "emerald" | "sunset" | "light";

interface AIStudyFriendProps {
  activeTab?: string;
}

export default function AIStudyFriend({ activeTab = "general" }: AIStudyFriendProps) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [persona, setPersona] = useState<Persona>("buddy");
  const [theme, setTheme] = useState<ThemePreset>(() => {
    try {
      const saved = localStorage.getItem("ielts_ai_friend_theme");
      if (saved && ["cosmic", "emerald", "sunset", "light"].includes(saved)) {
        return saved as ThemePreset;
      }
    } catch (e) {}
    return "cosmic";
  });
  const [showThemePicker, setShowThemePicker] = useState<boolean>(false);
  const [inputMessage, setInputMessage] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState<number>(1);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Save theme selection
  useEffect(() => {
    try {
      localStorage.setItem("ielts_ai_friend_theme", theme);
    } catch (e) {}
  }, [theme]);

  // Theme styling definitions
  const themeStyles = {
    cosmic: {
      bgModal: "bg-[#0b0d19]/95 backdrop-blur-2xl border-indigo-500/20 shadow-indigo-950/80",
      headerBg: "bg-gradient-to-r from-[#12162d] via-[#161a36] to-[#12162d] border-indigo-500/20",
      ambientGlow: "from-indigo-600/20 via-purple-600/10 to-blue-600/20",
      chatBg: "bg-[#080a14]",
      userBubble: "bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 text-white shadow-indigo-950/50",
      assistantBubble: "bg-[#13172e] border-indigo-500/20 text-zinc-100 shadow-lg",
      textPrimary: "text-zinc-100",
      textSecondary: "text-indigo-200/70",
      accentBadge: "bg-indigo-500/15 border-indigo-500/30 text-indigo-300",
      inputBg: "bg-[#111428] border-indigo-500/25 focus:border-indigo-400 text-white placeholder-zinc-500",
      buttonPrimary: "bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white",
      highlightText: "text-amber-300"
    },
    emerald: {
      bgModal: "bg-[#061412]/95 backdrop-blur-2xl border-emerald-500/20 shadow-emerald-950/80",
      headerBg: "bg-gradient-to-r from-[#0a211e] via-[#0d2a26] to-[#0a211e] border-emerald-500/20",
      ambientGlow: "from-emerald-600/20 via-teal-600/10 to-cyan-600/20",
      chatBg: "bg-[#040e0c]",
      userBubble: "bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white shadow-emerald-950/50",
      assistantBubble: "bg-[#0a231f] border-emerald-500/20 text-emerald-50 shadow-lg",
      textPrimary: "text-emerald-50",
      textSecondary: "text-emerald-200/70",
      accentBadge: "bg-emerald-500/15 border-emerald-500/30 text-emerald-300",
      inputBg: "bg-[#081a17] border-emerald-500/25 focus:border-emerald-400 text-white placeholder-emerald-600/70",
      buttonPrimary: "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white",
      highlightText: "text-amber-300"
    },
    sunset: {
      bgModal: "bg-[#170c14]/95 backdrop-blur-2xl border-rose-500/20 shadow-rose-950/80",
      headerBg: "bg-gradient-to-r from-[#24111d] via-[#2c1323] to-[#24111d] border-rose-500/20",
      ambientGlow: "from-rose-600/20 via-amber-600/10 to-purple-600/20",
      chatBg: "bg-[#11080f]",
      userBubble: "bg-gradient-to-r from-rose-600 via-pink-600 to-amber-600 text-white shadow-rose-950/50",
      assistantBubble: "bg-[#251220] border-rose-500/20 text-rose-50 shadow-lg",
      textPrimary: "text-rose-50",
      textSecondary: "text-rose-200/70",
      accentBadge: "bg-rose-500/15 border-rose-500/30 text-rose-300",
      inputBg: "bg-[#1e0e1a] border-rose-500/25 focus:border-rose-400 text-white placeholder-rose-600/70",
      buttonPrimary: "bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white",
      highlightText: "text-amber-300"
    },
    light: {
      bgModal: "bg-slate-50/98 backdrop-blur-2xl border-slate-300 shadow-2xl shadow-indigo-950/20",
      headerBg: "bg-gradient-to-r from-slate-100 via-indigo-50/50 to-slate-100 border-slate-200",
      ambientGlow: "from-indigo-200/30 via-purple-200/20 to-sky-200/30",
      chatBg: "bg-slate-100/70",
      userBubble: "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-900/20",
      assistantBubble: "bg-white border-slate-200 text-slate-800 shadow-sm",
      textPrimary: "text-slate-900",
      textSecondary: "text-slate-500",
      accentBadge: "bg-indigo-100 border-indigo-200 text-indigo-700",
      inputBg: "bg-white border-slate-300 focus:border-indigo-500 text-slate-900 placeholder-slate-400",
      buttonPrimary: "bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white",
      highlightText: "text-indigo-900 font-bold bg-amber-200/60 px-1 rounded-xs"
    }
  };

  const currentStyle = themeStyles[theme];

  // Initial welcome message based on persona
  const getInitialMessages = (p: Persona): Message[] => [
    {
      id: "msg-welcome-1",
      role: "assistant",
      content: p === "coach"
        ? "Greetings! I'm Coach Alex 🎯. Let's get straight to the point: What study problem or band score bottleneck are we fixing today?"
        : p === "tutor"
        ? "Hello! I'm Tutor Sarah 🎓. Whether you need help analyzing a complex sentence, breaking down grammar, or mastering exam strategy, I'm here to explain everything clearly."
        : "Hi there! I'm your AI Study Friend 🤖✨! Don't let study stress get you down. Having trouble with a tricky question, running short on time, or feeling stuck on writing? Tell me what's on your mind and we'll solve it together!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestedFollowUps: [
        "How can I manage study time effectively?",
        "I need help with IELTS Reading strategy",
        "How do I boost my Writing Task 2 score?"
      ]
    }
  ];

  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const saved = localStorage.getItem("ielts_ai_study_friend_chat");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error("Failed to parse saved chat history:", e);
    }
    return getInitialMessages("buddy");
  });

  // Save conversation to local storage
  useEffect(() => {
    try {
      localStorage.setItem("ielts_ai_study_friend_chat", JSON.stringify(messages));
    } catch (e) {
      console.error("Failed to save chat history:", e);
    }
  }, [messages]);

  // Scroll to bottom of message list on updates
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  // Mark messages read when modal opens
  useEffect(() => {
    if (isOpen) {
      setUnreadCount(0);
    }
  }, [isOpen]);

  const handleSendMessage = async (customText?: string) => {
    const textToSend = (customText || inputMessage).trim();
    if (!textToSend || isLoading) return;

    const userMsg: Message = {
      id: "msg-user-" + Date.now(),
      role: "user",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    if (!customText) setInputMessage("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/ielts/study-helper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map(m => ({ role: m.role, content: m.content })),
          contextModule: activeTab,
          persona: persona
        })
      });

      if (!response.ok) {
        throw new Error("Failed to get response from AI Study Friend");
      }

      const data = await response.json();
      const assistantMsg: Message = {
        id: "msg-ai-" + Date.now(),
        role: "assistant",
        content: data.reply || "I'm right here to support your study goals! Let me know if you need another hint.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedFollowUps: data.suggestedFollowUps || []
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (error) {
      console.error("Error communicating with AI Study Friend:", error);
      const errorMsg: Message = {
        id: "msg-ai-err-" + Date.now(),
        role: "assistant",
        content: "I ran into a temporary hiccup, but don't worry! Here is a proven study tip: Break complex problems into smaller parts and tackle them one step at a time. What topic should we try next?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedFollowUps: [
          "Explain IELTS Reading True/False/Not Given",
          "How to write a Band 8 Writing introduction",
          "Tips for Speaking Part 2"
        ]
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    if (window.confirm("Start a fresh conversation with your AI Study Friend?")) {
      const initial = getInitialMessages(persona);
      setMessages(initial);
      localStorage.removeItem("ielts_ai_study_friend_chat");
    }
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSpeakText = (text: string) => {
    if ("speechSynthesis" in window) {
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
        return;
      }
      const cleanText = text.replace(/[*_#`~]/g, "");
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handlePersonaChange = (newPersona: Persona) => {
    setPersona(newPersona);
    const initial = getInitialMessages(newPersona);
    setMessages(initial);
  };

  // Quick prompt buttons across expanded knowledge domains
  const quickPrompts = [
    { label: "📖 True / False / Not Given", text: "Explain how to accurately solve True / False / Not Given questions in IELTS Reading" },
    { label: "✍️ Band 8+ Writing Template", text: "What is the best 4-paragraph Band 8 essay structure for IELTS Writing Task 2?" },
    { label: "🎧 Listening Strategies", text: "How can I avoid getting tricked by distractors in IELTS Listening Part 3 & 4?" },
    { label: "🗣️ Speaking Part 2 Formula", text: "What is the Past-Present-Future storytelling framework for Speaking Part 2 cue cards?" },
    { label: "📚 Academic Vocabulary", text: "Give me 10 high-scoring academic collocations and synonyms for IELTS Writing" },
    { label: "⏱️ Reading Speed Strategy", text: "How can I stop running out of time during IELTS Reading Passage 3?" },
    { label: "🧠 Memory & Focus Science", text: "How do I use Active Recall and the Pomodoro method for maximum exam retention?" },
    { label: "📅 30-Day Preparation Plan", text: "Can you create a realistic daily 30-day IELTS preparation schedule for me?" }
  ];

  return (
    <>
      {/* Floating Launcher Button */}
      {!isOpen && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 group">
          <button
            onClick={() => setIsOpen(true)}
            className="relative flex items-center gap-3 bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-700 hover:from-indigo-500 hover:to-violet-500 text-white px-4 py-3.5 rounded-full shadow-2xl shadow-indigo-950/70 border border-indigo-400/40 transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer backdrop-blur-md"
            id="ai-study-friend-btn"
            aria-label="Open AI Study Helper Friend"
          >
            <div className="relative flex items-center justify-center">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-400 to-violet-400 p-0.5 shadow-inner">
                <div className="w-full h-full rounded-full bg-indigo-950 flex items-center justify-center">
                  <Bot className="h-5 w-5 text-indigo-300" />
                </div>
              </div>
              <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-indigo-950"></span>
              </span>
            </div>

            <div className="text-left hidden sm:block">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black tracking-tight leading-none text-white">AI Study Friend</span>
                <Sparkles className="h-3 w-3 text-amber-300 animate-pulse" />
              </div>
              <span className="text-[10px] text-indigo-200/90 font-semibold leading-none block mt-1">Need study advice?</span>
            </div>

            {unreadCount > 0 && (
              <span className="bg-amber-400 text-zinc-950 text-[10px] font-black h-5 min-w-5 px-1.5 rounded-full flex items-center justify-center shadow-md animate-bounce">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      )}

      {/* Main Study Helper Chat Window Modal / Drawer */}
      {isOpen && (
        <div
          className={`fixed z-50 transition-all duration-300 rounded-3xl border ${currentStyle.bgModal} flex flex-col overflow-hidden ${
            isExpanded
              ? "inset-2 md:inset-6"
              : "bottom-4 right-4 sm:right-6 w-[92vw] sm:w-[450px] h-[640px] max-h-[88vh]"
          }`}
          id="ai-study-friend-modal"
        >
          {/* Ambient background blur glow effect */}
          <div className={`absolute top-0 right-0 w-72 h-72 rounded-full bg-gradient-to-br ${currentStyle.ambientGlow} blur-3xl pointer-events-none -z-10`} />
          <div className={`absolute bottom-0 left-0 w-72 h-72 rounded-full bg-gradient-to-tr ${currentStyle.ambientGlow} blur-3xl pointer-events-none -z-10`} />

          {/* Header */}
          <div className={`p-4 border-b ${currentStyle.headerBg} flex items-center justify-between shrink-0 select-none relative z-10`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white font-bold text-lg shadow-md shadow-indigo-950/40 border border-white/20">
                {persona === "coach" ? "🎯" : persona === "tutor" ? "🎓" : <Bot className="h-6 w-6 text-indigo-100" />}
              </div>
              <div className="text-left">
                <div className="flex items-center gap-2">
                  <h3 className={`font-display font-black text-sm tracking-tight ${currentStyle.textPrimary}`}>
                    {persona === "coach" ? "Coach Alex" : persona === "tutor" ? "Tutor Sarah" : "AI Study Buddy"}
                  </h3>
                  <span className="text-[9px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Active
                  </span>
                </div>
                <p className={`text-[11px] ${currentStyle.textSecondary} flex items-center gap-1 font-medium`}>
                  <Sparkles className="h-3 w-3 text-amber-400 shrink-0" />
                  📚 Smart Academic Assistant
                </p>
              </div>
            </div>

            {/* Top controls */}
            <div className="flex items-center gap-1">
              {/* Theme Selector Toggle */}
              <div className="relative">
                <button
                  onClick={() => setShowThemePicker(!showThemePicker)}
                  className={`p-2 rounded-xl transition cursor-pointer ${theme === "light" ? "text-slate-600 hover:bg-slate-200" : "text-zinc-400 hover:text-white hover:bg-white/10"}`}
                  title="Change Theme & Appearance"
                >
                  <Palette className="h-4 w-4" />
                </button>

                {showThemePicker && (
                  <div className={`absolute right-0 top-10 w-44 p-2 rounded-2xl border shadow-xl z-50 space-y-1 ${theme === "light" ? "bg-white border-slate-200 text-slate-800" : "bg-[#14182d] border-indigo-500/30 text-white"}`}>
                    <div className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 text-zinc-400">Select Theme</div>
                    <button
                      onClick={() => { setTheme("cosmic"); setShowThemePicker(false); }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-between cursor-pointer ${theme === "cosmic" ? "bg-indigo-600 text-white" : "hover:bg-white/10"}`}
                    >
                      <span>🌌 Cosmic Indigo</span>
                      {theme === "cosmic" && <Check className="h-3 w-3" />}
                    </button>
                    <button
                      onClick={() => { setTheme("emerald"); setShowThemePicker(false); }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-between cursor-pointer ${theme === "emerald" ? "bg-emerald-600 text-white" : "hover:bg-white/10"}`}
                    >
                      <span>🌿 Emerald Zen</span>
                      {theme === "emerald" && <Check className="h-3 w-3" />}
                    </button>
                    <button
                      onClick={() => { setTheme("sunset"); setShowThemePicker(false); }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-between cursor-pointer ${theme === "sunset" ? "bg-rose-600 text-white" : "hover:bg-white/10"}`}
                    >
                      <span>🌅 Sunset Velvet</span>
                      {theme === "sunset" && <Check className="h-3 w-3" />}
                    </button>
                    <button
                      onClick={() => { setTheme("light"); setShowThemePicker(false); }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-between cursor-pointer ${theme === "light" ? "bg-indigo-600 text-white" : "hover:bg-slate-100 text-slate-800"}`}
                    >
                      <span>☀️ Clean Daybreak</span>
                      {theme === "light" && <Check className="h-3 w-3" />}
                    </button>
                  </div>
                )}
              </div>

              <button
                onClick={handleClearChat}
                className={`p-2 rounded-xl transition cursor-pointer ${theme === "light" ? "text-slate-600 hover:bg-slate-200" : "text-zinc-400 hover:text-white hover:bg-white/10"}`}
                title="Clear Chat History"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className={`hidden sm:block p-2 rounded-xl transition cursor-pointer ${theme === "light" ? "text-slate-600 hover:bg-slate-200" : "text-zinc-400 hover:text-white hover:bg-white/10"}`}
                title={isExpanded ? "Collapse Window" : "Expand Window"}
              >
                {isExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className={`p-2 rounded-xl transition cursor-pointer ${theme === "light" ? "text-slate-600 hover:text-rose-600 hover:bg-rose-100" : "text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10"}`}
                title="Close AI Study Friend"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Persona Switcher & Current Module Context Bar */}
          <div className={`px-4 py-2.5 border-b flex items-center justify-between gap-2 text-xs shrink-0 select-none ${theme === "light" ? "bg-slate-100/80 border-slate-200" : "bg-black/30 border-white/10"}`}>
            {/* Persona Pills */}
            <div className={`flex items-center gap-1 p-1 rounded-xl border ${theme === "light" ? "bg-white border-slate-200" : "bg-white/5 border-white/10"}`}>
              <button
                onClick={() => handlePersonaChange("buddy")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer flex items-center gap-1 ${
                  persona === "buddy"
                    ? currentStyle.buttonPrimary + " shadow-xs"
                    : theme === "light" ? "text-slate-600 hover:text-slate-900" : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <Bot className="h-3.5 w-3.5" /> Buddy
              </button>
              <button
                onClick={() => handlePersonaChange("coach")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  persona === "coach"
                    ? currentStyle.buttonPrimary + " shadow-xs"
                    : theme === "light" ? "text-slate-600 hover:text-slate-900" : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                🎯 Coach
              </button>
              <button
                onClick={() => handlePersonaChange("tutor")}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  persona === "tutor"
                    ? currentStyle.buttonPrimary + " shadow-xs"
                    : theme === "light" ? "text-slate-600 hover:text-slate-900" : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                🎓 Tutor
              </button>
            </div>

            {/* Current Active Module Indicator */}
            <span className={`text-[10px] px-2.5 py-1 rounded-lg font-bold uppercase tracking-wider truncate max-w-[140px] border ${currentStyle.accentBadge}`}>
              Module: {activeTab.toUpperCase()}
            </span>
          </div>

          {/* Messages Scroll Area */}
          <div className={`flex-1 p-4 overflow-y-auto space-y-4 scrollbar-thin text-left ${currentStyle.chatBg}`}>
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-8 h-8 rounded-2xl flex items-center justify-center shrink-0 text-xs font-bold shadow-xs ${
                      isUser
                        ? "bg-gradient-to-tr from-indigo-500 to-sky-400 text-white"
                        : "bg-indigo-600/20 border border-indigo-500/30 text-indigo-400"
                    }`}
                  >
                    {isUser ? <User className="h-4 w-4" /> : persona === "coach" ? "🎯" : persona === "tutor" ? "🎓" : <Bot className="h-4 w-4 text-indigo-300" />}
                  </div>

                  {/* Message Bubble Container */}
                  <div className={`space-y-2 max-w-[85%] ${isUser ? "items-end" : "items-start"}`}>
                    <div
                      className={`p-4 rounded-2xl text-xs leading-relaxed transition-all ${
                        isUser
                          ? `${currentStyle.userBubble} rounded-tr-xs`
                          : `${currentStyle.assistantBubble} rounded-tl-xs`
                      }`}
                    >
                      {/* Formatted Message Content */}
                      <div className="whitespace-pre-wrap break-words space-y-2 font-normal">
                        {msg.content.split("\n\n").map((paragraph, pIdx) => (
                          <p key={pIdx}>
                            {paragraph.split("**").map((part, bIdx) =>
                              bIdx % 2 === 1 ? (
                                <strong key={bIdx} className={currentStyle.highlightText}>
                                  {part}
                                </strong>
                              ) : (
                                part
                              )
                            )}
                          </p>
                        ))}
                      </div>

                      {/* Footer Actions for AI messages */}
                      {!isUser && (
                        <div className={`mt-3 pt-2.5 border-t ${theme === "light" ? "border-slate-200 text-slate-400" : "border-white/10 text-zinc-500"} flex items-center justify-between text-[10px]`}>
                          <span className="font-mono">{msg.timestamp}</span>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleSpeakText(msg.content)}
                              className="hover:text-indigo-500 transition cursor-pointer flex items-center gap-1 font-semibold"
                              title="Listen to response"
                            >
                              {isSpeaking ? (
                                <>
                                  <VolumeX className="h-3 w-3 text-rose-400" /> Stop
                                </>
                              ) : (
                                <>
                                  <Volume2 className="h-3 w-3 text-indigo-400" /> Listen
                                </>
                              )}
                            </button>
                            <button
                              onClick={() => handleCopyText(msg.content, msg.id)}
                              className="hover:text-indigo-500 transition cursor-pointer flex items-center gap-1 font-semibold"
                              title="Copy response"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="h-3 w-3 text-emerald-400" /> Copied
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" /> Copy
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Suggested Follow-up Chips */}
                    {!isUser && msg.suggestedFollowUps && msg.suggestedFollowUps.length > 0 && (
                      <div className="pt-1 flex flex-wrap gap-1.5">
                        {msg.suggestedFollowUps.map((chip, cIdx) => (
                          <button
                            key={cIdx}
                            onClick={() => handleSendMessage(chip)}
                            className={`text-[10px] px-2.5 py-1 rounded-full font-semibold transition duration-150 cursor-pointer text-left active:scale-95 border ${
                              theme === "light"
                                ? "bg-indigo-50 hover:bg-indigo-100 border-indigo-200 text-indigo-700"
                                : "bg-white/5 hover:bg-white/10 border-white/10 text-indigo-300"
                            }`}
                          >
                            💡 {chip}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 text-xs font-bold animate-pulse">
                  <Bot className="h-4 w-4 text-indigo-300" />
                </div>
                <div className={`p-3.5 rounded-2xl text-xs flex items-center gap-2 rounded-tl-xs border ${currentStyle.assistantBubble}`}>
                  <Sparkles className="h-4 w-4 text-indigo-400 animate-spin" />
                  <span>Crafting personalized study guidance...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Bar */}
          <div className={`px-3 py-2 border-t flex items-center gap-2 overflow-x-auto scrollbar-none shrink-0 text-left select-none ${theme === "light" ? "bg-slate-100 border-slate-200" : "bg-black/40 border-white/10"}`}>
            <span className="text-[10px] font-bold text-zinc-400 uppercase shrink-0">Topics:</span>
            {quickPrompts.map((item, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(item.text)}
                disabled={isLoading}
                className={`text-[10px] px-2.5 py-1 rounded-xl font-bold whitespace-nowrap transition cursor-pointer shrink-0 disabled:opacity-50 border ${
                  theme === "light"
                    ? "bg-white hover:bg-indigo-50 border-slate-200 text-slate-700 hover:text-indigo-600"
                    : "bg-white/5 hover:bg-white/10 border-white/10 text-zinc-300 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Input Footer */}
          <div className={`p-3 border-t shrink-0 ${currentStyle.headerBg}`}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Got a study question? Type here..."
                disabled={isLoading}
                className={`flex-1 border rounded-2xl px-4 py-3 text-xs focus:outline-hidden transition shadow-inner ${currentStyle.inputBg}`}
                id="ai-study-friend-input"
              />
              <button
                type="submit"
                disabled={!inputMessage.trim() || isLoading}
                className={`p-3 rounded-2xl transition cursor-pointer shadow-md flex items-center justify-center shrink-0 active:scale-95 disabled:opacity-50 ${currentStyle.buttonPrimary}`}
                id="ai-study-friend-send-btn"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

