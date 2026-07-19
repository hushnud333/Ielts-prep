import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Lock, 
  Check, 
  ShieldCheck, 
  Heart, 
  Info,
  Trophy,
  Flame,
  Award,
  Clock,
  Zap
} from "lucide-react";
import { PerformanceAttempt } from "../types";
import { 
  Badge, 
  calculateStreak, 
  BADGES_CONFIG 
} from "../lib/achievements";

interface AchievementSystemProps {
  attempts: PerformanceAttempt[];
}

export default function AchievementSystem({ attempts }: AchievementSystemProps) {
  const [activeCategory, setActiveCategory] = useState<"all" | "streak" | "score" | "volume" | "comprehensive">("all");
  const [selectedBadgeDetail, setSelectedBadgeDetail] = useState<Badge | null>(null);

  // Compute stats
  const totalSeconds = attempts.reduce((acc, curr) => acc + curr.timeSpent, 0);
  const { currentStreak, longestStreak } = calculateStreak(attempts);

  // Evaluate unlocked count
  const evaluatedBadges = BADGES_CONFIG.map(badge => {
    const isUnlocked = badge.checkUnlocked(attempts, currentStreak, totalSeconds);
    const progress = badge.getProgress(attempts, currentStreak, totalSeconds);
    return {
      ...badge,
      isUnlocked,
      progress
    };
  });

  const unlockedCount = evaluatedBadges.filter(b => b.isUnlocked).length;
  const filteredBadges = evaluatedBadges.filter(
    badge => activeCategory === "all" || badge.category === activeCategory
  );

  // Motivational quote based on streak or unlock progression
  const getMotivationalQuote = () => {
    if (currentStreak >= 10) {
      return "Superb consistency! You are practicing at an elite academic pace. Maintain this momentum for high band scores.";
    }
    if (currentStreak >= 3) {
      return "You're on fire! Spaced daily repetition helps build key lexical resources in active memory.";
    }
    if (unlockedCount === BADGES_CONFIG.length) {
      return "Phenomenal! All badges unlocked. You are ready to achieve your target IELTS score!";
    }
    if (unlockedCount > 3) {
      return "Great progression! Each badge unlocked translates directly into exam confidence.";
    }
    return "Every step counts. Complete speaking cue cards, write essays, and answer comprehension questions to unlock badges!";
  };

  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 space-y-6 text-left" id="achievement-system-hub">
      {/* Top section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-zinc-900 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-400" />
            <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Academic Accomplishments</h3>
          </div>
          <p className="text-[11px] text-zinc-400 font-sans">
            Complete study targets, maintain practice consistency, and hit score benchmarks to earn specialized badges
          </p>
        </div>

        {/* Unlock counts / streak indicator */}
        <div className="flex items-center gap-4 bg-zinc-900/60 border border-zinc-850 px-4 py-2.5 rounded-2xl shrink-0">
          <div className="text-left">
            <span className="text-[9px] text-zinc-500 font-bold uppercase block tracking-wider">Unlocked</span>
            <span className="text-sm font-mono font-extrabold text-white">
              {unlockedCount} <span className="text-zinc-500 text-xs">/ {BADGES_CONFIG.length}</span>
            </span>
          </div>
          <div className="h-6 w-px bg-zinc-800" />
          <div className="text-left flex items-center gap-1.5">
            <div className="p-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-500">
              <Flame className="h-3.5 w-3.5 animate-pulse" />
            </div>
            <div>
              <span className="text-[9px] text-zinc-500 font-bold uppercase block tracking-wider">Current Streak</span>
              <span className="text-sm font-mono font-extrabold text-white">{currentStreak} <span className="text-zinc-500 text-xs">days</span></span>
            </div>
          </div>
        </div>
      </div>

      {/* Motivational message board */}
      <div className="bg-gradient-to-r from-indigo-950/20 via-zinc-900/40 to-[#0c0d15] border border-zinc-900 rounded-2xl p-4 flex items-start gap-3.5 relative overflow-hidden">
        <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-indigo-500/5 to-transparent pointer-events-none" />
        <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 shrink-0 mt-0.5">
          <ShieldCheck className="h-4 w-4" />
        </div>
        <div className="space-y-0.5 z-10">
          <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Examiner Motivation Coach</span>
          <p className="text-xs text-zinc-300 leading-relaxed font-sans">{getMotivationalQuote()}</p>
        </div>
      </div>

      {/* Categories / Filters */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "all", label: "All Achievements", icon: Trophy },
          { id: "streak", label: "Consistency", icon: Flame },
          { id: "score", label: "Score Benchmarks", icon: Award },
          { id: "volume", label: "Practice Volume", icon: Clock },
          { id: "comprehensive", label: "Comprehensive", icon: Zap }
        ].map((cat) => {
          const CatIcon = cat.icon;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 border ${
                activeCategory === cat.id
                  ? "bg-indigo-600 border-indigo-500 text-white shadow-sm"
                  : "bg-zinc-900 border-zinc-850 text-zinc-400 hover:text-white"
              }`}
            >
              <CatIcon className="h-3.5 w-3.5" />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Badges Grid Layout */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="badges-grid">
        {filteredBadges.map((badge) => {
          const IconComponent = badge.icon;
          const pct = Math.min(100, Math.round((badge.progress / badge.maxProgress) * 100));
          
          return (
            <div
              key={badge.id}
              onClick={() => setSelectedBadgeDetail(badge)}
              className={`group relative overflow-hidden bg-zinc-950 border rounded-2xl p-4.5 text-left transition duration-300 flex flex-col justify-between h-[155px] cursor-pointer ${
                badge.isUnlocked
                  ? "border-zinc-800 hover:border-zinc-700/80 hover:bg-zinc-900/10"
                  : "border-zinc-900/80 opacity-60 hover:opacity-80 hover:border-zinc-850"
              }`}
            >
              {/* Radial backdrop gradient for unlocked items */}
              {badge.isUnlocked && (
                <div className={`absolute inset-0 bg-gradient-to-b ${badge.bgGlow} pointer-events-none transition group-hover:scale-105`} />
              )}

              <div className="relative z-10 flex items-start justify-between">
                {/* Icon wrapper */}
                <div className={`p-2.5 rounded-xl border transition ${badge.color}`}>
                  <IconComponent className="h-4.5 w-4.5" />
                </div>

                {/* Status indicator */}
                {badge.isUnlocked ? (
                  <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full p-1">
                    <Check className="h-3 w-3" />
                  </div>
                ) : (
                  <div className="bg-zinc-900 border border-zinc-850 text-zinc-500 rounded-full p-1.5">
                    <Lock className="h-2.5 w-2.5" />
                  </div>
                )}
              </div>

              {/* Title & description */}
              <div className="relative z-10 space-y-1 mt-3">
                <h4 className="text-xs font-extrabold text-white truncate">
                  {badge.title}
                </h4>
                <p className="text-[10px] text-zinc-400 leading-snug line-clamp-2 font-sans">
                  {badge.description}
                </p>
              </div>

              {/* Progress bar */}
              <div className="relative z-10 mt-3.5 space-y-1">
                <div className="flex items-center justify-between text-[9px] font-bold text-zinc-500 font-sans">
                  <span>{badge.isUnlocked ? "UNLOCKED" : "PROGRESS"}</span>
                  <span>
                    {badge.progress} / {badge.maxProgress}
                  </span>
                </div>
                <div className="h-1 w-full bg-zinc-900 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      badge.isUnlocked ? "bg-indigo-500" : "bg-zinc-700"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal detail overlay */}
      <AnimatePresence>
        {selectedBadgeDetail && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-zinc-950 border border-zinc-800 rounded-3xl max-w-sm w-full p-6 text-center space-y-5 shadow-2xl relative overflow-hidden"
            >
              {/* Radial glow background */}
              <div className={`absolute top-0 inset-x-0 h-40 bg-gradient-to-b ${selectedBadgeDetail.bgGlow} opacity-60 pointer-events-none`} />

              <div className="flex justify-end absolute top-4 right-4 z-20">
                <button
                  onClick={() => setSelectedBadgeDetail(null)}
                  className="p-1 rounded-lg bg-zinc-900 border border-zinc-850 text-zinc-400 hover:text-white cursor-pointer"
                >
                  <span className="text-xs px-1 font-bold">Close</span>
                </button>
              </div>

              {/* Icon */}
              <div className="flex justify-center pt-4 relative z-10">
                <div className={`p-4.5 rounded-2xl border ${selectedBadgeDetail.color}`}>
                  {React.createElement(selectedBadgeDetail.icon, { className: "h-8 w-8" })}
                </div>
              </div>

              {/* Heading details */}
              <div className="space-y-1.5 relative z-10">
                <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">{selectedBadgeDetail.title}</h3>
                <p className="text-[11px] text-zinc-400 font-sans leading-relaxed">{selectedBadgeDetail.description}</p>
              </div>

              {/* Status banner */}
              <div className="relative z-10 bg-zinc-900/80 border border-zinc-850 p-3 rounded-2xl">
                {selectedBadgeDetail.checkUnlocked(attempts, currentStreak, totalSeconds) ? (
                  <div className="space-y-1 text-center">
                    <span className="text-[9px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                      Accomplished
                    </span>
                    <p className="text-xs text-zinc-300 font-bold mt-1 font-sans">
                      {selectedBadgeDetail.unlockedMsg}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <span className="text-[9px] bg-zinc-800 border border-zinc-750 text-zinc-400 font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                      Locked
                    </span>
                    <p className="text-[10px] text-zinc-400 leading-normal font-sans mt-1">
                      Complete more practice evaluations. Current target:{" "}
                      <span className="font-bold text-white">
                        {selectedBadgeDetail.getProgress(attempts, currentStreak, totalSeconds)} of {selectedBadgeDetail.maxScore || selectedBadgeDetail.maxProgress}
                      </span>{" "}
                      completed.
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
