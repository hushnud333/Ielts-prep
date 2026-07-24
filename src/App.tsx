import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { GraduationCap, BookOpen, Headphones, PenTool, Mic, Menu, X, Sparkles, Trophy, Calendar, CheckCircle, ShieldCheck, Brain, TrendingUp, LogOut, Key, Cloud, User, Users, Maximize, Minimize } from "lucide-react";
import ReadingModule from "./components/ReadingModule";
import WritingModule from "./components/WritingModule";
import SpeakingModule from "./components/SpeakingModule";
import ListeningModule from "./components/ListeningModule";
import VocabularyBank from "./components/VocabularyBank";
import PerformanceDashboard from "./components/PerformanceDashboard";
import CommunityHub from "./components/CommunityHub";
import GlobalTimer from "./components/GlobalTimer";
import AIStudyFriend from "./components/AIStudyFriend";
import AuthModal from "./components/AuthModal";
import { onAuthStateChanged, signOut, User as FirebaseUser } from "firebase/auth";
import { auth } from "./lib/firebase";

type TabId = "reading" | "listening" | "writing" | "speaking" | "vocabulary" | "performance" | "community";

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>("reading");
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState<boolean>(true);
  const [currentUser, setCurrentUser] = useState<any>(() => {
    if (auth.currentUser) return auth.currentUser;
    try {
      const stored = localStorage.getItem("ielts_local_user");
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return null;
  });
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const handleSignOut = async () => {
    localStorage.removeItem("ielts_local_user");
    setCurrentUser(null);
    try {
      await signOut(auth);
    } catch (e) {
      console.warn("Sign out error:", e);
    }
    window.dispatchEvent(new Event("local_auth_changed"));
  };

  // Swipe gesture detection to close mobile sidebar
  const touchStartX = useRef<number>(0);
  const touchCurrentX = useRef<number>(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
    touchCurrentX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchCurrentX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    const diffX = touchStartX.current - touchCurrentX.current;
    const minSwipeDistance = 50; // pixels to count as a swipe
    if (diffX > minSwipeDistance) {
      setMobileMenuOpen(false);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser(user);
      } else {
        try {
          const stored = localStorage.getItem("ielts_local_user");
          if (stored) {
            setCurrentUser(JSON.parse(stored));
            return;
          }
        } catch (e) {}
        setCurrentUser(null);
      }
    });

    const handleLocalAuthChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail) {
        setCurrentUser(customEvent.detail);
        return;
      }
      if (auth.currentUser) {
        setCurrentUser(auth.currentUser);
        return;
      }
      try {
        const stored = localStorage.getItem("ielts_local_user");
        if (stored) {
          setCurrentUser(JSON.parse(stored));
          return;
        }
      } catch (err) {}
      setCurrentUser(null);
    };

    window.addEventListener("local_auth_changed", handleLocalAuthChange);
    return () => {
      unsubscribe();
      window.removeEventListener("local_auth_changed", handleLocalAuthChange);
    };
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
      } else {
        setIsFullscreen(true);
      }
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
      setDesktopSidebarOpen(false);
    } else {
      document.exitFullscreen();
      setDesktopSidebarOpen(true);
    }
  };

  // Quick study tips data
  const ieltsTips = [
    { title: "Reading Strategy", desc: "Always skim the passage first to grasp the central flow before reading questions." },
    { title: "Writing Rule", desc: "Leave 5 minutes to proofread your grammar. Writing 250 words is essential for Task 2." },
    { title: "Speaking Flow", desc: "Speak at a natural pace. Avoid long pauses; use filler phrases like 'that's an interesting question'." },
    { title: "Listening Trap", desc: "Look out for synonyms. The speaker might use a different word than the one in the prompt." },
    { title: "Lexical Resource", desc: "Using spaced repetition helps move academic vocabulary from short-term to active, long-term memory." },
    { title: "Performance Insight", desc: "Reviewing your progress chart helps identify weakest sub-skills so you can allocate study hours effectively." }
  ];

  return (
    <div className="h-screen bg-[#090a0f] flex flex-col md:flex-row font-sans text-zinc-300 overflow-hidden" id="app-root">
      {/* Mobile Navigation Bar */}
      <header className="md:hidden bg-[#0f111a] text-white px-4 py-3 border-b border-zinc-800 shrink-0 select-none" id="mobile-header">
        <div className="grid grid-cols-3 items-center w-full">
          {/* Left Brand Identifier */}
          <div className="flex items-center justify-start">
            <div className="h-8 w-8 rounded-lg bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-extrabold text-sm shadow-sm select-none">
              I
            </div>
          </div>
          
          {/* Center Brand Title */}
          <div className="flex items-center justify-center gap-1.5">
            <GraduationCap className="h-5 w-5 text-indigo-400 shrink-0" />
            <span className="font-display font-black tracking-tight text-sm text-white whitespace-nowrap">IELTS Prep</span>
          </div>

          {/* Right Action Menu Trigger */}
          <div className="flex items-center justify-end">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-zinc-300 hover:text-white hover:bg-zinc-800/80 active:scale-95 duration-150 focus:outline-hidden border border-zinc-850 rounded-lg bg-zinc-900/40 cursor-pointer flex items-center justify-center"
              id="mobile-menu-toggle"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="h-4 w-4 text-rose-400" /> : <Menu className="h-4 w-4 text-indigo-400" />}
            </button>
          </div>
        </div>
      </header>

      {/* Sidebar navigation */}
      <aside
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={`fixed md:sticky top-0 left-0 bottom-0 z-40 bg-[#0f111a] text-zinc-300 flex flex-col border-r border-zinc-800 transition-all duration-300 h-screen min-w-0 ${
          mobileMenuOpen
            ? "flex transform-none w-72"
            : desktopSidebarOpen
            ? "hidden md:flex w-72 md:translate-x-0"
            : "hidden md:flex w-0 md:w-0 md:border-r-0 opacity-0 overflow-hidden -translate-x-full md:-translate-x-full pointer-events-none"
        }`}
        id="sidebar"
        data-sidebar-open={desktopSidebarOpen ? "true" : "false"}
      >
        {/* Brand Header */}
        <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-extrabold shadow-sm">
              I
            </div>
            <div className="text-left">
              <h1 className="font-display font-extrabold tracking-tight text-base text-white leading-none">
                IELTS Prep
              </h1>
              <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">AI Studio powered</span>
            </div>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden w-10 h-10 flex items-center justify-center text-zinc-400 hover:text-white border border-zinc-800 rounded-xl bg-zinc-900/50 hover:bg-zinc-800 cursor-pointer active:scale-95 duration-150"
            aria-label="Close Sidebar Menu"
          >
            <X className="h-5 w-5 text-rose-400" />
          </button>
        </div>

        {/* Navigation tabs */}
        <nav className="p-4 flex-1 space-y-1 overflow-y-auto scrollbar-thin text-left">
          <div className="px-3 mb-2">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Study Sections</span>
          </div>

          {[
            { id: "reading", label: "Reading Practice", icon: BookOpen, color: "text-indigo-400", badge: "AI Gen" },
            { id: "listening", label: "Listening Practice", icon: Headphones, color: "text-sky-400", badge: "Multi" },
            { id: "writing", label: "Writing Essay Coach", icon: PenTool, color: "text-emerald-400", badge: "Review" },
            { id: "speaking", label: "Speaking Part 2 Cue", icon: Mic, color: "text-rose-400", badge: "Speech" },
            { id: "vocabulary", label: "Vocabulary Bank", icon: Brain, color: "text-amber-400", badge: "Study" },
            { id: "performance", label: "Performance Hub", icon: TrendingUp, color: "text-violet-400", badge: "Stats" },
            { id: "community", label: "Community Forum", icon: Users, color: "text-pink-400", badge: "Group" }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as TabId);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition duration-150 group cursor-pointer border ${
                  isActive
                    ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-950/20"
                    : "border-zinc-900/40 hover:border-zinc-800/80 hover:bg-zinc-900/60 text-zinc-400 hover:text-zinc-100"
                }`}
                id={`nav-${tab.id}`}
                data-active={isActive ? "true" : "false"}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`h-4 w-4 shrink-0 transition ${isActive ? "text-white" : tab.color}`} />
                  <span>{tab.label}</span>
                </div>
                <span className={`text-[9px] px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider ${
                  isActive ? "bg-white/20 text-white" : "bg-zinc-900/80 text-zinc-500 group-hover:text-zinc-400"
                }`}>
                  {tab.badge}
                </span>
              </button>
            );
          })}

          {/* Quick study tips visual component */}
          <div className="pt-6 border-t border-zinc-800 mt-6 space-y-4">
            <div className="px-3 flex items-center justify-between">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Today's Study Tip</span>
              <Sparkles className="h-3.5 w-3.5 text-indigo-400 animate-pulse" />
            </div>

            <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-4 space-y-1.5">
              <h4 className="text-xs font-bold text-indigo-400">
                {ieltsTips[
                  activeTab === "reading" ? 0 : 
                  activeTab === "writing" ? 1 : 
                  activeTab === "speaking" ? 2 : 
                  activeTab === "listening" ? 3 : 
                  activeTab === "vocabulary" ? 4 : 5
                ].title}
              </h4>
              <p className="text-[11px] leading-relaxed text-zinc-400">
                {ieltsTips[
                  activeTab === "reading" ? 0 : 
                  activeTab === "writing" ? 1 : 
                  activeTab === "speaking" ? 2 : 
                  activeTab === "listening" ? 3 : 
                  activeTab === "vocabulary" ? 4 : 5
                ].desc}
              </p>
            </div>
          </div>
        </nav>

        {/* User Status / Info footer */}
        <div className="p-4 border-t border-zinc-800 bg-[#090a0f] text-xs flex flex-col gap-2 shrink-0">
          <div className="flex items-center gap-2 text-zinc-400">
            <Trophy className="h-4 w-4 text-amber-500 shrink-0" />
            <span className="font-semibold">Target IELTS Score: 8.5+</span>
          </div>
          <div className="flex items-center gap-2 text-zinc-500">
            <ShieldCheck className="h-4 w-4 text-indigo-500 shrink-0" />
            <span>AI Examiner Online</span>
          </div>

          {currentUser ? (
            <div className="mt-2 bg-zinc-950/80 border border-zinc-900 rounded-2xl p-3 space-y-2 text-left" id="user-profile-widget">
              <div className="flex items-center justify-between">
                <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider">Cloud Profile</span>
                <span className="text-[9px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded-md font-bold flex items-center gap-1 uppercase tracking-wide">
                  <Cloud className="h-2.5 w-2.5" /> Synced
                </span>
              </div>
              <div className="space-y-0.5">
                <p className="text-white font-bold truncate text-xs">
                  {currentUser.displayName || "IELTS Learner"}
                </p>
                <p className="text-zinc-500 truncate text-[10px]">
                  {currentUser.email}
                </p>
              </div>
              <button
                onClick={handleSignOut}
                className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800/80 hover:border-zinc-750 text-rose-400 hover:text-rose-300 rounded-xl text-[11px] font-bold transition cursor-pointer mt-1"
                id="user-logout-btn"
              >
                <LogOut className="h-3 w-3" />
                Sign Out
              </button>
            </div>
          ) : (
            <button
              onClick={() => setAuthModalOpen(true)}
              className="w-full mt-2 flex items-center justify-center gap-2 px-3 py-2.5 bg-indigo-600 hover:bg-indigo-500 border border-indigo-500 text-white rounded-xl text-xs font-bold transition cursor-pointer shadow-lg shadow-indigo-950/30"
              id="sidebar-signin-btn"
            >
              <Key className="h-3.5 w-3.5" />
              Sign In & Sync Cloud
            </button>
          )}
        </div>
      </aside>

      {/* Mobile background overlay */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          className="fixed inset-0 bg-[#090a0f]/80 backdrop-blur-xs z-30 md:hidden"
        />
      )}

      {/* Main Content Pane */}
      <main className="flex-1 flex flex-col md:h-screen overflow-hidden min-h-0 min-w-0" id="main-content">
        {/* Top Header bar */}
        <header className="hidden md:flex items-center justify-between px-8 py-5 bg-[#0f111a] border-b border-zinc-800 shrink-0">
          <div className="flex items-center gap-4 text-left">
            <button
              onClick={() => setDesktopSidebarOpen(!desktopSidebarOpen)}
              className="p-2 text-zinc-400 hover:text-white transition focus:outline-hidden border border-zinc-800 rounded-xl bg-zinc-900/40 hover:bg-zinc-850 cursor-pointer flex items-center justify-center"
              title={desktopSidebarOpen ? "Collapse Sidebar" : "Expand Sidebar"}
              id="desktop-sidebar-toggle"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
            <div>
              <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-full uppercase tracking-wider">
                IELTS Mock Exam Centre
              </span>
              <p className="text-xs text-zinc-400 mt-1.5 font-medium flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-zinc-500" />
                Practice Sessions and AI Diagnostics Saved Automatically
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleFullscreen}
              className="flex items-center gap-2 bg-zinc-900/40 hover:bg-zinc-800 border border-zinc-800 px-3.5 py-2 rounded-xl text-xs text-zinc-300 font-bold transition cursor-pointer"
              title="Toggle Fullscreen"
            >
              {isFullscreen ? <Minimize className="h-4 w-4 text-zinc-400" /> : <Maximize className="h-4 w-4 text-zinc-400" />}
            </button>
            {currentUser ? (
              <div className="flex items-center gap-2 bg-emerald-500/5 border border-emerald-500/15 px-3 py-2 rounded-xl text-xs text-emerald-400">
                <Cloud className="h-4 w-4 text-emerald-500 animate-pulse" />
                <span className="font-semibold">Cloud Database Synced ({currentUser.email})</span>
              </div>
            ) : (
              <button
                onClick={() => setAuthModalOpen(true)}
                className="flex items-center gap-2 bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/20 px-3.5 py-2 rounded-xl text-xs text-indigo-400 font-bold transition cursor-pointer"
                id="header-signin-btn"
              >
                <Key className="h-3.5 w-3.5 text-indigo-400" />
                <span>Save Progress to Cloud</span>
              </button>
            )}
            <div className="flex items-center gap-2 text-xs bg-zinc-900/40 border border-zinc-800 px-3.5 py-2 rounded-xl text-zinc-300">
              <CheckCircle className="h-4 w-4 text-emerald-500" />
              <span className="font-semibold">All Systems operational</span>
            </div>
          </div>
        </header>

        {/* Active Module Stage Wrapper */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 scrollbar-thin w-full" id="stage-wrapper">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 12, y: 4, scale: 0.995 }}
              animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: -12, y: -4, scale: 0.995 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto w-full"
            >
              {activeTab === "reading" && <ReadingModule />}
              {activeTab === "listening" && <ListeningModule />}
              {activeTab === "writing" && <WritingModule />}
              {activeTab === "speaking" && <SpeakingModule />}
              {activeTab === "vocabulary" && <VocabularyBank />}
              {activeTab === "performance" && <PerformanceDashboard />}
              {activeTab === "community" && (
                <CommunityHub currentUser={currentUser} onOpenAuth={() => setAuthModalOpen(true)} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      <GlobalTimer activeTab={activeTab} />
      <AIStudyFriend activeTab={activeTab} />
      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </div>
  );
}
