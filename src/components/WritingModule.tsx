import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { PenTool, CheckCircle, AlertTriangle, Sparkles, Send, Trash, FileText, ChevronRight, BookOpen, Clock, Award, Eye, EyeOff, HelpCircle, X, Upload } from "lucide-react";
import { SAMPLE_WRITING_PROMPTS } from "../data";
import { SavedEssay, WritingEvaluation } from "../types";
import { saveAttempt } from "../lib/performance";
import { exportWritingSessionToPDF } from "../lib/pdfExport";
import { WRITING_MODEL_ANSWERS } from "../data/modelAnswers";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";

const HIGHER_EDUCATION_DATA = [
  { country: "UK", "Year 2000": 26, "Year 2015": 48 },
  { country: "USA", "Year 2000": 38, "Year 2015": 46 },
  { country: "Germany", "Year 2000": 22, "Year 2015": 30 },
  { country: "S. Korea", "Year 2000": 37, "Year 2015": 69 },
  { country: "Japan", "Year 2000": 48, "Year 2015": 59 }
];

export default function WritingModule() {
  const [selectedPromptId, setSelectedPromptId] = useState<string>(SAMPLE_WRITING_PROMPTS[0].id);
  const [currentPromptText, setCurrentPromptText] = useState<string>(SAMPLE_WRITING_PROMPTS[0].promptText);
  const [essayText, setEssayText] = useState<string>("");
  const [savedEssays, setSavedEssays] = useState<SavedEssay[]>([]);
  const [activeEvaluation, setActiveEvaluation] = useState<WritingEvaluation | null>(null);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [activeEditorTab, setActiveEditorTab] = useState<"edit" | "feedback">("edit");
  const [customPromptText, setCustomPromptText] = useState<string>("");
  const [customImage, setCustomImage] = useState<string | null>(null);
  const [showCustomPromptModal, setShowCustomPromptModal] = useState<boolean>(false);
  const [showModelAnswers, setShowModelAnswers] = useState<boolean>(false);
  const [selectedModelBand, setSelectedModelBand] = useState<"high" | "medium">("high");

  // AI Topic Generator States
  const [isGeneratingTopic, setIsGeneratingTopic] = useState<boolean>(false);
  const [aiTaskType, setAiTaskType] = useState<string>("Task 2");
  const [aiTheme, setAiTheme] = useState<string>("any topic");

  // Load essays from localStorage on mount
  useEffect(() => {
    const raw = localStorage.getItem("ielts_saved_essays");
    if (raw) {
      try {
        setSavedEssays(JSON.parse(raw));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Sync saved essays to localStorage
  const saveToLocalStorage = (list: SavedEssay[]) => {
    setSavedEssays(list);
    localStorage.setItem("ielts_saved_essays", JSON.stringify(list));
  };

  // Change sample prompt
  const handlePromptChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedPromptId(val);
    setShowModelAnswers(false);
    const found = SAMPLE_WRITING_PROMPTS.find(p => p.id === val);
    if (found) {
      setCurrentPromptText(found.promptText);
      setEssayText("");
      setActiveEvaluation(null);
      setActiveEditorTab("edit");
      setCustomImage(null);
    }
  };

  // Setup Custom Prompt
  const handleCustomPromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPromptText.trim()) return;
    setCurrentPromptText(customPromptText);
    setSelectedPromptId("custom");
    setShowModelAnswers(false);
    setEssayText("");
    setActiveEvaluation(null);
    setActiveEditorTab("edit");
    setShowCustomPromptModal(false);
  };

  // Generate a prompt dynamically with AI
  const handleGenerateAITopic = async () => {
    setIsGeneratingTopic(true);
    try {
      const response = await fetch("/api/ielts/generate-writing-topic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ taskType: aiTaskType, theme: aiTheme }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate AI writing topic.");
      }

      const data = await response.json();
      setCurrentPromptText(data.promptText);
      setSelectedPromptId("custom");
      setCustomPromptText(data.promptText);
      setCustomImage(null); // Clear previous images for new AI topic
      setEssayText("");
      setActiveEvaluation(null);
      setActiveEditorTab("edit");
      setShowCustomPromptModal(false);
    } catch (err: any) {
      alert("AI Topic Generation Error: " + err.message);
    } finally {
      setIsGeneratingTopic(false);
    }
  };

  // Handler for custom image uploads
  const handleImageUploadChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCustomImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Active word and character counts
  const wordCount = essayText.trim() ? essayText.trim().split(/\s+/).length : 0;
  const charCount = essayText.length;

  // Submit essay for AI evaluation
  const handleEvaluateEssay = async () => {
    if (wordCount < 30) {
      alert("Please write at least 30 words before requesting an AI evaluation.");
      return;
    }

    setIsEvaluating(true);
    setActiveEvaluation(null);
    try {
      const response = await fetch("/api/ielts/evaluate-writing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          promptText: currentPromptText,
          essayText: essayText,
          image: selectedPromptId === "custom" ? customImage : null
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to evaluate essay.");
      }

      const data: WritingEvaluation = await response.json();
      setActiveEvaluation(data);
      setActiveEditorTab("feedback");

      // Save to local histories automatically
      const newEssay: SavedEssay = {
        id: Date.now().toString(),
        prompt: currentPromptText,
        content: essayText,
        wordCount: wordCount,
        savedAt: new Date().toLocaleDateString() + " " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        evaluation: data
      };

      const updated = [newEssay, ...savedEssays];
      saveToLocalStorage(updated);
      
      // Save attempt to global performance diagnostics
      saveAttempt("writing", currentPromptText, data.overallBand, 9.0, data.overallBand, 2400);
    } catch (err: any) {
      alert("Evaluation Error: " + err.message);
    } finally {
      setIsEvaluating(false);
    }
  };

  // Save manual draft essay without evaluating
  const handleSaveDraft = () => {
    if (!essayText.trim()) {
      alert("Cannot save empty essay.");
      return;
    }

    const newEssay: SavedEssay = {
      id: Date.now().toString(),
      prompt: currentPromptText,
      content: essayText,
      wordCount: wordCount,
      savedAt: new Date().toLocaleDateString() + " " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updated = [newEssay, ...savedEssays];
    saveToLocalStorage(updated);
    alert("Draft Saved successfully! You can find it under 'Saved Essays History'.");
  };

  // Load a historic essay back into the editor
  const handleLoadHistoricEssay = (essay: SavedEssay) => {
    setCurrentPromptText(essay.prompt);
    setEssayText(essay.content);
    setSelectedPromptId("custom");
    if (essay.evaluation) {
      setActiveEvaluation(essay.evaluation);
      setActiveEditorTab("feedback");
    } else {
      setActiveEvaluation(null);
      setActiveEditorTab("edit");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete a saved essay from history
  const handleDeleteEssay = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Delete this essay?")) {
      const filtered = savedEssays.filter(item => item.id !== id);
      saveToLocalStorage(filtered);
    }
  };

  return (
    <div className="space-y-6" id="writing-container">
      {/* Action Header bar */}
      <div className="bg-[#0d0d0d] border border-zinc-800 rounded-2xl p-4 md:p-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <PenTool className="h-6 w-6 text-indigo-400" id="writing-icon" />
          <div className="text-left">
            <h2 className="text-lg font-bold text-white leading-snug">Academic Writing Practice</h2>
            <p className="text-xs text-zinc-400">Task 1 Report and Task 2 Argumentative Essays</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
          <button
            onClick={() => setShowCustomPromptModal(true)}
            className="px-3.5 py-2 text-xs font-semibold bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 rounded-xl transition duration-200 flex items-center gap-1.5 cursor-pointer border border-indigo-500/40"
            id="add-custom-prompt"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Custom Prompt
          </button>
        </div>
      </div>

      {/* Choice Buttons for Writing Tasks & Questions */}
      <div className="bg-[#0d0d0d] border border-zinc-800 rounded-2xl p-5 text-left space-y-3.5">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Select Writing Task & Question:</h4>
          {selectedPromptId === "custom" && (
            <span className="text-[10px] bg-indigo-500/15 text-indigo-400 border border-indigo-500/20 px-2.5 py-0.5 rounded-full font-bold">
              Custom Prompt Active
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {SAMPLE_WRITING_PROMPTS.map((item, idx) => {
            const isSelected = selectedPromptId === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setSelectedPromptId(item.id);
                  setShowModelAnswers(false);
                  setCurrentPromptText(item.promptText);
                  setEssayText("");
                  setActiveEvaluation(null);
                  setActiveEditorTab("edit");
                }}
                className={`px-4 py-3.5 text-xs text-left font-bold rounded-xl border transition duration-150 flex items-center gap-3 cursor-pointer ${
                  isSelected
                    ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-950/30"
                    : "bg-zinc-950/60 text-zinc-400 border-zinc-850 hover:text-zinc-200 hover:bg-zinc-900"
                }`}
              >
                <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-mono font-bold ${
                  isSelected ? "bg-indigo-700 text-white" : "bg-zinc-900 text-zinc-500"
                }`}>
                  W{idx + 1}
                </div>
                <div className="truncate">
                  <p className={`truncate font-bold ${isSelected ? "text-white" : "text-zinc-300"}`}>{item.title}</p>
                  <p className="text-[10px] text-zinc-500 font-normal mt-0.5">IELTS Writing format</p>
                </div>
              </button>
            );
          })}
          {selectedPromptId === "custom" && (
            <div className="px-4 py-3.5 text-xs text-left font-bold rounded-xl border bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-950/30 flex items-center gap-3">
              <div className="w-6 h-6 rounded-lg bg-indigo-700 text-white flex items-center justify-center text-[10px] font-mono font-bold">
                ✍️
              </div>
              <div className="truncate">
                <p className="truncate font-bold text-white">Custom Task</p>
                <p className="text-[10px] text-indigo-200 font-normal mt-0.5">User customized topic</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main split work screen */}
      <div className="flex flex-col md:flex-row gap-6 w-full">
        {/* Left Side: Prompt & Work Area */}
        <div className="w-full md:w-[48%] shrink-0 min-w-0 space-y-6 flex flex-col">
          {/* Prompt Card */}
          <div className="bg-[#0d0d0d] border border-zinc-800 rounded-3xl p-6 shadow-xs text-left space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
              <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full w-fit">Writing Task Question</span>
              {selectedPromptId !== "custom" && (
                <button
                  onClick={() => setShowModelAnswers(!showModelAnswers)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer border ${
                    showModelAnswers
                      ? "bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-950/40"
                      : "bg-zinc-900 border-zinc-800 text-indigo-400 hover:text-indigo-300 hover:bg-zinc-850"
                  }`}
                  id="toggle-model-answers-btn"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  {showModelAnswers ? "Hide Model Answers" : "💡 View Model Answers (Band 6.5 vs 8.5+)"}
                </button>
              )}
            </div>
            <div className="text-sm md:text-base leading-relaxed text-zinc-300 font-medium bg-zinc-950 p-4 border border-zinc-900 rounded-2xl break-words whitespace-pre-wrap">
              {currentPromptText}
            </div>

            {/* Academic Task 1 Bar Chart (Higher Education Completion Rates) */}
            {selectedPromptId === "writing-3" && (
              <div className="bg-zinc-950 border border-zinc-850 rounded-2xl p-4 space-y-4">
                <div className="text-center">
                  <h5 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Higher Education Completion Rates (%)</h5>
                  <p className="text-[10px] text-zinc-400 mt-0.5">Percentage of young adults (25-34) completing higher education</p>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={HIGHER_EDUCATION_DATA}
                      margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" vertical={false} />
                      <XAxis 
                        dataKey="country" 
                        stroke="#8f939e" 
                        fontSize={11} 
                        tickLine={false} 
                      />
                      <YAxis 
                        stroke="#8f939e" 
                        fontSize={11} 
                        tickLine={false} 
                        domain={[0, 80]}
                        tickFormatter={(v) => `${v}%`}
                      />
                      <Tooltip
                        contentStyle={{ backgroundColor: "#09090b", borderColor: "#27272a", borderRadius: "12px" }}
                        labelStyle={{ fontWeight: "bold", color: "#f4f4f5", fontSize: "12px" }}
                        itemStyle={{ fontSize: "11px" }}
                      />
                      <Legend 
                        wrapperStyle={{ fontSize: "10px", paddingTop: "10px" }}
                      />
                      <Bar dataKey="Year 2000" fill="#6366f1" radius={[4, 4, 0, 0]} name="Year 2000" />
                      <Bar dataKey="Year 2015" fill="#a855f7" radius={[4, 4, 0, 0]} name="Year 2015" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* User Custom Image Upload Display (For visual analysis prompts) */}
            {selectedPromptId === "custom" && customImage && (
              <div className="bg-zinc-950 border border-zinc-850 rounded-2xl p-4 space-y-2 relative">
                <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
                  <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-indigo-400" />
                    Attached custom diagram / chart visual-aid
                  </span>
                  <button 
                    onClick={() => setCustomImage(null)}
                    className="px-2 py-1 hover:bg-rose-500/10 text-zinc-500 hover:text-rose-400 rounded-lg transition text-[10px] border border-zinc-850 hover:border-rose-500/20 flex items-center gap-1 cursor-pointer"
                  >
                    <Trash className="h-3 w-3" />
                    Remove Image
                  </button>
                </div>
                <div className="flex justify-center bg-zinc-900/40 p-2 rounded-xl overflow-hidden max-h-72">
                  <img 
                    src={customImage} 
                    alt="Custom visual prompt analysis aid" 
                    referrerPolicy="no-referrer"
                    className="max-h-64 object-contain rounded-lg"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Model Answers Comparative Panel */}
          <AnimatePresence>
            {showModelAnswers && selectedPromptId !== "custom" && WRITING_MODEL_ANSWERS[selectedPromptId] && (() => {
              const currentAnswers = WRITING_MODEL_ANSWERS[selectedPromptId];
              const selectedAnswer = selectedModelBand === "high" ? currentAnswers.bandHigh : currentAnswers.bandMedium;

              return (
                <motion.div
                  initial={{ opacity: 0, y: -10, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: "auto" }}
                  exit={{ opacity: 0, y: -10, height: 0 }}
                  transition={{ duration: 0.25 }}
                  className="bg-[#0d0d0d] border border-indigo-950/60 rounded-3xl p-6 text-left space-y-6 overflow-hidden shadow-2xl"
                  id="model-answers-panel"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800/80 pb-4">
                    <div>
                      <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                        <Award className="h-5 w-5 text-indigo-400" />
                        Model Answer Comparison
                      </h3>
                      <p className="text-xs text-zinc-400 mt-1">
                        Compare a Band 6.5 satisfactory response with a Band 8.5+ expert essay side-by-side.
                      </p>
                    </div>

                    {/* Band Selection Toggle */}
                    <div className="flex bg-zinc-900 p-1 rounded-xl border border-zinc-800 w-fit shrink-0">
                      <button
                        onClick={() => setSelectedModelBand("high")}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
                          selectedModelBand === "high"
                            ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/40"
                            : "text-zinc-400 hover:text-zinc-200"
                        }`}
                      >
                        <Award className="h-3.5 w-3.5" />
                        Band 8.5+ Expert
                      </button>
                      <button
                        onClick={() => setSelectedModelBand("medium")}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
                          selectedModelBand === "medium"
                            ? "bg-zinc-800 text-zinc-200 shadow-xs"
                            : "text-zinc-400 hover:text-zinc-200"
                        }`}
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        Band 6.5 Satisfactory
                      </button>
                    </div>
                  </div>

                  {/* Essay Display */}
                  <div className="space-y-2.5">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                        Sample Response (Band {selectedAnswer.band.toFixed(1)})
                      </span>
                      <span className="text-[10px] font-mono text-zinc-500">
                        Words: {selectedAnswer.essay.split(/\s+/).length}
                      </span>
                    </div>
                    <div className="bg-zinc-950/70 p-5 rounded-2xl border border-zinc-900 text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap select-text max-h-[300px] overflow-y-auto">
                      {selectedAnswer.essay}
                    </div>
                  </div>

                  {/* Comparative Tips and Pro Examiner Insights */}
                  <div className="bg-indigo-500/5 border border-indigo-500/10 rounded-2xl p-4 flex gap-3 items-start text-xs">
                    <HelpCircle className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <span className="font-bold text-indigo-300 block">Pro Examiner Tip</span>
                      <p className="text-zinc-400 leading-relaxed">{currentAnswers.comparisonInsight}</p>
                    </div>
                  </div>

                  {/* Key Highlights / Interactive Upgrades */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                      Interactive Examiner Highlights & Lexical Upgrades
                    </h4>
                    <div className="flex flex-col gap-3.5">
                      {selectedAnswer.keyHighlights.map((hl, idx) => (
                        <div key={idx} className="bg-zinc-950 border border-zinc-900 hover:border-zinc-800 transition rounded-xl p-3.5 text-xs space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="font-mono font-bold text-zinc-400 text-[10px]">Upgrade Highlight #{idx + 1}</span>
                            <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-md ${
                              hl.type === "lexical" 
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                                : hl.type === "grammar"
                                ? "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                                : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                            }`}>
                              {hl.type === "lexical" ? "LEXICAL RESOURCE" : hl.type === "grammar" ? "GRAMMAR RANGE" : "COHERENCE & FLOW"}
                            </span>
                          </div>
                          <p className="text-zinc-200 font-bold">"{hl.phrase}"</p>
                          <p className="text-[11px] text-zinc-400 leading-normal">{hl.commentary}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Examiner Criterion Notes */}
                  <div className="space-y-3 pt-4 border-t border-zinc-800/60">
                    <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Examiner Assessment Rubric Breakdown</h4>
                    <div className="flex flex-col gap-3">
                      {selectedAnswer.examinerNotes.map((note, idx) => {
                        const splitPoint = note.indexOf(":");
                        const title = splitPoint !== -1 ? note.substring(0, splitPoint) : "Assessment";
                        const desc = splitPoint !== -1 ? note.substring(splitPoint + 1) : note;
                        return (
                          <div key={idx} className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-900 text-xs space-y-1">
                            <span className="font-extrabold text-indigo-400 block uppercase tracking-wide text-[10px]">{title}</span>
                            <span className="text-zinc-300 leading-relaxed block">{desc.trim()}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              );
            })()}
          </AnimatePresence>

          {/* Editor Card */}
          <div className="bg-[#0d0d0d] border border-zinc-800 rounded-3xl shadow-xs overflow-hidden flex flex-col flex-1">
            <div className="border-b border-zinc-800 px-6 py-4 bg-zinc-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-zinc-400 tracking-wider uppercase mr-2">Your Essay Response</span>
                {activeEvaluation && (
                  <div className="flex bg-zinc-950 p-0.5 rounded-lg border border-zinc-850">
                    <button
                      onClick={() => setActiveEditorTab("edit")}
                      className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-all cursor-pointer ${
                        activeEditorTab === "edit"
                          ? "bg-zinc-800 text-white"
                          : "text-zinc-500 hover:text-zinc-300"
                      }`}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setActiveEditorTab("feedback")}
                      className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-all flex items-center gap-1 cursor-pointer ${
                        activeEditorTab === "feedback"
                          ? "bg-indigo-600/90 text-white"
                          : "text-zinc-500 hover:text-zinc-300"
                      }`}
                    >
                      <Sparkles className="h-3 w-3 text-indigo-300" />
                      Highlights
                    </button>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-3 text-xs text-zinc-500 font-mono">
                <span className={`px-2 py-0.5 rounded-sm ${wordCount >= 250 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold' : 'bg-zinc-900 text-zinc-400'}`}>
                  Words: {wordCount} {wordCount < 250 && <span className="text-[10px] text-zinc-500 font-normal">(Target: 250+)</span>}
                </span>
                <span>Chars: {charCount}</span>
              </div>
            </div>

            {activeEditorTab === "feedback" && activeEvaluation ? (
              <div className="bg-[#0d0d0d] p-6 md:p-8 flex-1 min-h-[350px] md:min-h-[420px] text-sm md:text-base text-zinc-200 leading-relaxed font-normal overflow-y-auto whitespace-pre-wrap text-left select-text">
                {renderHighlightedEssay(essayText, activeEvaluation.grammarCorrections)}
              </div>
            ) : (
              <textarea
                value={essayText}
                onChange={(e) => {
                  setEssayText(e.target.value);
                  // If they modify the text, we can reset back to edit tab or just let them edit
                }}
                placeholder="Structure your introduction, body paragraphs, and a comprehensive conclusion. Write your essay response here..."
                className="bg-[#0d0d0d] p-6 md:p-8 flex-1 min-h-[350px] md:min-h-[420px] text-sm md:text-base text-zinc-200 placeholder-zinc-600 leading-relaxed focus:outline-hidden resize-none font-normal"
                disabled={isEvaluating}
              />
            )}

            <div className="border-t border-zinc-800 px-6 py-4 bg-zinc-900/40 flex flex-wrap justify-between items-center gap-3">
              <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                <Clock className="h-3.5 w-3.5 text-zinc-500" />
                <span>Recommended timing: 40 mins</span>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => exportWritingSessionToPDF(currentPromptText, essayText, activeEvaluation)}
                  disabled={!essayText.trim() || isEvaluating}
                  className="px-4 py-2 text-xs font-bold bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 disabled:opacity-40 disabled:hover:bg-indigo-600/10 disabled:cursor-not-allowed rounded-xl transition duration-150 cursor-pointer flex items-center gap-1.5"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Export PDF
                </button>
                <button
                  onClick={handleSaveDraft}
                  className="px-4 py-2 text-xs font-bold bg-zinc-800 hover:bg-zinc-700 border border-zinc-700/60 text-zinc-200 rounded-xl transition duration-150 cursor-pointer flex items-center gap-1.5"
                >
                  <FileText className="h-3.5 w-3.5" />
                  Save Draft
                </button>
                <button
                  onClick={handleEvaluateEssay}
                  disabled={isEvaluating}
                  className="px-5 py-2 text-xs font-extrabold bg-indigo-600 hover:bg-indigo-700 border border-indigo-500 disabled:bg-indigo-900 disabled:text-zinc-500 text-white rounded-xl shadow-lg shadow-indigo-950/20 transition duration-150 flex items-center gap-1.5 cursor-pointer"
                >
                  {isEvaluating ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Evaluating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      AI Evaluate Essay
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: AI Evaluation Results or History */}
        <div className="w-full md:flex-1 min-w-0 space-y-6">
          {/* Active Evaluation Panel */}
          <AnimatePresence mode="wait">
            {isEvaluating && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="bg-[#0d0d0d] border border-zinc-800 rounded-3xl p-8 text-center space-y-4 shadow-xs"
              >
                <div className="relative w-16 h-16 mx-auto">
                  <div className="absolute inset-0 border-4 border-zinc-800 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-t-indigo-500 rounded-full animate-spin"></div>
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-white">IELTS Writing Coach is Reviewing...</h3>
                  <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                    Scanning Grammatical Accuracy, Coherence & Cohesion, Lexical Resource, and Task Achievement.
                  </p>
                </div>
              </motion.div>
            )}

            {!isEvaluating && activeEvaluation && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-[#0d0d0d] border border-zinc-800 rounded-3xl shadow-xl overflow-hidden text-left"
              >
                {/* Band Score Header */}
                <div className="bg-gradient-to-r from-zinc-950 to-indigo-950/40 p-6 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">AI Evaluation Results</span>
                    <h3 className="text-base font-bold text-white mt-1">Official Band Descriptor Report</h3>
                    <button
                      onClick={() => exportWritingSessionToPDF(currentPromptText, essayText, activeEvaluation)}
                      className="mt-2.5 text-[11px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 bg-indigo-500/10 hover:bg-indigo-500/15 border border-indigo-500/20 px-3 py-1.5 rounded-lg transition duration-150 cursor-pointer"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Export Report PDF
                    </button>
                  </div>
                  <div className="text-center bg-indigo-600/10 px-4 py-2.5 rounded-2xl border border-indigo-500/20 self-start sm:self-center">
                    <span className="text-2xl font-extrabold text-indigo-400">{activeEvaluation.overallBand.toFixed(1)}</span>
                    <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider mt-0.5">Band Score</p>
                  </div>
                </div>

                {/* Score Breakdowns */}
                <div className="p-6 space-y-5">
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-zinc-400 tracking-wider uppercase">Criterion Scores</h4>
                    <div className="space-y-2 text-xs">
                      {[
                        { label: "Task Achievement", score: activeEvaluation.criteriaScores.taskAchievement },
                        { label: "Coherence & Cohesion", score: activeEvaluation.criteriaScores.coherenceCohesion },
                        { label: "Lexical Resource (Vocab)", score: activeEvaluation.criteriaScores.lexicalResource },
                        { label: "Grammar Accuracy", score: activeEvaluation.criteriaScores.grammarAccuracy }
                      ].map(item => (
                        <div key={item.label} className="space-y-1">
                          <div className="flex justify-between text-[11px] font-semibold">
                            <span className="text-zinc-300">{item.label}</span>
                            <span className="text-indigo-400">{item.score.toFixed(1)} / 9.0</span>
                          </div>
                          <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${(item.score / 9) * 100}%` }}></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* General Feedback */}
                  <div className="space-y-2 pt-3 border-t border-zinc-800">
                    <h4 className="text-xs font-bold text-zinc-400 tracking-wider uppercase">General Performance</h4>
                    <p className="text-xs leading-relaxed text-zinc-300">{activeEvaluation.generalFeedback}</p>
                  </div>

                  {/* Strengths & Weaknesses */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-zinc-800">
                    <div className="space-y-2">
                      <h4 className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                        <CheckCircle className="h-3.5 w-3.5 shrink-0" /> Strengths
                      </h4>
                      <ul className="text-xs space-y-1.5 text-zinc-300">
                        {activeEvaluation.strengths.map((s, idx) => (
                          <li key={idx} className="flex gap-1 items-start leading-relaxed">
                            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-emerald-400 mt-0.5" />
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-[11px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" /> Focus Areas
                      </h4>
                      <ul className="text-xs space-y-1.5 text-zinc-300">
                        {activeEvaluation.weaknesses.map((w, idx) => (
                          <li key={idx} className="flex gap-1 items-start leading-relaxed">
                            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-amber-400 mt-0.5" />
                            <span>{w}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Grammar Corrections */}
                  {activeEvaluation.grammarCorrections && activeEvaluation.grammarCorrections.length > 0 && (
                    <div className="space-y-3 pt-4 border-t border-zinc-800">
                      <h4 className="text-xs font-bold text-zinc-400 tracking-wider uppercase">Suggested Grammar Corrections</h4>
                      <div className="space-y-2.5">
                        {activeEvaluation.grammarCorrections.slice(0, 3).map((item, idx) => (
                          <div key={idx} className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs space-y-1.5">
                            <p className="text-rose-400 line-through text-[11px] leading-relaxed">"{item.original}"</p>
                            <p className="text-emerald-400 font-semibold leading-relaxed">✓ "{item.corrected}"</p>
                            <p className="text-[10px] text-zinc-500 italic font-normal leading-normal">{item.explanation}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Vocabulary Enhancements */}
                  {activeEvaluation.vocabularySuggestions && activeEvaluation.vocabularySuggestions.length > 0 && (
                    <div className="space-y-3 pt-4 border-t border-zinc-800">
                      <h4 className="text-xs font-bold text-zinc-400 tracking-wider uppercase">Vocabulary Upgrades</h4>
                      <div className="space-y-2.5">
                        {activeEvaluation.vocabularySuggestions.slice(0, 3).map((item, idx) => (
                          <div key={idx} className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs space-y-1.5">
                            <div className="flex justify-between items-center">
                              <span className="font-semibold text-zinc-300">Used: "{item.word}"</span>
                              <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded-sm">Enhancement</span>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {item.suggestions.map(s => (
                                <span key={s} className="px-2 py-0.5 bg-indigo-500/10 border border-indigo-500/20 rounded-md font-bold text-indigo-400 text-[10px]">
                                  {s}
                                </span>
                              ))}
                            </div>
                            <p className="text-[10px] text-zinc-500 italic leading-normal">{item.explanation}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* History Panel */}
          <div className="bg-[#0d0d0d] border border-zinc-800 rounded-3xl p-6 shadow-xs text-left space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-white tracking-wide uppercase">Essay History</h3>
              <span className="text-xs bg-zinc-800 text-zinc-300 font-bold px-2.5 py-0.5 rounded-full">
                {savedEssays.length} Saved
              </span>
            </div>

            {savedEssays.length === 0 ? (
              <div className="py-10 text-center space-y-2 text-zinc-500 border-2 border-dashed border-zinc-850 rounded-2xl">
                <FileText className="h-8 w-8 mx-auto stroke-1 text-zinc-600" />
                <p className="text-xs font-medium">No saved essays yet</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1 scrollbar-thin">
                {savedEssays.map(essay => (
                  <div
                    key={essay.id}
                    onClick={() => handleLoadHistoricEssay(essay)}
                    className="p-3.5 rounded-2xl border border-zinc-800 hover:border-indigo-500/20 hover:bg-indigo-500/5 transition duration-150 text-left cursor-pointer flex justify-between items-start gap-2.5"
                  >
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-zinc-200 line-clamp-1 leading-normal">
                        {essay.prompt}
                      </p>
                      <div className="flex gap-2 items-center text-[10px] text-zinc-500">
                        <span>{essay.savedAt}</span>
                        <span>•</span>
                        <span>{essay.wordCount} words</span>
                        {essay.evaluation && (
                          <>
                            <span>•</span>
                            <span className="font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-1 rounded-sm">
                              Band {essay.evaluation.overallBand.toFixed(1)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={(e) => handleDeleteEssay(essay.id, e)}
                      className="p-1.5 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition border border-zinc-800 hover:border-rose-500/30"
                    >
                      <Trash className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MODAL: CUSTOM WRITING PROMPT */}
      <AnimatePresence>
        {showCustomPromptModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#0d0d0d] rounded-3xl p-6 md:p-8 w-full max-w-lg shadow-2xl text-left border border-zinc-800 space-y-4"
            >
              <div className="flex justify-between items-start border-b border-zinc-900 pb-3">
                <div>
                  <h3 className="text-lg font-bold text-white">Configure Writing Prompt</h3>
                  <p className="text-xs text-zinc-400">Generate a professional AI prompt or set your own.</p>
                </div>
                <button 
                  onClick={() => setShowCustomPromptModal(false)} 
                  className="text-zinc-500 hover:text-zinc-300 text-lg cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Two sub-modes/tabs inside the modal: AI generator vs Manual Custom */}
              <div className="grid grid-cols-2 gap-2 bg-zinc-950 p-1 rounded-xl border border-zinc-900">
                <button
                  type="button"
                  onClick={() => setAiTaskType(aiTaskType === "Task 1" ? "Task 1" : "Task 2")} // keep task type but toggle view
                  className="px-3 py-2 text-xs font-bold rounded-lg bg-indigo-600 text-white shadow-xs"
                >
                  AI Prompt Maker
                </button>
                <button
                  type="button"
                  onClick={() => {
                    // Focus manual input
                  }}
                  className="px-3 py-2 text-xs font-bold text-zinc-400 cursor-default"
                >
                  Custom & Upload
                </button>
              </div>

              {/* AI TOPIC GENERATOR INTERFACE */}
              <div className="space-y-4 bg-zinc-950/40 p-4 rounded-2xl border border-zinc-900">
                <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-400">
                  <Sparkles className="h-4 w-4" />
                  <span>AI Dynamic Topic Generator</span>
                </div>
                <p className="text-[11px] text-zinc-500 leading-normal">
                  Our IELTS Writing Coach will dynamically craft a realistic IELTS Academic Prompt complete with specific scenarios and descriptors.
                </p>

                <div className="grid grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Task Type</label>
                    <select
                      value={aiTaskType}
                      onChange={(e) => setAiTaskType(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-850 p-2.5 text-xs rounded-xl text-zinc-300 focus:outline-hidden focus:border-indigo-500"
                    >
                      <option value="Task 2">Task 2 (Essay)</option>
                      <option value="Task 1">Task 1 (Report)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide">Topic Theme</label>
                    <select
                      value={aiTheme}
                      onChange={(e) => setAiTheme(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-850 p-2.5 text-xs rounded-xl text-zinc-300 focus:outline-hidden focus:border-indigo-500"
                    >
                      <option value="any topic">Any Theme</option>
                      <option value="technology and automation">Technology & AI</option>
                      <option value="education and career preparation">Education</option>
                      <option value="environmental protection and global warming">Environment</option>
                      <option value="work-life balance and health">Health & Lifestyle</option>
                      <option value="global urban development and society">Society & Cities</option>
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleGenerateAITopic}
                  disabled={isGeneratingTopic}
                  className="w-full py-2.5 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-950 text-white rounded-xl shadow-md shadow-indigo-950/20 border border-indigo-500 transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {isGeneratingTopic ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Generating IELTS Material...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      Generate Custom Prompt with AI
                    </>
                  )}
                </button>
              </div>

              <div className="border-t border-zinc-900 my-2"></div>

              {/* MANUAL CUSTOM PROMPT & MULTIMODAL IMAGE UPLOAD */}
              <form onSubmit={handleCustomPromptSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-400">Or Write Custom Text</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Type or paste your own IELTS essay prompt here..."
                    value={customPromptText}
                    onChange={(e) => setCustomPromptText(e.target.value)}
                    className="w-full p-4 text-sm bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500/25 leading-relaxed font-normal"
                  />
                </div>

                {/* Multimodal Diagram/Chart Upload */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-400 block">Prompt Visual Aid / Diagram (Optional)</label>
                  <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 flex flex-col items-center justify-center text-center space-y-2 relative">
                    {customImage ? (
                      <div className="flex items-center justify-between w-full bg-zinc-900/60 p-2 rounded-lg border border-zinc-850">
                        <div className="flex items-center gap-2">
                          <img src={customImage} className="w-10 h-10 object-cover rounded-sm border border-zinc-800" alt="uploaded prompt aid" />
                          <div className="text-left">
                            <p className="text-[10px] font-bold text-zinc-300">Visual Aid Attached</p>
                            <p className="text-[9px] text-zinc-500">Multimodal Gemini evaluation enabled</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setCustomImage(null)}
                          className="p-1 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 rounded transition cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <>
                        <Upload className="h-5 w-5 text-zinc-600" />
                        <div className="text-xs text-zinc-500">
                          <span>Click to upload diagram or chart image</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUploadChange}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                        </div>
                        <p className="text-[9px] text-zinc-600">Supports PNG, JPG, or WEBP up to 5MB</p>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCustomPromptModal(false)}
                    className="px-4 py-2 text-xs font-bold text-zinc-400 bg-zinc-950 hover:bg-zinc-800 border border-zinc-850 rounded-xl transition cursor-pointer flex items-center gap-1.5"
                  >
                    <X className="h-3.5 w-3.5" />
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 border border-indigo-500 text-white rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle className="h-3.5 w-3.5" />
                    Set Custom Prompt
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface MatchRange {
  start: number;
  end: number;
  correction: {
    original: string;
    corrected: string;
    explanation: string;
  };
}

function HighlightTooltip({ 
  children, 
  correction 
}: { 
  children: React.ReactNode; 
  correction: { original: string; corrected: string; explanation: string };
  key?: React.Key;
}) {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <span 
      className="relative inline cursor-help group"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <span className="underline decoration-wavy decoration-rose-500 bg-rose-500/10 hover:bg-rose-500/25 px-1 py-0.5 rounded-sm transition-colors duration-150 font-medium">
        {children}
      </span>
      
      {/* Absolute Card */}
      <AnimatePresence>
        {showTooltip && (
          <motion.span
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-80 p-4 bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl z-50 text-left pointer-events-none block font-sans"
            style={{ filter: "drop-shadow(0 20px 13px rgb(0 0 0 / 0.6))" }}
          >
            {/* Tooltip Content */}
            <span className="flex items-center gap-1.5 text-rose-400 font-bold text-[11px] uppercase tracking-wider mb-2">
              <AlertTriangle className="h-3.5 w-3.5" />
              Grammar Suggestion
            </span>
            
            <span className="space-y-2 block text-xs">
              <span className="block p-2 bg-rose-950/20 border border-rose-900/30 rounded-lg">
                <span className="text-[9px] text-zinc-500 uppercase font-semibold block">Original:</span>
                <span className="text-zinc-400 line-through font-mono leading-relaxed block mt-0.5">
                  "{correction.original}"
                </span>
              </span>
              
              <span className="block p-2 bg-emerald-950/20 border border-emerald-900/30 rounded-lg">
                <span className="text-[9px] text-zinc-500 uppercase font-semibold block">Suggested Correction:</span>
                <span className="text-emerald-400 font-semibold font-mono leading-relaxed block mt-0.5">
                  "{correction.corrected}"
                </span>
              </span>
              
              {correction.explanation && (
                <span className="block text-zinc-300 text-[10px] leading-relaxed italic bg-zinc-900/50 p-2 rounded-lg border border-zinc-900/60 mt-1">
                  {correction.explanation}
                </span>
              )}
            </span>
            
            {/* Arrow */}
            <span className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-zinc-950 block" />
            <span className="absolute top-full left-1/2 -translate-x-1/2 -mt-[5px] border-4 border-transparent border-t-zinc-800 -z-10 block" />
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

function renderHighlightedEssay(text: string, corrections: any[]) {
  if (!corrections || corrections.length === 0) {
    return text;
  }

  const matches: MatchRange[] = [];

  // For each unique correction, find all occurrences in the text
  corrections.forEach((corr) => {
    if (!corr.original || corr.original.trim() === "") return;
    
    let startIdx = 0;
    while (true) {
      const idx = text.indexOf(corr.original, startIdx);
      if (idx === -1) break;
      
      matches.push({
        start: idx,
        end: idx + corr.original.length,
        correction: corr
      });
      
      startIdx = idx + corr.original.length;
    }
  });

  if (matches.length === 0) {
    return text;
  }

  // Sort matches by start index ascending. For matches starting at the same index, prefer the longer one.
  matches.sort((a, b) => {
    if (a.start !== b.start) {
      return a.start - b.start;
    }
    return b.end - a.end;
  });

  // Filter out overlapping matches
  const nonOverlappingMatches: MatchRange[] = [];
  let lastEnd = 0;

  for (const match of matches) {
    if (match.start >= lastEnd) {
      nonOverlappingMatches.push(match);
      lastEnd = match.end;
    }
  }

  // Build JSX elements
  const result: React.ReactNode[] = [];
  let currentIdx = 0;

  nonOverlappingMatches.forEach((match, index) => {
    // Add plain text before match
    if (match.start > currentIdx) {
      result.push(text.slice(currentIdx, match.start));
    }
    
    // Add highlighted element
    result.push(
      <HighlightTooltip key={`highlight-${index}`} correction={match.correction}>
        {text.slice(match.start, match.end)}
      </HighlightTooltip>
    );
    
    currentIdx = match.end;
  });

  // Add remaining plain text
  if (currentIdx < text.length) {
    result.push(text.slice(currentIdx));
  }

  return result;
}
