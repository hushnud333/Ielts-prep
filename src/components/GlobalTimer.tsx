import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Timer, 
  Play, 
  Pause, 
  RotateCcw, 
  Settings, 
  X, 
  ChevronRight, 
  AlertTriangle, 
  Eye, 
  EyeOff, 
  Sparkles,
  Award,
  Zap,
  BellRing
} from "lucide-react";

interface GlobalTimerProps {
  activeTab: string;
}

export default function GlobalTimer({ activeTab }: GlobalTimerProps) {
  const [isActive, setIsActive] = useState<boolean>(false);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [preset, setPreset] = useState<"reading" | "writing" | "quick" | "custom">("reading");
  const [customMinutes, setCustomMinutes] = useState<number>(30);
  const [timeRemaining, setTimeRemaining] = useState<number>(3600); // 60 minutes default
  const [totalTime, setTotalTime] = useState<number>(3600);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [isTimeUp, setIsTimeUp] = useState<boolean>(false);
  const [enableAmbientPulse, setEnableAmbientPulse] = useState<boolean>(true);
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Dragging state for moveable / draggable widget
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDraggingState, setIsDraggingState] = useState<boolean>(false);
  const dragMovementRef = useRef<boolean>(false);
  const dragRef = useRef<{ isDragging: boolean; startX: number; startY: number; posX: number; posY: number }>({
    isDragging: false,
    startX: 0,
    startY: 0,
    posX: 0,
    posY: 0,
  });

  const handleMouseDown = (e: React.MouseEvent) => {
    // Only drag with left click
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (
      target.tagName === "BUTTON" ||
      target.tagName === "INPUT" ||
      target.tagName === "SELECT" ||
      target.closest("button") ||
      target.closest("input") ||
      target.closest("select")
    ) {
      return;
    }

    e.preventDefault();
    dragMovementRef.current = false;
    dragRef.current = {
      isDragging: true,
      startX: e.clientX,
      startY: e.clientY,
      posX: dragOffset.x,
      posY: dragOffset.y,
    };
    setIsDraggingState(true);

    const onMouseMove = (moveEvent: MouseEvent) => {
      if (!dragRef.current.isDragging) return;
      const deltaX = moveEvent.clientX - dragRef.current.startX;
      const deltaY = moveEvent.clientY - dragRef.current.startY;
      if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) {
        dragMovementRef.current = true;
      }
      setDragOffset({
        x: dragRef.current.posX + deltaX,
        y: dragRef.current.posY + deltaY,
      });
    };

    const onMouseUp = () => {
      dragRef.current.isDragging = false;
      setIsDraggingState(false);
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const target = e.target as HTMLElement;
    if (
      target.tagName === "BUTTON" ||
      target.tagName === "INPUT" ||
      target.tagName === "SELECT" ||
      target.closest("button") ||
      target.closest("input") ||
      target.closest("select")
    ) {
      return;
    }

    const touch = e.touches[0];
    dragMovementRef.current = false;
    dragRef.current = {
      isDragging: true,
      startX: touch.clientX,
      startY: touch.clientY,
      posX: dragOffset.x,
      posY: dragOffset.y,
    };
    setIsDraggingState(true);

    const onTouchMove = (moveEvent: TouchEvent) => {
      if (!dragRef.current.isDragging) return;
      if (moveEvent.cancelable) moveEvent.preventDefault();
      const currentTouch = moveEvent.touches[0];
      const deltaX = currentTouch.clientX - dragRef.current.startX;
      const deltaY = currentTouch.clientY - dragRef.current.startY;
      if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) {
        dragMovementRef.current = true;
      }
      setDragOffset({
        x: dragRef.current.posX + deltaX,
        y: dragRef.current.posY + deltaY,
      });
    };

    const onTouchEnd = () => {
      dragRef.current.isDragging = false;
      setIsDraggingState(false);
      document.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("touchend", onTouchEnd);
    };

    document.addEventListener("touchmove", onTouchMove, { passive: false });
    document.addEventListener("touchend", onTouchEnd);
  };

  // Suggested preset durations (in seconds)
  const presets = {
    reading: 3600, // 60 mins
    writing: 3600, // 60 mins
    quick: 900,    // 15 mins
    custom: 1800   // Default custom to 30 mins
  };

  // Set initial time when preset changes
  const applyPreset = (selectedPreset: "reading" | "writing" | "quick" | "custom", minutesVal?: number) => {
    let seconds = 3600;
    if (selectedPreset === "custom") {
      const mins = minutesVal !== undefined ? minutesVal : customMinutes;
      seconds = mins * 60;
    } else {
      seconds = presets[selectedPreset];
    }
    setPreset(selectedPreset);
    setTimeRemaining(seconds);
    setTotalTime(seconds);
    setIsRunning(false);
    setIsTimeUp(false);
  };

  // Auto-switch recommendations based on active module
  useEffect(() => {
    // Only auto-recommend if the timer is not actively running
    if (!isRunning && !isTimeUp) {
      if (activeTab === "reading") {
        applyPreset("reading");
      } else if (activeTab === "writing") {
        applyPreset("writing");
      }
    }
  }, [activeTab]);

  // Interval hook for countdown
  useEffect(() => {
    if (isRunning && timeRemaining > 0) {
      intervalRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            setIsTimeUp(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeRemaining]);

  // Toggle active state (master switch)
  const handleToggleTimerModule = () => {
    if (isActive) {
      setIsActive(false);
      setIsRunning(false);
      setIsExpanded(false);
    } else {
      setIsActive(true);
      setIsExpanded(true);
      // Auto recommend based on active tab
      if (activeTab === "writing") {
        applyPreset("writing");
      } else {
        applyPreset("reading");
      }
    }
  };

  const handleStartStop = () => {
    setIsRunning(!isRunning);
    if (isTimeUp) {
      setIsTimeUp(false);
      setTimeRemaining(totalTime);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    setIsTimeUp(false);
    setTimeRemaining(totalTime);
  };

  const formatTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;

    const formattedMins = mins.toString().padStart(2, "0");
    const formattedSecs = secs.toString().padStart(2, "0");

    if (hrs > 0) {
      return `${hrs}:${formattedMins}:${formattedSecs}`;
    }
    return `${formattedMins}:${formattedSecs}`;
  };

  const progressPercentage = (timeRemaining / totalTime) * 100;
  const isUrgent = timeRemaining < 300 && timeRemaining > 0; // Less than 5 minutes

  return (
    <>
      {/* 1. Global Screen Border Ambient Pulsing under extreme time pressure (under 5 mins) */}
      <AnimatePresence>
        {isActive && isRunning && isUrgent && enableAmbientPulse && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ 
              opacity: [0.1, 0.35, 0.1],
              transition: { repeat: Infinity, duration: 2, ease: "easeInOut" }
            }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 border-[6px] border-rose-500 pointer-events-none z-40"
          />
        )}
      </AnimatePresence>

      {/* 2. Top-bar/Sidebar Trigger button to toggle the Global Timer system */}
      <div className="fixed md:absolute top-[76px] right-4 md:right-8 z-30">
        <button
          onClick={handleToggleTimerModule}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold border transition duration-150 shadow-md cursor-pointer ${
            isActive
              ? "bg-emerald-600 hover:bg-emerald-500 border-emerald-500 text-white shadow-emerald-950/30"
              : "bg-[#0d0d0d]/90 border-zinc-750 hover:bg-zinc-900 text-zinc-100 hover:text-white"
          }`}
          title="Toggle Global Exam Timer simulation"
          id="global-timer-toggle-btn"
        >
          <Timer className={`h-3.5 w-3.5 ${isActive && isRunning ? "animate-pulse text-white" : "text-emerald-400"}`} />
          <span>{isActive ? `Locked In: ${formatTime(timeRemaining)}` : "Lock In"}</span>
          <span className={`w-1.5 h-1.5 rounded-full ${isActive ? "bg-white animate-ping" : "bg-emerald-500 animate-pulse"}`} />
        </button>
      </div>

      {/* 3. Floating HUD / Control Center widget (Repositionable / Draggable via CSS Translate) */}
      <AnimatePresence>
        {isActive && (
          <>
            {/* Expanded Controls Panel */}
            {isExpanded && (
              <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.95 }}
                className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-[calc(100vw-32px)] sm:w-80 md:w-88 bg-zinc-950 border border-zinc-800 rounded-3xl p-5 shadow-2xl space-y-4 select-none"
                id="global-timer-panel"
                style={{
                  transform: `translate(${dragOffset.x}px, ${dragOffset.y}px)`,
                  touchAction: "none",
                  cursor: isDraggingState ? "grabbing" : "grab",
                }}
                onMouseDown={handleMouseDown}
                onTouchStart={handleTouchStart}
              >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-lg shrink-0">
                      <Timer className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-xs font-extrabold text-white uppercase tracking-wider leading-none">IELTS Exam Timer</h3>
                        <span className="text-[8px] bg-zinc-800 text-zinc-400 font-bold px-1 py-0.5 rounded uppercase tracking-wider">Drag-to-Move</span>
                      </div>
                      <p className="text-[10px] text-zinc-500 mt-1 font-medium">Reposition anywhere on the page</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setIsExpanded(false)}
                      className="p-1.5 hover:bg-zinc-900 rounded-lg text-zinc-400 hover:text-white transition"
                    >
                      <EyeOff className="h-3.5 w-3.5" title="Minimize to icon" />
                    </button>
                    <button
                      onClick={handleToggleTimerModule}
                      className="p-1.5 hover:bg-rose-950/20 rounded-lg text-zinc-500 hover:text-rose-400 transition"
                      title="Turn off timer completely"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Big Clock Display */}
                <div className="relative py-4 px-3 bg-zinc-900/40 rounded-2xl border border-zinc-850 text-center space-y-1 overflow-hidden">
                  {/* Background progress glow */}
                  <div 
                    className={`absolute bottom-0 left-0 h-1 transition-all duration-300 ${isUrgent ? "bg-rose-500 animate-pulse" : "bg-indigo-500"}`}
                    style={{ width: `${progressPercentage}%` }}
                  />

                  <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block">
                    {preset === "reading" ? "Reading Section Mock" : preset === "writing" ? "Writing Section Mock" : preset === "quick" ? "Quick Practice" : "Custom Duration"}
                  </span>
                  
                  <div className={`text-4xl font-mono font-extrabold tracking-tight leading-none py-1 transition ${
                    isUrgent ? "text-rose-400 font-bold scale-102" : "text-white"
                  }`}>
                    {formatTime(timeRemaining)}
                  </div>

                  <div className="flex items-center justify-center gap-1 text-[10px] text-zinc-400">
                    <span>{isRunning ? "Ticking Down" : "Paused"}</span>
                    {isUrgent && <span className="text-rose-400 font-bold animate-pulse">• EXAM TIME CRITICAL</span>}
                  </div>
                </div>

                {/* Presets Selection */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Select Section Preset</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => applyPreset("reading")}
                      className={`px-2.5 py-2 text-xs font-semibold rounded-xl text-left border transition cursor-pointer ${
                        preset === "reading"
                          ? "bg-indigo-600/15 border-indigo-500 text-indigo-300"
                          : "bg-zinc-900/60 border-zinc-850 text-zinc-400 hover:border-zinc-800 hover:text-zinc-200"
                      }`}
                    >
                      <div className="font-bold">Reading</div>
                      <div className="text-[9px] text-zinc-500 font-normal">60 minutes</div>
                    </button>
                    <button
                      onClick={() => applyPreset("writing")}
                      className={`px-2.5 py-2 text-xs font-semibold rounded-xl text-left border transition cursor-pointer ${
                        preset === "writing"
                          ? "bg-indigo-600/15 border-indigo-500 text-indigo-300"
                          : "bg-zinc-900/60 border-zinc-850 text-zinc-400 hover:border-zinc-800 hover:text-zinc-200"
                      }`}
                    >
                      <div className="font-bold">Writing</div>
                      <div className="text-[9px] text-zinc-500 font-normal">60 minutes</div>
                    </button>
                    <button
                      onClick={() => applyPreset("quick")}
                      className={`px-2.5 py-2 text-xs font-semibold rounded-xl text-left border transition cursor-pointer ${
                        preset === "quick"
                          ? "bg-indigo-600/15 border-indigo-500 text-indigo-300"
                          : "bg-zinc-900/60 border-zinc-850 text-zinc-400 hover:border-zinc-800 hover:text-zinc-200"
                      }`}
                    >
                      <div className="font-bold">Quick Quiz</div>
                      <div className="text-[9px] text-zinc-500 font-normal">15 minutes</div>
                    </button>
                    <button
                      onClick={() => applyPreset("custom")}
                      className={`px-2.5 py-2 text-xs font-semibold rounded-xl text-left border transition cursor-pointer ${
                        preset === "custom"
                          ? "bg-indigo-600/15 border-indigo-500 text-indigo-300"
                          : "bg-zinc-900/60 border-zinc-850 text-zinc-400 hover:border-zinc-800 hover:text-zinc-200"
                      }`}
                    >
                      <div className="font-bold">Custom</div>
                      <div className="text-[9px] text-zinc-500 font-normal">{customMinutes} minutes</div>
                    </button>
                  </div>
                </div>

                {/* Custom minutes slider */}
                {preset === "custom" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="pt-1.5 space-y-1.5 overflow-hidden"
                  >
                    <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                      <span>Min: 1m</span>
                      <span>Target: {customMinutes} minutes</span>
                      <span>Max: 120m</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min="1"
                        max="120"
                        value={customMinutes}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setCustomMinutes(val);
                          applyPreset("custom", val);
                        }}
                        className="flex-1 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                      />
                    </div>
                  </motion.div>
                )}

                {/* Soundless Pulse Settings Toggle */}
                <div className="flex items-center justify-between p-2.5 bg-zinc-900/30 rounded-xl border border-zinc-850 text-xs">
                  <div className="flex items-center gap-2">
                    <BellRing className={`h-3.5 w-3.5 ${enableAmbientPulse ? "text-indigo-400" : "text-zinc-600"}`} />
                    <div>
                      <span className="font-semibold text-zinc-300 block">Ambient Screen Alert</span>
                      <span className="text-[9px] text-zinc-500">Border flashes red under 5 mins</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setEnableAmbientPulse(!enableAmbientPulse)}
                    className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-150 cursor-pointer ${
                      enableAmbientPulse ? "bg-indigo-600" : "bg-zinc-800"
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-white transition-transform duration-150 ${
                      enableAmbientPulse ? "translate-x-4" : "translate-x-0"
                    }`} />
                  </button>
                </div>

                {/* Control Action Buttons */}
                <div className="flex gap-2">
                  <button
                    onClick={handleStartStop}
                    className={`flex-1 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition shadow-lg ${
                      isRunning
                        ? "bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-750"
                        : "bg-indigo-600 hover:bg-indigo-700 border border-indigo-500 text-white shadow-indigo-950/20"
                    }`}
                  >
                    {isRunning ? (
                      <>
                        <Pause className="h-3.5 w-3.5" />
                        Pause Timer
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 fill-white" />
                        Start Timer
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleReset}
                    className="px-3.5 py-2.5 bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 hover:text-white rounded-xl text-zinc-400 transition cursor-pointer"
                    title="Reset timer to original duration"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="text-center pt-1 border-t border-zinc-900">
                  <p className="text-[9px] text-zinc-500 font-medium">Timer remains active while navigating other tabs</p>
                </div>
              </motion.div>
            )}

            {/* Minimized Float HUD */}
            {!isExpanded && (
              <motion.button
                layoutId="global-timer-badge"
                onClick={(e) => {
                  if (dragMovementRef.current) {
                    e.preventDefault();
                    return; // Avoid expanding when merely dragged
                  }
                  setIsExpanded(true);
                }}
                className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 p-3 rounded-full border transition-all duration-200 cursor-pointer shadow-2xl select-none ${
                  isUrgent 
                    ? "bg-rose-950/90 border-rose-800 text-rose-300 animate-pulse hover:bg-rose-900" 
                    : isRunning
                      ? "bg-indigo-950/90 border-indigo-800 text-indigo-300 hover:bg-indigo-900"
                      : "bg-zinc-950/95 border-zinc-800 text-zinc-300 hover:bg-zinc-900"
                }`}
                style={{
                  filter: "drop-shadow(0 15px 12px rgb(0 0 0 / 0.5))",
                  transform: `translate(${dragOffset.x}px, ${dragOffset.y}px)`,
                  touchAction: "none",
                  cursor: isDraggingState ? "grabbing" : "grab"
                }}
                onMouseDown={handleMouseDown}
                onTouchStart={handleTouchStart}
              >
                <div className="relative">
                  <Timer className={`h-4.5 w-4.5 ${isRunning ? "animate-spin" : ""}`} style={{ animationDuration: isUrgent ? "4s" : "12s" }} />
                  {isRunning && (
                    <span className="absolute -top-1 -right-1 flex h-2 w-2">
                      <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isUrgent ? "bg-rose-400" : "bg-indigo-400"}`}></span>
                      <span className={`relative inline-flex rounded-full h-2 w-2 ${isUrgent ? "bg-rose-500" : "bg-indigo-500"}`}></span>
                    </span>
                  )}
                </div>
                <div className="text-xs font-mono font-bold leading-none pr-1">
                  {formatTime(timeRemaining)}
                </div>
                <ChevronRight className="h-3.5 w-3.5 text-zinc-500" />
              </motion.button>
            )}
          </>
        )}
      </AnimatePresence>

      {/* 4. Time's Up Full Screen Overlay Modal */}
      <AnimatePresence>
        {isActive && isTimeUp && (
          <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="max-w-md w-full bg-zinc-950 border border-zinc-800 rounded-3xl p-8 text-center space-y-6 shadow-2xl"
            >
              <div className="w-16 h-16 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-full flex items-center justify-center mx-auto animate-bounce">
                <AlertTriangle className="h-8 w-8" />
              </div>

              <div className="space-y-2">
                <span className="text-[10px] font-bold text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2.5 py-1 rounded-full uppercase tracking-wider">
                  Exam Simulator Alert
                </span>
                <h2 className="text-2xl font-extrabold text-white tracking-tight">Time Has Expired!</h2>
                <p className="text-xs text-zinc-400 max-w-sm mx-auto leading-relaxed">
                  The standard time allocated for this IELTS {preset === "reading" ? "Reading" : preset === "writing" ? "Writing" : "practice"} task has finished.
                </p>
              </div>

              {/* Mini Stats Summary card */}
              <div className="p-4 bg-zinc-900/60 rounded-2xl border border-zinc-850 grid grid-cols-2 gap-4 text-left">
                <div>
                  <span className="text-[9px] text-zinc-500 uppercase block">Mock Section</span>
                  <span className="text-xs font-bold text-zinc-200 uppercase">{preset}</span>
                </div>
                <div>
                  <span className="text-[9px] text-zinc-500 uppercase block">Simulated Time</span>
                  <span className="text-xs font-bold text-zinc-200">{(totalTime / 60).toFixed(0)} mins</span>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  onClick={() => {
                    setIsTimeUp(false);
                    setTimeRemaining(totalTime);
                    setIsRunning(true);
                  }}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 border border-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-950/30 transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  Restart Exam Timer
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      setIsTimeUp(false);
                      setIsActive(false);
                    }}
                    className="py-2.5 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-300 font-bold text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <X className="h-3.5 w-3.5" />
                    Close Timer
                  </button>
                  <button
                    onClick={() => {
                      // Allow working with overtime (negative tracking or just infinite extra time)
                      setIsTimeUp(false);
                      setTimeRemaining(3599); // Start an hour of extra overtime
                      setTotalTime(3600);
                      setIsRunning(true);
                    }}
                    className="py-2.5 bg-zinc-900/60 hover:bg-zinc-900 border border-zinc-850/80 text-zinc-400 font-bold text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
                    title="Continue working to finish your essay/reading"
                  >
                    <Zap className="h-3.5 w-3.5 text-amber-500" />
                    Overtime Mode
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
