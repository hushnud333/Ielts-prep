import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Clock, 
  Target, 
  Plus, 
  Sparkles, 
  CheckCircle, 
  Flame, 
  Coffee, 
  Sliders, 
  HelpCircle,
  TrendingUp,
  Award,
  X
} from "lucide-react";
import { PerformanceAttempt } from "../types";
import { saveAttempt } from "../lib/performance";

interface DailyStudyGoalsProps {
  attempts: PerformanceAttempt[];
}

export default function DailyStudyGoals({ attempts }: DailyStudyGoalsProps) {
  // Target daily study time in minutes (default to 60)
  const [targetMinutes, setTargetMinutes] = useState<number>(() => {
    const saved = localStorage.getItem("ielts_daily_study_target_minutes");
    return saved ? parseInt(saved, 10) : 60;
  });

  const [showLogModal, setShowLogModal] = useState(false);
  const [manualMinutes, setManualMinutes] = useState(15);
  const [manualTopic, setManualTopic] = useState("Academic Vocabulary Spaced Repetition");
  const [activePreset, setActivePreset] = useState<string>("");

  // Save target changes to localStorage
  const handleTargetChange = (newVal: number) => {
    const clamped = Math.max(5, Math.min(300, newVal));
    setTargetMinutes(clamped);
    localStorage.setItem("ielts_daily_study_target_minutes", clamped.toString());
  };

  // Helper to check if a timestamp is local today
  const isToday = (timestampStr: string) => {
    const date = new Date(timestampStr);
    const today = new Date();
    return (
      date.getFullYear() === today.getFullYear() &&
      date.getMonth() === today.getMonth() &&
      date.getDate() === today.getDate()
    );
  };

  // Calculate actual study seconds logged today
  const secondsToday = attempts
    .filter(att => isToday(att.timestamp))
    .reduce((sum, att) => sum + att.timeSpent, 0);

  const minutesToday = parseFloat((secondsToday / 60).toFixed(1));
  const progressPercent = Math.min(100, Math.round((minutesToday / targetMinutes) * 100));
  const isGoalAchieved = minutesToday >= targetMinutes;

  // Circular progress ring sizing calculations
  const radius = 64;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  // Handle logging manual study sessions (e.g. textbook readings, vocabulary reviews)
  const handleLogManualStudy = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualMinutes <= 0) return;
    
    // Save as a standard custom speaking/listening style study activity
    // Set a dummy score since it is self study, we can label it with full band potential
    saveAttempt(
      "reading", // Use reading module slot
      `Self-Study: ${manualTopic || "General Preparation"}`,
      manualMinutes,
      manualMinutes,
      7.5, // Seed standard moderate band score estimate
      manualMinutes * 60
    );

    setShowLogModal(false);
    setManualMinutes(15);
    setManualTopic("Academic Vocabulary Spaced Repetition");
  };

  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 flex flex-col md:flex-row gap-6 items-center md:items-stretch text-left" id="daily-study-goals-dashboard">
      
      {/* 1. Circular Progress Visualizer ring panel */}
      <div className="relative shrink-0 flex flex-col items-center justify-center p-2 bg-zinc-900/40 border border-zinc-900 rounded-2xl w-full max-w-[200px] md:w-[200px] gap-3">
        <div className="relative w-36 h-36 flex items-center justify-center">
          {/* Neon shadow gradient effect behind the circle */}
          <div className={`absolute inset-4 rounded-full blur-xl opacity-20 transition duration-500 ${
            isGoalAchieved ? "bg-emerald-500" : "bg-indigo-500"
          }`} />

          {/* SVG Progress Circle */}
          <svg className="w-full h-full transform -rotate-90">
            {/* Background tracking layer */}
            <circle
              cx="72"
              cy="72"
              r={radius}
              className="stroke-zinc-800"
              strokeWidth={strokeWidth}
              fill="transparent"
            />
            {/* Animated foreground indicator ring */}
            <motion.circle
              cx="72"
              cy="72"
              r={radius}
              className={`transition-all duration-700 ${
                isGoalAchieved ? "stroke-emerald-500" : "stroke-indigo-500"
              }`}
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>

          {/* Inner metrics overlay */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center space-y-0.5">
            <span className="text-3xl font-mono font-extrabold text-white">
              {progressPercent}%
            </span>
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
              {minutesToday} / {targetMinutes}m
            </span>
          </div>
        </div>

        {/* Short motivational badge */}
        <AnimatePresence mode="wait">
          {isGoalAchieved ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider font-sans"
            >
              <CheckCircle className="h-3.5 w-3.5" />
              <span>Goal Smashed!</span>
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex items-center gap-1 bg-zinc-800 border border-zinc-750 text-zinc-400 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider font-sans"
            >
              <Clock className="h-3.5 w-3.5 animate-pulse" />
              <span>In Progress</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 2. Interactive Targets configuration & Quick controls */}
      <div className="flex-1 flex flex-col justify-between py-1 space-y-5 w-full">
        
        {/* Header content and descriptions */}
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
            <Target className="h-4 w-4" />
            <span>Daily Preparation Consistency</span>
          </div>
          <h3 className="text-base font-extrabold text-white tracking-tight">
            Daily Learning Objective
          </h3>
          <p className="text-[11px] text-zinc-400 leading-normal font-sans">
            Achieving 45 to 60 minutes of daily focused mock exercises or active self-study keeps your memory retention sharp and is proven to accelerate your IELTS Band progression.
          </p>
        </div>

        {/* Slide/Preset controllers */}
        <div className="space-y-3.5">
          {/* Target adjustment slider */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-zinc-400 font-sans">Set daily study target:</span>
              <span className="text-white font-mono font-bold text-sm bg-zinc-900 border border-zinc-850 px-2.5 py-0.5 rounded-lg">
                {targetMinutes} minutes
              </span>
            </div>
            
            <input
              type="range"
              min="15"
              max="180"
              step="5"
              value={targetMinutes}
              onChange={(e) => handleTargetChange(parseInt(e.target.value, 10))}
              className="w-full h-1 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-indigo-500 border border-zinc-850"
            />
          </div>

          {/* Quick preset selector badges */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold text-zinc-500 uppercase mr-1">Presets:</span>
            {[30, 45, 60, 90, 120].map((preset) => (
              <button
                key={preset}
                onClick={() => handleTargetChange(preset)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition cursor-pointer ${
                  targetMinutes === preset
                    ? "bg-indigo-600 border border-indigo-500 text-white"
                    : "bg-zinc-900 border border-zinc-850 text-zinc-400 hover:text-white"
                }`}
              >
                {preset}m
              </button>
            ))}
          </div>
        </div>

        {/* Action button to manually log study duration */}
        <div className="border-t border-zinc-900/60 pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="text-[11px] text-zinc-500 font-sans flex items-center gap-1.5">
            <Flame className="h-3.5 w-3.5 text-amber-500" />
            <span>Today's Logged Time: <strong className="text-zinc-300">{minutesToday} mins</strong></span>
          </div>

          <button
            onClick={() => setShowLogModal(true)}
            className="px-4 py-2 bg-indigo-600/10 hover:bg-indigo-600 border border-indigo-500/20 hover:border-indigo-500 text-indigo-400 hover:text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add self-study time</span>
          </button>
        </div>

      </div>

      {/* Manual Self-Study Logging Dialog Modal */}
      <AnimatePresence>
        {showLogModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-zinc-950 border border-zinc-800 rounded-3xl max-w-md w-full p-6 text-left space-y-5 shadow-2xl relative"
            >
              <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
                <div className="flex items-center gap-2">
                  <Coffee className="h-4.5 w-4.5 text-indigo-400" />
                  <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Log Manual Study</h3>
                </div>
                <button
                  onClick={() => setShowLogModal(false)}
                  className="text-zinc-400 hover:text-white text-xs px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 cursor-pointer flex items-center gap-1"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Cancel</span>
                </button>
              </div>

              <form onSubmit={handleLogManualStudy} className="space-y-4">
                {/* Topic / Activity Description */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Study Activity or Topic</label>
                  <input
                    type="text"
                    required
                    value={manualTopic}
                    onChange={(e) => setManualTopic(e.target.value)}
                    placeholder="e.g. Grammar Exercises, Vocabulary Review"
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-hidden focus:border-indigo-500"
                  />
                </div>

                {/* Study Time Selector */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Duration (Minutes)</label>
                  
                  <div className="grid grid-cols-4 gap-2">
                    {[10, 15, 30, 45].map((preset) => (
                      <button
                        type="button"
                        key={preset}
                        onClick={() => {
                          setManualMinutes(preset);
                          setActivePreset(preset.toString());
                        }}
                        className={`py-1.5 rounded-lg text-xs font-bold transition border cursor-pointer ${
                          manualMinutes === preset
                            ? "bg-indigo-600/20 border-indigo-500 text-indigo-400"
                            : "bg-zinc-900 border-zinc-850 text-zinc-400 hover:text-white"
                        }`}
                      >
                        {preset} mins
                      </button>
                    ))}
                  </div>

                  <div className="pt-2 flex items-center gap-3">
                    <input
                      type="range"
                      min="5"
                      max="120"
                      step="5"
                      value={manualMinutes}
                      onChange={(e) => {
                        setManualMinutes(parseInt(e.target.value, 10));
                        setActivePreset("");
                      }}
                      className="flex-1 h-1 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-indigo-500 border border-zinc-850"
                    />
                    <span className="text-xs font-mono font-bold text-white shrink-0 bg-zinc-900 border border-zinc-850 px-2.5 py-1 rounded-lg">
                      {manualMinutes} mins
                    </span>
                  </div>
                </div>

                <div className="bg-zinc-900/40 border border-zinc-900 p-3 rounded-2xl flex items-start gap-2.5">
                  <HelpCircle className="h-4 w-4 text-zinc-500 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-zinc-500 leading-normal font-sans">
                    Self-study sessions will be recorded in your Performance Hub history database and contribute instantly towards unlocking custom consistency achievements.
                  </p>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 border border-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>Log Study Session</span>
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
