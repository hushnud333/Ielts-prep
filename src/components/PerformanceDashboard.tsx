import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Award, 
  TrendingUp, 
  Clock, 
  Calendar, 
  BookOpen, 
  Headphones, 
  PenTool, 
  Mic, 
  Trash2, 
  RefreshCw, 
  Flame, 
  ChevronRight, 
  Activity, 
  Zap, 
  Sparkles,
  Info
} from "lucide-react";
import { 
  getAttempts, 
  clearAttempts 
} from "../lib/performance";
import { PerformanceAttempt } from "../types";
import AchievementSystem from "./AchievementSystem";
import DailyStudyGoals from "./DailyStudyGoals";
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  BarChart, 
  Bar, 
  AreaChart, 
  Area, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar 
} from "recharts";

export default function PerformanceDashboard() {
  const [attempts, setAttempts] = useState<PerformanceAttempt[]>([]);
  const [activeChartTab, setActiveChartTab] = useState<"trends" | "modules" | "timing">("trends");
  const [selectedModuleFilter, setSelectedModuleFilter] = useState<string>("all");
  const [showNotification, setShowNotification] = useState<string | null>(null);

  const loadData = () => {
    setAttempts(getAttempts());
  };

  useEffect(() => {
    loadData();
    
    // Register event listener for live updates
    window.addEventListener("ielts-attempts-updated", loadData);
    return () => {
      window.removeEventListener("ielts-attempts-updated", loadData);
    };
  }, []);

  // Format total practice time
  const totalSeconds = attempts.reduce((acc, curr) => acc + curr.timeSpent, 0);
  const formatTotalTime = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    if (hrs > 0) {
      return `${hrs}h ${mins}m`;
    }
    return `${mins} mins`;
  };

  // Helper to get module styles
  const getModuleConfig = (mod: string) => {
    switch (mod) {
      case "reading":
        return { label: "Reading", icon: BookOpen, color: "text-indigo-400", bg: "bg-indigo-500/10", border: "border-indigo-500/20", hex: "#818cf8" };
      case "listening":
        return { label: "Listening", icon: Headphones, color: "text-sky-400", bg: "bg-sky-500/10", border: "border-sky-500/20", hex: "#38bdf8" };
      case "writing":
        return { label: "Writing", icon: PenTool, color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20", hex: "#34d399" };
      case "speaking":
        return { label: "Speaking", icon: Mic, color: "text-rose-400", bg: "bg-rose-500/10", border: "border-rose-500/20", hex: "#f43f5e" };
      default:
        return { label: "General", icon: Activity, color: "text-zinc-400", bg: "bg-zinc-500/10", border: "border-zinc-500/20", hex: "#a1a1aa" };
    }
  };

  // Process overall module average scores
  const getModuleAverages = () => {
    const sumCount = {
      reading: { sum: 0, count: 0 },
      listening: { sum: 0, count: 0 },
      writing: { sum: 0, count: 0 },
      speaking: { sum: 0, count: 0 }
    };

    attempts.forEach(att => {
      if (sumCount[att.module]) {
        sumCount[att.module].sum += att.bandScore;
        sumCount[att.module].count += 1;
      }
    });

    return Object.keys(sumCount).map(key => {
      const { sum, count } = sumCount[key as keyof typeof sumCount];
      const avg = count > 0 ? parseFloat((sum / count).toFixed(1)) : 0;
      return {
        subject: key.charAt(0).toUpperCase() + key.slice(1),
        score: avg,
        fullMark: 9.0,
        color: getModuleConfig(key).hex
      };
    });
  };

  const moduleAverages = getModuleAverages();

  // Find strongest and weakest modules
  const sortedByAvg = [...moduleAverages]
    .filter(m => m.score > 0)
    .sort((a, b) => b.score - a.score);

  const strongestModule = sortedByAvg[0] || { subject: "N/A", score: 0 };
  const weakestModule = sortedByAvg[sortedByAvg.length - 1] || { subject: "N/A", score: 0 };

  // Calculate current overall estimated band (average of latest attempts per module)
  const getOverallEstimatedBand = () => {
    const latestAttempts: Record<string, number> = {};
    // Sort chronologically first, then extract latest
    const sorted = [...attempts].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    sorted.forEach(att => {
      latestAttempts[att.module] = att.bandScore;
    });

    const values = Object.values(latestAttempts);
    if (values.length === 0) return 0;
    const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
    
    // IELTS rounds to nearest 0.5
    return Math.round(avg * 2) / 2;
  };

  const estimatedBand = getOverallEstimatedBand();

  // Filtered list of attempts
  const filteredAttempts = attempts
    .filter(att => selectedModuleFilter === "all" || att.module === selectedModuleFilter)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  // Aggregate chronology for Trends line chart
  const getTimelineData = () => {
    // Group attempts by day or just map chronologically
    const sorted = [...attempts].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    
    // Format timestamp nicely (e.g. "July 12")
    return sorted.map((att) => {
      const date = new Date(att.timestamp);
      const label = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      
      return {
        dateLabel: label,
        bandScore: att.bandScore,
        moduleLabel: att.module.toUpperCase(),
        timeSpentMins: parseFloat((att.timeSpent / 60).toFixed(1)),
        readingScore: att.module === "reading" ? att.bandScore : null,
        listeningScore: att.module === "listening" ? att.bandScore : null,
        writingScore: att.module === "writing" ? att.bandScore : null,
        speakingScore: att.module === "speaking" ? att.bandScore : null,
      };
    });
  };

  const timelineData = getTimelineData();

  // Reset progress history back to default seed data
  const handleResetData = () => {
    if (window.confirm("Are you sure you want to reset all progress logs? This will seed default illustrative practice metrics.")) {
      clearAttempts();
      triggerNotification("Progress database reset successfully!");
    }
  };

  const triggerNotification = (msg: string) => {
    setShowNotification(msg);
    setTimeout(() => setShowNotification(null), 3000);
  };

  // Custom chart tooltips to match dark theme beautifully
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-zinc-950 border border-zinc-800 p-3.5 rounded-2xl shadow-xl space-y-1.5 text-left text-xs font-sans">
          <p className="font-bold text-white mb-1.5">{label}</p>
          {payload.map((pld: any, index: number) => (
            <p key={index} className="flex items-center gap-1.5 font-semibold" style={{ color: pld.color || pld.fill }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: pld.color || pld.fill }} />
              <span className="text-zinc-400 capitalize">{pld.name}:</span>
              <span className="text-white font-mono text-sm">{pld.value}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6 md:space-y-8 pb-12" id="performance-dashboard-container">
      {/* Top Banner section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-indigo-950/40 via-zinc-900/50 to-[#0e0d16] border border-zinc-800/80 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="text-left space-y-1.5 max-w-2xl relative z-10">
          <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="h-4 w-4 animate-pulse" />
            <span>AI Powered Exam Diagnostics</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Interactive Performance Analytics
          </h2>
          <p className="text-xs md:text-sm text-zinc-400 leading-relaxed font-sans">
            Track mock test scores, pacing, and core structural feedback. Practice across reading, listening, writing, and speaking to feed live updates into your preparation timeline.
          </p>
        </div>

        {/* Diagnostic Action Controls */}
        <div className="flex gap-2.5 shrink-0 w-full md:w-auto relative z-10">
          <button
            onClick={handleResetData}
            className="flex-1 md:flex-initial px-4.5 py-2.5 bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 hover:border-zinc-700 text-zinc-300 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5 text-zinc-400" />
            <span>Reset illustrative data</span>
          </button>
        </div>

        {/* Absolute visual mesh backgrounds */}
        <div className="absolute inset-y-0 right-0 w-1/3 bg-radial-gradient from-indigo-500/5 to-transparent pointer-events-none" />
      </div>

      {/* Bento Grid High-Level Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="bento-statistics-grid">
        
        {/* Estimated Overall Band Score widget */}
        <div className="bg-zinc-950 border border-zinc-800/80 rounded-3xl p-6 flex flex-col items-center justify-center text-center space-y-4 relative overflow-hidden group">
          <div className="absolute top-2 right-2">
            <span className="text-[8px] bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-bold px-2 py-0.5 rounded-full">EST. BAND</span>
          </div>

          <div className="relative flex items-center justify-center">
            {/* Double decorative radial glowing circle rings */}
            <div className="absolute inset-0 bg-indigo-500/20 rounded-full blur-xl group-hover:scale-110 transition duration-300" />
            <div className="w-24 h-24 rounded-full border-4 border-indigo-500/15 border-t-indigo-500 border-r-indigo-400 flex flex-col items-center justify-center bg-zinc-900 relative z-10 shadow-lg">
              <span className="text-4xl font-mono font-extrabold text-white">{estimatedBand || "N/A"}</span>
              <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider -mt-1">IELTS Score</span>
            </div>
          </div>

          <div className="space-y-1 z-10 text-center">
            <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Overall Standing</h4>
            <p className="text-[10px] text-zinc-500 max-w-xs font-sans">
              Weighted average score across your completed practice modules
            </p>
          </div>
        </div>

        {/* Weakest and Strongest diagnostics widget */}
        <div className="bg-zinc-950 border border-zinc-800/80 rounded-3xl p-6 flex flex-col justify-between text-left space-y-4 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Focus Analytics</span>
            <Award className="h-4 w-4 text-indigo-400" />
          </div>

          <div className="space-y-3 py-1">
            {/* Strongest */}
            <div className="space-y-1">
              <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider block">Strongest Module</span>
              <div className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${strongestModule.score > 0 ? "bg-emerald-500" : "bg-zinc-700"}`} />
                <span className="text-sm font-bold text-white">{strongestModule.subject}</span>
                {strongestModule.score > 0 && (
                  <span className="text-xs font-mono font-bold text-emerald-400">Band {strongestModule.score}</span>
                )}
              </div>
            </div>

            {/* Weakest */}
            <div className="space-y-1">
              <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider block">Attention Needed</span>
              <div className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${weakestModule.score > 0 ? "bg-rose-500" : "bg-zinc-700"}`} />
                <span className="text-sm font-bold text-white">{weakestModule.subject}</span>
                {weakestModule.score > 0 && (
                  <span className="text-xs font-mono font-bold text-rose-400">Band {weakestModule.score}</span>
                )}
              </div>
            </div>
          </div>

          <div className="text-[10px] text-zinc-500 border-t border-zinc-900 pt-2 flex items-center gap-1 font-sans">
            <Info className="h-3 w-3 text-indigo-400 shrink-0" />
            <span>Aim for balanced preparation to elevate your Band</span>
          </div>
        </div>

        {/* Total Sessions tracked widget */}
        <div className="bg-zinc-950 border border-zinc-800/80 rounded-3xl p-6 flex flex-col justify-between text-left space-y-4 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Practice Volume</span>
            <Flame className="h-4.5 w-4.5 text-amber-500 animate-pulse" />
          </div>

          <div className="space-y-1.5 py-1">
            <div className="text-4xl font-mono font-extrabold text-white">
              {attempts.length}
            </div>
            <p className="text-xs font-bold text-zinc-300">Completed Mock Sessions</p>
          </div>

          <div className="text-[10px] text-zinc-500 border-t border-zinc-900 pt-2 font-sans">
            <span>Last practiced: {attempts.length > 0 ? new Date(attempts[attempts.length - 1].timestamp).toLocaleDateString() : "Never"}</span>
          </div>
        </div>

        {/* Total Hours practiced widget */}
        <div className="bg-zinc-950 border border-zinc-800/80 rounded-3xl p-6 flex flex-col justify-between text-left space-y-4 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Time Investment</span>
            <Clock className="h-4.5 w-4.5 text-sky-400" />
          </div>

          <div className="space-y-1.5 py-1">
            <div className="text-4xl font-mono font-extrabold text-white">
              {formatTotalTime(totalSeconds)}
            </div>
            <p className="text-xs font-bold text-zinc-300">Total Clock Duration</p>
          </div>

          <div className="text-[10px] text-zinc-500 border-t border-zinc-900 pt-2 flex items-center gap-1 font-sans">
            <Zap className="h-3.5 w-3.5 text-amber-500" />
            <span>Continuous background tracking active</span>
          </div>
        </div>

      </div>

      {/* Daily Study Goals circular progress & target setter */}
      <DailyStudyGoals attempts={attempts} />

      {/* Main Charts Stage Panel */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-3xl overflow-hidden" id="dashboard-charts-panel">
        
        {/* Chart Header and Selectors */}
        <div className="border-b border-zinc-900 px-6 py-4 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 bg-[#0a0a0a]">
          <div className="text-left">
            <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Progress Diagnostics Visualization</h3>
            <p className="text-[10px] text-zinc-500 mt-0.5">Toggle analytics views to audit score trajectory, speed, and competencies</p>
          </div>

          {/* Selector pills */}
          <div className="flex bg-zinc-900 p-1 rounded-xl border border-zinc-850 self-start sm:self-auto">
            <button
              onClick={() => setActiveChartTab("trends")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                activeChartTab === "trends"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Score Trends</span>
            </button>
            <button
              onClick={() => setActiveChartTab("modules")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                activeChartTab === "modules"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <Activity className="h-3.5 w-3.5" />
              <span>Competencies</span>
            </button>
            <button
              onClick={() => setActiveChartTab("timing")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                activeChartTab === "timing"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Pacing</span>
            </button>
          </div>
        </div>

        {/* Interactive Charts Stage */}
        <div className="p-6 h-[320px] md:h-[380px] w-full flex items-center justify-center">
          {attempts.length === 0 ? (
            <div className="text-center space-y-2 text-zinc-500 font-sans">
              <TrendingUp className="h-10 w-10 mx-auto text-zinc-700 animate-pulse" />
              <p className="text-sm font-semibold">No practice attempts recorded yet.</p>
              <p className="text-xs">Practice listening, reading, writing, or speaking to begin recording live diagnostics.</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              {activeChartTab === "trends" ? (
                // 1. Line Chart showing chronological score improvements per section
                <LineChart data={timelineData} margin={{ top: 15, right: 10, left: -25, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#18181b" />
                  <XAxis 
                    dataKey="dateLabel" 
                    stroke="#52525b" 
                    fontSize={10} 
                    fontWeight={500}
                    tickLine={false} 
                  />
                  <YAxis 
                    domain={[1.0, 9.0]} 
                    stroke="#52525b" 
                    fontSize={10} 
                    fontWeight={500}
                    tickCount={9}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36} 
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ fontSize: 11, fontWeight: 600, paddingTop: 10 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="readingScore" 
                    name="Reading" 
                    stroke={getModuleConfig("reading").hex} 
                    strokeWidth={2.5}
                    activeDot={{ r: 6 }} 
                    connectNulls
                  />
                  <Line 
                    type="monotone" 
                    dataKey="listeningScore" 
                    name="Listening" 
                    stroke={getModuleConfig("listening").hex} 
                    strokeWidth={2.5}
                    activeDot={{ r: 6 }}
                    connectNulls
                  />
                  <Line 
                    type="monotone" 
                    dataKey="writingScore" 
                    name="Writing" 
                    stroke={getModuleConfig("writing").hex} 
                    strokeWidth={2.5}
                    activeDot={{ r: 6 }}
                    connectNulls
                  />
                  <Line 
                    type="monotone" 
                    dataKey="speakingScore" 
                    name="Speaking" 
                    stroke={getModuleConfig("speaking").hex} 
                    strokeWidth={2.5}
                    activeDot={{ r: 6 }}
                    connectNulls
                  />
                </LineChart>
              ) : activeChartTab === "modules" ? (
                // 2. Radar/Polar chart showing competencies score comparison
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={moduleAverages}>
                  <PolarGrid stroke="#18181b" />
                  <PolarAngleAxis dataKey="subject" stroke="#a1a1aa" fontSize={11} fontWeight={600} />
                  <PolarRadiusAxis angle={45} domain={[0, 9.0]} stroke="#52525b" tickCount={5} fontSize={9} />
                  <Radar 
                    name="Average Band" 
                    dataKey="score" 
                    stroke="#818cf8" 
                    fill="#818cf8" 
                    fillOpacity={0.2} 
                  />
                  <Tooltip content={<CustomTooltip />} />
                </RadarChart>
              ) : (
                // 3. Area Chart mapping time spent trends showing increased pacing
                <AreaChart data={timelineData} margin={{ top: 15, right: 10, left: -25, bottom: 5 }}>
                  <defs>
                    <linearGradient id="colorTime" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#18181b" />
                  <XAxis 
                    dataKey="dateLabel" 
                    stroke="#52525b" 
                    fontSize={10} 
                    fontWeight={500}
                    tickLine={false} 
                  />
                  <YAxis 
                    stroke="#52525b" 
                    fontSize={10} 
                    fontWeight={500}
                    tickLine={false}
                    label={{ value: 'Minutes spent', angle: -90, position: 'insideLeft', offset: 10, fill: '#71717a', fontSize: 10, fontWeight: 600 }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area 
                    type="monotone" 
                    dataKey="timeSpentMins" 
                    name="Minutes Spent" 
                    stroke="#38bdf8" 
                    fillOpacity={1} 
                    fill="url(#colorTime)" 
                    strokeWidth={2}
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Achievement and Badges motivation system */}
      <AchievementSystem attempts={attempts} />

      {/* Recent History log table with filter */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-3xl overflow-hidden" id="recent-practice-history-table">
        
        {/* Table Header and filter */}
        <div className="border-b border-zinc-900 px-6 py-4 bg-[#0a0a0a] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="text-left">
            <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Practice Sessions Logs</h3>
            <p className="text-[10px] text-zinc-500 mt-0.5">Chronological record of mock evaluations, transcripts, and scores</p>
          </div>

          {/* Module Filter */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-zinc-500 uppercase">Filter module:</span>
            <select
              value={selectedModuleFilter}
              onChange={(e) => setSelectedModuleFilter(e.target.value)}
              className="bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-1.5 text-xs font-semibold text-zinc-300 focus:outline-hidden focus:border-indigo-500 cursor-pointer"
            >
              <option value="all">All Modules</option>
              <option value="reading">Reading</option>
              <option value="listening">Listening</option>
              <option value="writing">Writing</option>
              <option value="speaking">Speaking</option>
            </select>
          </div>
        </div>

        {/* Log Entries */}
        <div className="divide-y divide-zinc-900/80 max-h-[380px] overflow-y-auto scrollbar-thin">
          {filteredAttempts.length === 0 ? (
            <div className="p-12 text-center text-zinc-500 font-sans space-y-1">
              <Calendar className="h-8 w-8 mx-auto text-zinc-800" />
              <p className="text-xs font-bold text-zinc-400">No matching attempts found.</p>
              <p className="text-[10px]">Change your filter category or run a practice session.</p>
            </div>
          ) : (
            filteredAttempts.map((att) => {
              const cfg = getModuleConfig(att.module);
              const Icon = cfg.icon;
              const date = new Date(att.timestamp);
              const formattedDate = date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
              const formattedTime = date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

              // Format single session time
              const mins = Math.floor(att.timeSpent / 60);
              const secs = att.timeSpent % 60;
              const sessionTimeStr = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;

              return (
                <div key={att.id} className="p-4.5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-zinc-900/10 transition">
                  <div className="flex items-start gap-3.5 text-left flex-1 min-w-0">
                    <div className={`p-2.5 rounded-2xl ${cfg.bg} border ${cfg.border} text-zinc-100 mt-1 shrink-0`}>
                      <Icon className={`h-4.5 w-4.5 ${cfg.color}`} />
                    </div>
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${cfg.bg} ${cfg.color} border ${cfg.border}`}>
                          {cfg.label}
                        </span>
                        <span className="text-[10px] text-zinc-500 font-medium flex items-center gap-1 font-sans">
                          <Calendar className="h-3 w-3" />
                          {formattedDate} at {formattedTime}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-white truncate pr-4">
                        {att.title}
                      </h4>
                    </div>
                  </div>

                  {/* Score details */}
                  <div className="flex items-center gap-4 self-end sm:self-auto shrink-0">
                    <div className="text-right space-y-0.5">
                      <span className="text-[10px] text-zinc-500 block font-sans">Duration</span>
                      <span className="text-xs font-mono font-bold text-zinc-300">{sessionTimeStr}</span>
                    </div>

                    <div className="h-8 w-px bg-zinc-900" />

                    <div className="text-right space-y-0.5 min-w-[70px]">
                      <span className="text-[10px] text-zinc-500 block font-sans">Mock Score</span>
                      <div className="flex items-baseline justify-end gap-1.5">
                        <span className="text-sm font-mono font-extrabold text-white">Band {att.bandScore}</span>
                        {att.module !== "writing" && att.module !== "speaking" && att.maxScore > 0 && (
                          <span className="text-[10px] font-mono text-zinc-500">({att.score}/{att.maxScore})</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Floating alert notifications */}
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.95 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-indigo-600 text-white font-bold text-xs px-5 py-3 rounded-2xl shadow-xl border border-indigo-500 tracking-wide z-50 flex items-center gap-2"
          >
            <Sparkles className="h-4 w-4" />
            <span>{showNotification}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
