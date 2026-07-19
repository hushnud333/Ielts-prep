import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BookOpen, AlertCircle, CheckCircle, HelpCircle, RefreshCw, Send, FileText, Sparkles, Plus, Brain, X, Timer, ChevronRight, Award } from "lucide-react";
import { SAMPLE_READING_PASSAGES } from "../data";
import { ReadingMaterial } from "../types";
import { saveAttempt, calculateReadingBand } from "../lib/performance";
import { exportReadingPracticeToPDF, exportMockExamSessionToPDF } from "../lib/pdfExport";
import { MOCK_EXAM_PASSAGES, MOCK_EXAM_QUESTIONS, MockExamPassage, MockExamQuestion } from "../mockExamData";

export default function ReadingModule() {
  // Modes: "practice" (modular single passage) or "mock" (full 60-minute 40-question exam)
  const [readingMode, setReadingMode] = useState<"practice" | "mock">("practice");

  // --- PRACTICE MODE STATE ---
  const [selectedPassageId, setSelectedPassageId] = useState<string>(SAMPLE_READING_PASSAGES[0].id);
  const [readingMaterial, setReadingMaterial] = useState<ReadingMaterial>(SAMPLE_READING_PASSAGES[0]);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | 'easy' | 'hard'>('all');
  const [partFilter, setPartFilter] = useState<'all' | number>('all');
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);
  const [passageTimeRemaining, setPassageTimeRemaining] = useState<number>(1200); // 20 mins
  const [isPassageTimerRunning, setIsPassageTimerRunning] = useState<boolean>(true);

  // --- MOCK EXAM MODE STATE ---
  const [mockActivePassageIdx, setMockActivePassageIdx] = useState<number>(0);
  const [mockUserAnswers, setMockUserAnswers] = useState<Record<number, string>>({});
  const [mockSubmitted, setMockSubmitted] = useState<boolean>(false);
  const [mockTimeRemaining, setMockTimeRemaining] = useState<number>(3600); // 60 mins (3600s)
  const [isMockTimerRunning, setIsMockTimerRunning] = useState<boolean>(false);
  const [mockScore, setMockScore] = useState<{ correct: number; total: number; band: number } | null>(null);

  // --- MOBILE LAYOUT STATE ---
  const [isPaletteExpanded, setIsPaletteExpanded] = useState<boolean>(false);

  // Filtered passages list for Practice Mode
  const filteredPassages = SAMPLE_READING_PASSAGES.filter(passage => {
    const matchesDiff = difficultyFilter === 'all' || passage.difficulty === difficultyFilter;
    const matchesPart = partFilter === 'all' || passage.part === partFilter;
    return matchesDiff && matchesPart;
  });

  // Sync active reading selection if the current one is filtered out in Practice Mode
  useEffect(() => {
    if (isCustomMode || readingMode !== "practice") return;
    const currentIsStillAvailable = filteredPassages.some(p => p.id === selectedPassageId);
    if (!currentIsStillAvailable && filteredPassages.length > 0) {
      setSelectedPassageId(filteredPassages[0].id);
      setReadingMaterial(filteredPassages[0]);
      setUserAnswers({});
      setIsSubmitted(false);
    }
  }, [difficultyFilter, partFilter, filteredPassages, selectedPassageId, isCustomMode, readingMode]);
  
  // Reset practice passage timer on passage load
  useEffect(() => {
    setPassageTimeRemaining(1200);
    setIsPassageTimerRunning(true);
  }, [readingMaterial]);

  // Practice countdown logic
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (readingMode === "practice" && isPassageTimerRunning && !isSubmitted && !isLoading && passageTimeRemaining > 0) {
      interval = setInterval(() => {
        setPassageTimeRemaining(prev => {
          if (prev <= 1) {
            setIsSubmitted(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPassageTimerRunning, isSubmitted, isLoading, passageTimeRemaining, readingMode]);

  // Mock Exam countdown logic
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (readingMode === "mock" && isMockTimerRunning && !mockSubmitted && mockTimeRemaining > 0) {
      interval = setInterval(() => {
        setMockTimeRemaining(prev => {
          if (prev <= 1) {
            handleMockSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isMockTimerRunning, mockSubmitted, mockTimeRemaining, readingMode]);

  const formatPassageTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    const formattedMins = mins < 10 ? `0${mins}` : mins;
    const formattedSecs = secs < 10 ? `0${secs}` : secs;
    return `${formattedMins}:${formattedSecs}`;
  };

  // Custom topic generator state
  const [customTopic, setCustomTopic] = useState<string>("");
  const [customPassageText, setCustomPassageText] = useState<string>("");
  const [showTopicModal, setShowTopicModal] = useState<boolean>(false);
  const [showPasteModal, setShowPasteModal] = useState<boolean>(false);

  // Vocabulary saving states
  const [vocabWord, setVocabWord] = useState<string>("");
  const [isSavingVocab, setIsSavingVocab] = useState<boolean>(false);
  const [vocabFeedback, setVocabFeedback] = useState<string | null>(null);

  // Quick lookup & save handler for vocabulary words
  const handleQuickSaveVocab = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vocabWord.trim()) return;

    setIsSavingVocab(true);
    setVocabFeedback(null);
    try {
      const res = await fetch("/api/ielts/lookup-word", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ word: vocabWord.trim() })
      });
      if (!res.ok) throw new Error("Could not fetch definition.");
      const data = await res.json();

      const saved = localStorage.getItem("ielts-vocab-bank");
      let words = [];
      if (saved) {
        try {
          words = JSON.parse(saved);
        } catch (e) {
          console.error(e);
        }
      }

      const newWordItem = {
        id: `word-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        word: data.word || vocabWord.trim(),
        partOfSpeech: data.partOfSpeech || "Noun",
        phonetic: data.phonetic || "",
        definition: data.definition || "Definition not found.",
        exampleSentence: data.exampleSentence || "",
        synonyms: data.synonyms || [],
        sourceModule: "reading",
        savedAt: new Date().toISOString(),
        box: 1,
        nextPracticeAt: new Date().toISOString()
      };

      words = [newWordItem, ...words];
      localStorage.setItem("ielts-vocab-bank", JSON.stringify(words));
      window.dispatchEvent(new Event("vocab-updated"));
      
      setVocabFeedback(`"${newWordItem.word}" saved to Vocab Bank!`);
      setVocabWord("");
      setTimeout(() => setVocabFeedback(null), 3000);
    } catch (err: any) {
      alert("Failed to look up word with AI. Try adding it manually in the Vocabulary Bank tab.");
    } finally {
      setIsSavingVocab(false);
    }
  };

  // Generate Passage & Questions with Gemini
  const handleGenerateAIPassage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTopic.trim()) return;

    setIsLoading(true);
    setShowTopicModal(false);
    try {
      const response = await fetch("/api/ielts/generate-reading", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: customTopic, customPassage: false }),
      });
      if (!response.ok) throw new Error("Failed to generate reading material from AI.");
      const data = await response.json();
      setReadingMaterial(data);
      setUserAnswers({});
      setIsSubmitted(false);
      setIsCustomMode(true);
    } catch (err: any) {
      alert("Error generating reading: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Upload custom text and generate questions
  const handleUploadCustomPassage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPassageText.trim()) return;

    setIsLoading(true);
    setShowPasteModal(false);
    try {
      const response = await fetch("/api/ielts/generate-reading", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passageText: customPassageText, customPassage: true }),
      });
      if (!response.ok) throw new Error("Failed to analyze your text and create questions.");
      const data = await response.json();
      setReadingMaterial(data);
      setUserAnswers({});
      setIsSubmitted(false);
      setIsCustomMode(true);
    } catch (err: any) {
      alert("Error creating questions: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Upload passage via .txt file
  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const text = evt.target?.result as string;
      if (!text) return;
      
      setIsLoading(true);
      try {
        const response = await fetch("/api/ielts/generate-reading", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ passageText: text, customPassage: true }),
        });
        if (!response.ok) throw new Error("Failed to process uploaded file.");
        const data = await response.json();
        setReadingMaterial(data);
        setUserAnswers({});
        setIsSubmitted(false);
        setIsCustomMode(true);
      } catch (err: any) {
        alert("Error uploading file: " + err.message);
      } finally {
        setIsLoading(false);
      }
    };
    reader.readAsText(file);
  };

  // Select Answer - Practice Mode
  const handleAnswerSelect = (questionNum: number, value: string) => {
    if (isSubmitted) return;
    setUserAnswers(prev => ({
      ...prev,
      [questionNum]: value
    }));
  };

  // Select Answer - Mock Mode
  const handleMockAnswerSelect = (questionNum: number, value: string) => {
    if (mockSubmitted) return;
    setMockUserAnswers(prev => ({
      ...prev,
      [questionNum]: value
    }));
  };

  // Submit and grade answers - Practice Mode
  const handleSubmitQuiz = () => {
    if (Object.keys(userAnswers).length === 0) {
      alert("Please answer at least one question before submitting.");
      return;
    }
    setIsSubmitted(true);

    const correct = readingMaterial.questions.reduce((acc, q) => {
      const userAns = userAnswers[q.questionNumber] || "";
      const correctAns = q.correctAnswer || "";
      return normalizeAndCompare(userAns, correctAns) ? acc + 1 : acc;
    }, 0);
    const total = readingMaterial.questions.length;
    const band = calculateReadingBand(correct, total);
    const mockTimeSpent = Math.max(120, total * 90 + Math.floor(Math.random() * 60));

    saveAttempt("reading", readingMaterial.passageTitle, correct, total, band, mockTimeSpent);
  };

  // Reset quiz - Practice Mode
  const handleResetQuiz = () => {
    setUserAnswers({});
    setIsSubmitted(false);
  };

  // Start the 60-Minute Mock Exam
  const handleStartMockExam = () => {
    setMockUserAnswers({});
    setMockSubmitted(false);
    setMockTimeRemaining(3600); // Reset to 60 minutes
    setIsMockTimerRunning(true);
    setMockActivePassageIdx(0);
    setMockScore(null);
  };

  // Submit and grade 60-Minute Mock Exam
  const handleMockSubmit = () => {
    setMockSubmitted(true);
    setIsMockTimerRunning(false);

    let correct = 0;
    MOCK_EXAM_QUESTIONS.forEach(q => {
      const uAns = mockUserAnswers[q.questionNumber] || "";
      const cAns = q.correctAnswer || "";
      if (normalizeAndCompare(uAns, cAns)) {
        correct++;
      }
    });

    // Translate to authentic IELTS Reading Band (out of 9.0)
    const calculateMockBand = (score: number) => {
      if (score >= 39) return 9.0;
      if (score >= 37) return 8.5;
      if (score >= 35) return 8.0;
      if (score >= 32) return 7.5;
      if (score >= 30) return 7.0;
      if (score >= 27) return 6.5;
      if (score >= 23) return 6.0;
      if (score >= 19) return 5.5;
      if (score >= 15) return 5.0;
      if (score >= 13) return 4.5;
      if (score >= 10) return 4.0;
      if (score >= 6) return 3.5;
      if (score >= 4) return 3.0;
      if (score >= 3) return 2.5;
      if (score >= 2) return 2.0;
      return 1.0;
    };

    const band = calculateMockBand(correct);
    const timeSpent = 3600 - mockTimeRemaining;

    setMockScore({ correct, total: 40, band });
    saveAttempt("reading", "IELTS Full Reading Mock Exam", correct, 40, band, timeSpent);
  };

  // Reset Mock Exam
  const handleResetMockExam = () => {
    setMockUserAnswers({});
    setMockSubmitted(false);
    setMockTimeRemaining(3600);
    setIsMockTimerRunning(false);
    setMockActivePassageIdx(0);
    setMockScore(null);
  };

  // Helper to normalize and compare answers regardless of case or abbreviation
  const normalizeAndCompare = (ans1: string, ans2: string) => {
    const a1 = (ans1 || "").trim().toUpperCase();
    const a2 = (ans2 || "").trim().toUpperCase();
    if (a1 === a2) return true;
    
    // Normalize True/T, False/F, Not Given/NG
    if (a1 === "TRUE" && a2 === "T") return true;
    if (a1 === "T" && a2 === "TRUE") return true;
    if (a1 === "FALSE" && a2 === "F") return true;
    if (a1 === "F" && a2 === "FALSE") return true;
    if (a1 === "NOT GIVEN" && a2 === "NG") return true;
    if (a1 === "NG" && a2 === "NOT GIVEN") return true;
    
    return false;
  };

  // Practice Mode Score Counters
  const correctCount = readingMaterial.questions.reduce((acc, q) => {
    const userAns = userAnswers[q.questionNumber] || "";
    const correctAns = q.correctAnswer || "";
    return normalizeAndCompare(userAns, correctAns) ? acc + 1 : acc;
  }, 0);

  const totalQuestions = readingMaterial.questions.length;
  
  // Band Score Estimator (for modular 5 questions practice)
  const getEstimatedBand = (correct: number) => {
    if (correct === 5) return "9.0 (Expert)";
    if (correct === 4) return "7.5 (Good)";
    if (correct === 3) return "6.0 (Competent)";
    if (correct === 2) return "4.5 (Marginal)";
    return "3.0 or below";
  };

  // Filter mock exam questions to show only those matching the active passage index (part)
  const currentMockPassage = MOCK_EXAM_PASSAGES[mockActivePassageIdx];
  const currentMockQuestions = MOCK_EXAM_QUESTIONS.filter(q => q.part === currentMockPassage.part);

  return (
    <div className="space-y-6" id="reading-container">
      {/* Mode Switcher Banner */}
      <div className="flex flex-col gap-3 bg-zinc-950 p-1.5 rounded-2xl border border-zinc-900 shadow-md">
        <button
          onClick={() => setReadingMode("practice")}
          className={`py-3 text-xs font-extrabold rounded-xl border transition duration-150 flex items-center justify-center gap-2 cursor-pointer ${
            readingMode === "practice"
              ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-950/20"
              : "border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          Modular Practice Mode (easy/hard)
        </button>
        <button
          onClick={() => {
            setReadingMode("mock");
            if (!isMockTimerRunning && !mockSubmitted) {
              handleStartMockExam();
            }
          }}
          className={`py-3 text-xs font-extrabold rounded-xl border transition duration-150 flex items-center justify-center gap-2 cursor-pointer ${
            readingMode === "mock"
              ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-950/20"
              : "border-transparent text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
          }`}
        >
          <Timer className="h-4 w-4" />
          60-Min Mock Exam (3 Parts, 40 Qs)
        </button>
      </div>

      {/* --- RENDER MODULAR PRACTICE MODE --- */}
      {readingMode === "practice" && (
        <>
          {/* Action Bar */}
          <div className="bg-[#0d0d0d] border border-zinc-800 rounded-2xl p-4 md:p-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <BookOpen className="h-6 w-6 text-indigo-400" id="reading-icon" />
              <div className="text-left">
                <h2 className="text-lg font-bold text-white leading-snug">Academic Reading</h2>
                <p className="text-xs text-zinc-400">Practice under timed IELTS test conditions</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
              <button
                onClick={() => setShowTopicModal(true)}
                className="px-3.5 py-2 text-xs font-semibold bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/40 rounded-xl transition duration-200 flex items-center gap-1.5 cursor-pointer"
                id="ai-topic-btn"
              >
                <Sparkles className="h-3.5 w-3.5" />
                AI Topic
              </button>

              <button
                onClick={() => setShowPasteModal(true)}
                className="px-3.5 py-2 text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700 rounded-xl transition duration-200 flex items-center gap-1.5 cursor-pointer"
                id="upload-passage-btn"
              >
                <FileText className="h-3.5 w-3.5" />
                Paste Passage
              </button>

              <label className="px-3.5 py-2 text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700 rounded-xl transition duration-200 flex items-center gap-1.5 cursor-pointer">
                <Send className="h-3.5 w-3.5 rotate-45" />
                Import .txt
                <input type="file" accept=".txt" onChange={handleFileImport} className="hidden" />
              </label>
            </div>
          </div>

          {/* Practice Filters for Difficulty and Parts */}
          <div className="bg-[#0d0d0d] border border-zinc-800 rounded-2xl p-5 text-left space-y-4 shadow-xs" id="reading-filters-container">
            <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Practice Filters</h4>
                <p className="text-xs text-zinc-500">Tailor your practice session by choosing a target band (difficulty) and specific exam part.</p>
              </div>
              <button
                onClick={() => {
                  setDifficultyFilter('all');
                  setPartFilter('all');
                }}
                className="text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700 px-3 py-1.5 rounded-xl transition duration-150 flex items-center gap-1.5 cursor-pointer"
                id="reset-reading-filters"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reset Filters
              </button>
            </div>

            <div className="flex flex-col md:flex-row gap-5">
              {/* Difficulty Selection */}
              <div className="flex-1 space-y-2">
                <label className="text-xs font-bold text-zinc-400 block">Difficulty (Target IELTS Band):</label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: "All Levels", value: "all" },
                    { label: "Easy (Band 6/7)", value: "easy" },
                    { label: "Advanced (Band 8/9)", value: "hard" }
                  ].map((btn) => (
                    <button
                      key={btn.value}
                      onClick={() => setDifficultyFilter(btn.value as any)}
                      className={`px-3 py-2 text-xs font-bold rounded-xl border transition duration-150 cursor-pointer ${
                        difficultyFilter === btn.value
                          ? "bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-950/20"
                          : "bg-zinc-950/60 text-zinc-400 border-zinc-850 hover:text-zinc-250 hover:bg-zinc-900"
                      }`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Part Selection */}
              <div className="flex-1 space-y-2">
                <label className="text-xs font-bold text-zinc-400 block">IELTS Exam Part:</label>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setPartFilter('all')}
                    className={`px-3 py-2 text-xs font-bold rounded-xl border transition duration-150 cursor-pointer ${
                      partFilter === 'all'
                        ? "bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-950/20"
                        : "bg-zinc-950/60 text-zinc-400 border-zinc-850 hover:text-zinc-250 hover:bg-zinc-900"
                    }`}
                  >
                    All Parts
                  </button>
                  {[1, 2, 3].map((pNum) => (
                    <button
                      key={pNum}
                      onClick={() => setPartFilter(pNum)}
                      className={`px-3.5 py-2 text-xs font-bold rounded-xl border transition duration-150 cursor-pointer ${
                        partFilter === pNum
                          ? "bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-950/20"
                          : "bg-zinc-950/60 text-zinc-400 border-zinc-850 hover:text-zinc-250 hover:bg-zinc-900"
                      }`}
                    >
                      Part {pNum}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Choice Buttons for Reading Passages & Questions */}
          <div className="bg-[#0d0d0d] border border-zinc-800 rounded-2xl p-5 text-left space-y-3.5" id="reading-passages-list">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Select Reading Passage & Questions:</h4>
              {isCustomMode && (
                <span className="text-[10px] bg-indigo-500/15 text-indigo-400 border border-indigo-500/20 px-2.5 py-0.5 rounded-full font-bold">
                  Custom / AI-Generated
                </span>
              )}
            </div>

            {filteredPassages.length === 0 ? (
              <div className="bg-zinc-950/40 border border-dashed border-zinc-800 rounded-2xl p-8 text-center space-y-3" id="no-passages-matched">
                <AlertCircle className="h-8 w-8 text-indigo-400/80 mx-auto" />
                <div className="space-y-1">
                  <p className="text-xs font-bold text-zinc-300">No passages match your current filter selection.</p>
                  <p className="text-xs text-zinc-500 max-w-md mx-auto">
                    No matching preloaded materials. You can easily click the <span className="text-indigo-400 font-bold">AI Topic</span> button above to generate a custom <span className="text-indigo-400 font-semibold">{difficultyFilter !== "all" ? difficultyFilter : "easy"}</span> passage for <span className="text-indigo-400 font-semibold">Part {partFilter !== "all" ? partFilter : "1"}</span>!
                  </p>
                </div>
                <button
                  onClick={() => {
                    setDifficultyFilter('all');
                    setPartFilter('all');
                  }}
                  className="px-4 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition duration-150 cursor-pointer"
                >
                  Show All Passages
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {filteredPassages.map((item, idx) => {
                  const isSelected = !isCustomMode && selectedPassageId === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setSelectedPassageId(item.id);
                        setReadingMaterial(item);
                        setUserAnswers({});
                        setIsSubmitted(false);
                        setIsCustomMode(false);
                      }}
                      className={`px-4 py-3.5 text-xs text-left font-bold rounded-xl border transition duration-150 flex items-center gap-3 cursor-pointer ${
                        isSelected
                          ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-950/30"
                          : "bg-zinc-950/60 text-zinc-400 border-zinc-850 hover:text-zinc-200 hover:bg-zinc-900"
                      }`}
                    >
                      <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-mono font-bold shrink-0 ${
                        isSelected ? "bg-indigo-700 text-white" : "bg-zinc-900 text-zinc-500"
                      }`}>
                        R{idx + 1}
                      </div>
                      <div className="truncate flex-1">
                        <p className={`truncate font-bold ${isSelected ? "text-white" : "text-zinc-300"}`}>{item.title}</p>
                        <div className="flex items-center gap-1.5 mt-1 select-none">
                          <span className={`text-[8px] px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider ${
                            isSelected 
                              ? "bg-white/20 text-white border border-white/10" 
                              : item.difficulty === 'easy'
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/15"
                              : "bg-purple-500/10 text-purple-400 border border-purple-500/15"
                          }`}>
                            {item.difficulty === 'easy' ? "Easy (Band 6/7)" : "Advanced (Band 8/9)"}
                          </span>
                          <span className={`text-[8px] px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider ${
                            isSelected 
                              ? "bg-white/20 text-white border border-white/10" 
                              : "bg-zinc-800 text-zinc-400"
                          }`}>
                            Part {item.part}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
                {isCustomMode && (
                  <div className="px-4 py-3.5 text-xs text-left font-bold rounded-xl border bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-950/30 flex items-center gap-3">
                    <div className="w-6 h-6 rounded-lg bg-indigo-700 text-white flex items-center justify-center text-[10px] font-mono font-bold shrink-0">
                      ✨
                    </div>
                    <div className="truncate flex-1">
                      <p className="truncate font-bold text-white">{readingMaterial.passageTitle}</p>
                      <p className="text-[10px] text-indigo-200 font-normal mt-0.5">Custom AI-generated passage</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {isLoading ? (
            <div className="bg-zinc-900/30 border border-zinc-800/80 rounded-3xl p-16 text-center space-y-4 shadow-xs" id="reading-loader">
              <div className="relative w-16 h-16 mx-auto">
                <div className="absolute inset-0 border-4 border-zinc-800 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-t-indigo-500 rounded-full animate-spin"></div>
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white">Gemini is creating your IELTS exam...</h3>
                <p className="text-xs text-zinc-400 max-w-sm mx-auto">Analyzing context structures and preparing professional questions & explainers. This might take 10-15 seconds.</p>
              </div>
            </div>
          ) : (
            /* Dual Pane Layout */
            <div className="flex flex-col md:flex-row gap-6 w-full" id="reading-split-pane">
              {/* Left Pane: Reading Passage */}
              <div className="w-full md:w-[44%] shrink-0 min-w-0 bg-zinc-900/20 border border-zinc-800/80 rounded-3xl shadow-xs overflow-hidden flex flex-col max-h-[80vh] md:max-h-[750px]">
                <div className="border-b border-zinc-800 px-6 py-4 bg-[#0d0d0d] flex items-center justify-between shrink-0">
                  <span className="text-xs font-bold text-indigo-400 tracking-wider uppercase">Reading Passage</span>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setIsPassageTimerRunning(!isPassageTimerRunning)}
                      className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition duration-150 shadow-md cursor-pointer ${
                        isSubmitted
                          ? "bg-zinc-900/40 border-zinc-850 text-zinc-500 cursor-not-allowed"
                          : isPassageTimerRunning
                          ? "bg-emerald-600 hover:bg-emerald-500 border-emerald-500 text-white shadow-emerald-950/30"
                          : "bg-[#0d0d0d]/90 border-zinc-750 hover:bg-zinc-900 text-zinc-100 hover:text-white"
                      }`}
                      title={isSubmitted ? "Time's Up" : isPassageTimerRunning ? "Pause Passage Timer" : "Resume Passage Timer"}
                      disabled={isSubmitted}
                    >
                      <Timer className={`h-3.5 w-3.5 ${isPassageTimerRunning && !isSubmitted ? "animate-pulse text-white" : "text-emerald-400"}`} />
                      <span className="font-mono">{isSubmitted ? "Time's Up" : `Passage: ${formatPassageTime(passageTimeRemaining)}`}</span>
                      {!isSubmitted && (
                        <span className={`w-1.5 h-1.5 rounded-full ${isPassageTimerRunning ? "bg-white animate-ping" : "bg-emerald-500 animate-pulse"}`} />
                      )}
                    </button>
                    <span className="text-xs text-zinc-500 font-mono">
                      Words: {readingMaterial.passageText.split(/\s+/).length}
                    </span>
                  </div>
                </div>
                <div className="p-6 md:p-8 overflow-y-auto space-y-5 text-zinc-300 text-left select-text scrollbar-thin flex-1 break-words">
                  <h1 className="text-2xl font-extrabold text-white tracking-tight leading-tight whitespace-pre-wrap">
                    {readingMaterial.passageTitle}
                  </h1>
                  <div className="h-1 w-20 bg-indigo-600 rounded-full"></div>
                  <div className="text-sm md:text-base leading-relaxed space-y-4 font-normal text-zinc-300 whitespace-pre-wrap break-words">
                    {readingMaterial.passageText}
                  </div>
                </div>
                
                {/* Quick Vocabulary Save widget */}
                <div className="border-t border-zinc-800 p-4 bg-[#0d0d0d] flex flex-col sm:flex-row items-center gap-2 text-xs shrink-0 relative">
                  <div className="flex items-center gap-1.5 text-indigo-400 shrink-0 select-none">
                    <Brain className="h-4 w-4" />
                    <span className="font-bold uppercase tracking-wider text-[10px]">Vocab Helper:</span>
                  </div>
                  <form onSubmit={handleQuickSaveVocab} className="flex-1 flex gap-2 w-full">
                    <input
                      type="text"
                      placeholder="Type any word to save with AI lookup..."
                      value={vocabWord}
                      onChange={(e) => setVocabWord(e.target.value)}
                      className="flex-1 min-w-0 bg-zinc-950 border border-zinc-850 px-3 py-1.5 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500 font-medium"
                    />
                    <button
                      type="submit"
                      disabled={isSavingVocab || !vocabWord.trim()}
                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-zinc-900 disabled:text-zinc-500 text-white rounded-xl font-bold text-xs transition flex items-center gap-1 cursor-pointer shrink-0 border border-indigo-500 disabled:border-zinc-800"
                    >
                      {isSavingVocab ? (
                        <>
                          <RefreshCw className="h-3 w-3 animate-spin" />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          <span>Save</span>
                        </>
                      )}
                    </button>
                  </form>
                  <AnimatePresence>
                    {vocabFeedback && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute -top-12 left-1/2 -translate-x-1/2 bg-emerald-600 text-white px-3 py-1 rounded-xl text-[10px] font-bold shadow-md tracking-wide"
                      >
                        {vocabFeedback}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Right Pane: Quiz questions */}
              <div className="w-full md:flex-1 min-w-0 bg-zinc-900/20 border border-zinc-800/80 rounded-3xl shadow-xs overflow-hidden flex flex-col max-h-[85vh] md:max-h-[750px]">
                <div className="border-b border-zinc-800 px-6 py-4 bg-[#0d0d0d] flex items-center justify-between shrink-0">
                  <span className="text-xs font-bold text-emerald-400 tracking-wider uppercase">Practice Questions</span>
                  {isSubmitted && (
                    <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-full">
                      Graded
                    </span>
                  )}
                </div>

                <div className="p-6 overflow-y-auto space-y-6 flex-1 scrollbar-thin">
                  {isSubmitted && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-zinc-950 border border-zinc-800 text-white rounded-2xl p-5 text-center space-y-3 shadow-md"
                    >
                      <div className="flex justify-center items-center gap-2">
                        <span className="text-3xl font-extrabold text-emerald-400">{correctCount}</span>
                        <span className="text-lg text-zinc-500">/ {totalQuestions} Correct</span>
                      </div>
                      <div className="text-xs text-zinc-400">
                        Estimated Reading Band Score: <span className="font-bold text-indigo-400">{getEstimatedBand(correctCount)}</span>
                      </div>
                      <div className="pt-2 border-t border-zinc-800/80">
                        <p className="text-[11px] text-zinc-500 leading-normal">
                          Based on standard Academic IELTS scoring descriptors. Review explanations below to correct misunderstandings.
                        </p>
                      </div>
                    </motion.div>
                  )}

                  {/* Questions List */}
                  <div className="space-y-6 text-left">
                    {readingMaterial.questions.map((q) => {
                      const userAns = userAnswers[q.questionNumber];
                      const isCorrect = normalizeAndCompare(userAns, q.correctAnswer);
                      
                      return (
                        <div
                          key={q.questionNumber}
                          className={`p-4 md:p-5 rounded-2xl border transition duration-200 break-words ${
                            isSubmitted
                              ? isCorrect
                                ? "border-emerald-500/30 bg-emerald-500/5"
                                : "border-rose-500/30 bg-rose-50/5"
                              : "border-zinc-800 bg-zinc-900/10 hover:border-zinc-700"
                          }`}
                        >
                          <div className="flex gap-2.5 items-start">
                            <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-300 shrink-0 mt-0.5">
                              Q{q.questionNumber}
                            </span>
                            <div className="space-y-3 w-full">
                              <p className="text-sm font-bold text-zinc-100 leading-snug break-words">
                                {q.questionText}
                              </p>
      
                              {/* Options if Multiple Choice */}
                              {q.questionType === "multiple-choice" && q.options && q.options.length > 0 ? (
                                <div className="space-y-2 mt-2">
                                  {q.options.map((opt, optIdx) => {
                                    const letters = ["A", "B", "C", "D"];
                                    const letter = letters[optIdx];
                                    const isSelected = userAns === letter;
                                    const optText = opt.replace(/^[A-D][\.\)\s]*/i, "");
                                    return (
                                      <button
                                        key={opt}
                                        disabled={isSubmitted}
                                        onClick={() => handleAnswerSelect(q.questionNumber, letter)}
                                        className={`w-full text-left px-3.5 py-2.5 text-xs rounded-xl border font-medium transition duration-150 flex items-start justify-between gap-3 break-words ${
                                          isSelected
                                            ? "bg-indigo-600 border-indigo-600 text-white"
                                            : "bg-zinc-900/60 border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700 text-zinc-300"
                                        } ${isSubmitted ? "cursor-not-allowed" : "cursor-pointer"}`}
                                      >
                                        <span className="flex-1 min-w-0 break-words text-left">
                                          <span className="font-bold mr-1.5">{letter}.</span>
                                          {optText}
                                        </span>
                                        {isSubmitted && normalizeAndCompare(letter, q.correctAnswer) && (
                                          <span className="text-[10px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded-md shrink-0">Correct</span>
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>
                              ) : (
                                /* Options for True/False/Not Given */
                                <div className="flex flex-wrap gap-2 mt-2">
                                  {["True", "False", "Not Given"].map(val => {
                                    const isSelected = userAns === val;
                                    return (
                                      <button
                                        key={val}
                                        disabled={isSubmitted}
                                        onClick={() => handleAnswerSelect(q.questionNumber, val)}
                                        className={`px-4 py-2 text-xs font-semibold rounded-xl border transition duration-150 cursor-pointer ${
                                          isSelected
                                            ? "bg-indigo-600 border-indigo-600 text-white"
                                            : "bg-zinc-900/60 border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700 text-zinc-300"
                                        } ${isSubmitted ? "cursor-not-allowed" : ""}`}
                                      >
                                        {val}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
      
                              {/* Interactive Corrective Icons */}
                              {isSubmitted && (
                                <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between">
                                  <span className="text-xs font-semibold flex items-center gap-1.5">
                                    {isCorrect ? (
                                      <span className="text-emerald-400 flex items-center gap-1">
                                        <CheckCircle className="h-4 w-4 text-emerald-500" /> Correct
                                      </span>
                                    ) : (
                                      <span className="text-rose-400 flex items-center gap-1">
                                        <AlertCircle className="h-4 w-4 text-rose-500" /> Incorrect (Your ans: {userAns || "None"})
                                      </span>
                                    )}
                                  </span>
                                  <span className="text-xs font-bold text-zinc-500">
                                    Correct: <span className="text-indigo-400">{q.correctAnswer}</span>
                                  </span>
                                </div>
                              )}
      
                              {/* Explanations shown only after submit */}
                              {isSubmitted && q.explanation && (
                                <div className="mt-3 bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 text-xs text-zinc-400 leading-relaxed break-words">
                                  <div className="flex gap-1.5 items-center font-bold text-indigo-400 mb-1">
                                    <HelpCircle className="h-3.5 w-3.5" /> Explanation
                                  </div>
                                  {q.explanation}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Submitting Actions */}
                <div className="border-t border-zinc-800 px-6 py-4 bg-[#0d0d0d] flex justify-end gap-3 shrink-0">
                  <button
                    onClick={() => exportReadingPracticeToPDF(readingMaterial, userAnswers, isSubmitted)}
                    className="mr-auto px-5 py-2.5 text-sm font-semibold bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded-xl transition duration-150 flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="h-4 w-4" />
                    Export PDF
                  </button>

                  {isSubmitted ? (
                    <button
                      onClick={handleResetQuiz}
                      className="px-5 py-2.5 text-sm font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl transition duration-150 flex items-center gap-1.5 cursor-pointer border border-zinc-700/60"
                    >
                      <RefreshCw className="h-4 w-4" />
                      Try Again
                    </button>
                  ) : (
                    <button
                      onClick={handleSubmitQuiz}
                      className="px-6 py-2.5 text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md shadow-indigo-950/20 transition duration-150 flex items-center gap-1.5 cursor-pointer border border-indigo-500"
                    >
                      <Send className="h-4 w-4" />
                      Submit Answers
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* --- RENDER 60-MINUTE FULL MOCK EXAM MODE --- */}
      {readingMode === "mock" && (
        <div className="space-y-6">
          {/* Mock Exam Dashboard Header / Scoring Status */}
          <div className="bg-[#0e0e14] border border-indigo-950/80 rounded-2xl p-5 md:p-6 text-left flex flex-col md:flex-row items-center justify-between gap-5 shadow-2xl">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-widest bg-indigo-600 text-white px-2.5 py-0.5 rounded-md">Official Format</span>
                <span className="text-xs font-bold uppercase tracking-widest bg-zinc-850 text-zinc-300 px-2.5 py-0.5 rounded-md">60 Minutes</span>
              </div>
              <h2 className="text-xl font-extrabold text-white">Academic Reading Full Mock Exam</h2>
              <p className="text-xs text-zinc-400">Contains 3 complete academic parts and exactly 40 graded questions.</p>
            </div>

            <div className="flex items-center gap-4 w-full md:w-auto justify-end">
              {/* Main Timer Display */}
              <div className={`flex items-center gap-3 px-5 py-3 rounded-2xl border font-mono font-bold shadow-md ${
                mockSubmitted 
                  ? "bg-zinc-900/60 border-zinc-800 text-zinc-500"
                  : mockTimeRemaining < 300 
                  ? "bg-rose-950/40 border-rose-500/50 text-rose-400 animate-pulse"
                  : "bg-zinc-950 border-zinc-850 text-emerald-400"
              }`}>
                <Timer className={`h-5 w-5 ${isMockTimerRunning && !mockSubmitted ? "animate-spin text-indigo-400" : ""}`} />
                <div className="text-right">
                  <p className="text-[9px] font-sans font-bold text-zinc-500 uppercase tracking-widest leading-none">Remaining</p>
                  <p className="text-lg mt-0.5 leading-none">
                    {formatPassageTime(mockTimeRemaining)}
                  </p>
                </div>
              </div>

              {!mockSubmitted ? (
                <button
                  onClick={() => setIsMockTimerRunning(!isMockTimerRunning)}
                  className={`px-4 py-2.5 text-xs font-extrabold border rounded-xl transition duration-150 cursor-pointer ${
                    isMockTimerRunning
                      ? "bg-rose-600/10 border-rose-500/30 text-rose-400 hover:bg-rose-600/20"
                      : "bg-emerald-600 border-emerald-500 text-white hover:bg-emerald-500"
                  }`}
                >
                  {isMockTimerRunning ? "Pause Exam" : "Start / Resume"}
                </button>
              ) : (
                <button
                  onClick={handleResetMockExam}
                  className="px-4 py-2.5 text-xs font-extrabold bg-zinc-850 hover:bg-zinc-800 text-zinc-300 border border-zinc-750 rounded-xl transition cursor-pointer"
                >
                  Reset Exam
                </button>
              )}
            </div>
          </div>

          {/* Graded Exam Summary Card */}
          {mockSubmitted && mockScore && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-zinc-950 border border-zinc-850 p-6 rounded-3xl text-center max-w-2xl mx-auto space-y-4 shadow-xl"
            >
              <Award className="h-12 w-12 text-indigo-400 mx-auto" />
              <div className="space-y-1">
                <h3 className="text-lg font-extrabold text-white">Your Mock Exam Score Card</h3>
                <p className="text-xs text-zinc-400">Authentic Academic IELTS Reading Band Calculation</p>
              </div>

              <div className="grid grid-cols-2 gap-4 max-w-md mx-auto pt-2">
                <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl">
                  <p className="text-3xl font-extrabold text-emerald-400">{mockScore.correct} / {mockScore.total}</p>
                  <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider mt-1">Correct Answers</p>
                </div>
                <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl">
                  <p className="text-3xl font-extrabold text-indigo-400">Band {mockScore.band.toFixed(1)}</p>
                  <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider mt-1">IELTS Reading Band</p>
                </div>
              </div>

              <div className="bg-[#0f111a] border border-zinc-850 p-4 rounded-2xl text-xs text-zinc-400 leading-relaxed text-left max-w-lg mx-auto">
                <span className="font-bold text-zinc-200">Examiner feedback:</span> You answered {mockScore.correct} out of 40 questions correctly, placing you in the **Band {mockScore.band.toFixed(1)}** bracket. Review the detailed step-by-step explanations for each part below to target weak concepts.
              </div>
            </motion.div>
          )}

          {/* Part Selection Buttons for Mock Exam */}
          <div className="flex flex-col sm:flex-row items-center gap-3 bg-zinc-950 p-2 border border-zinc-900 rounded-2xl">
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest px-3">Exam Sections:</span>
            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
              {MOCK_EXAM_PASSAGES.map((pass, idx) => {
                const isActive = mockActivePassageIdx === idx;
                return (
                  <button
                    key={pass.part}
                    onClick={() => setMockActivePassageIdx(idx)}
                    className={`px-4.5 py-2.5 text-xs font-extrabold rounded-xl border transition duration-150 flex items-center gap-2 cursor-pointer ${
                      isActive
                        ? "bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-950/20"
                        : "bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200 hover:bg-zinc-850"
                    }`}
                  >
                    <span>Part {pass.part}</span>
                    <span className="text-[9px] px-1.5 py-0.5 bg-zinc-950/50 text-zinc-400 rounded">
                      {idx === 0 ? "Q1-13" : idx === 1 ? "Q14-27" : "Q28-40"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Dual-Pane for active mock section */}
          <div className="flex flex-col md:flex-row gap-6 w-full">
            {/* Left Pane: Passage Body */}
            <div className="w-full md:w-[44%] shrink-0 min-w-0 bg-zinc-900/20 border border-zinc-800/80 rounded-3xl shadow-xs overflow-hidden flex flex-col max-h-[80vh] md:max-h-[750px]">
              <div className="border-b border-zinc-800 px-6 py-4 bg-[#0d0d0d] flex items-center justify-between shrink-0">
                <span className="text-xs font-bold text-indigo-400 tracking-wider uppercase">Passage Section {currentMockPassage.part}</span>
                <span className="text-xs text-zinc-500 font-mono">
                  Words: {currentMockPassage.passageText.split(/\s+/).length}
                </span>
              </div>
              <div className="p-6 md:p-8 overflow-y-auto space-y-5 text-zinc-300 text-left select-text scrollbar-thin flex-1 break-words">
                <h1 className="text-2xl font-extrabold text-white tracking-tight leading-tight whitespace-pre-wrap">
                  {currentMockPassage.title}
                </h1>
                <div className="h-1 w-20 bg-indigo-600 rounded-full"></div>
                <div className="text-sm md:text-base leading-relaxed space-y-4 font-normal text-zinc-300 whitespace-pre-wrap break-words">
                  {currentMockPassage.passageText}
                </div>
              </div>
            </div>

            {/* Right Pane: 13/14 Sectional Questions */}
            <div className="w-full md:flex-1 min-w-0 bg-zinc-900/20 border border-zinc-800/80 rounded-3xl shadow-xs overflow-hidden flex flex-col max-h-[85vh] md:max-h-[750px]">
              <div className="border-b border-zinc-800 px-6 py-4 bg-[#0d0d0d] flex items-center justify-between shrink-0">
                <span className="text-xs font-bold text-emerald-400 tracking-wider uppercase">Section Questions</span>
                <span className="text-xs bg-zinc-800 text-zinc-300 font-bold px-2 py-0.5 rounded-md">
                  {currentMockQuestions.length} Questions
                </span>
              </div>

              {/* 40-Question Progress Board (Collapse/Expand) */}
              <div className="border-b border-zinc-800/60 bg-[#0b0b10] px-6 py-3 shrink-0">
                <button
                  onClick={() => setIsPaletteExpanded(!isPaletteExpanded)}
                  className="w-full flex items-center justify-between text-left text-xs font-bold text-zinc-300 hover:text-white transition cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Brain className="h-4 w-4 text-indigo-400" />
                    <span>40-Question Progress Board</span>
                    <span className="text-[10px] bg-zinc-800/80 px-2 py-0.5 rounded-full text-zinc-400 font-mono">
                      {Object.keys(mockUserAnswers).length} / 40 Answered
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-indigo-400 font-semibold">
                    <span>{isPaletteExpanded ? "Hide Palette" : "Show Palette"}</span>
                    <ChevronRight className={`h-3 w-3 transition-transform duration-200 ${isPaletteExpanded ? "rotate-90" : ""}`} />
                  </div>
                </button>

                {isPaletteExpanded && (
                  <div className="mt-3 pt-3 border-t border-zinc-850/60">
                    <p className="text-[10px] text-zinc-500 mb-2.5 leading-relaxed">
                      Click any number to jump to its corresponding section and scroll directly to that question.
                    </p>
                    <div className="grid grid-cols-8 sm:grid-cols-10 gap-1.5 max-h-[160px] overflow-y-auto pr-1 scrollbar-thin">
                      {Array.from({ length: 40 }, (_, idx) => {
                        const qNum = idx + 1;
                        const userAns = mockUserAnswers[qNum];
                        const hasAnswer = !!userAns;
                        
                        // Find the question object to check correctness and find part
                        const qObj = MOCK_EXAM_QUESTIONS.find(mq => mq.questionNumber === qNum);
                        const qPart = qObj ? qObj.part : 1;
                        const isCorrect = qObj ? normalizeAndCompare(userAns, qObj.correctAnswer) : false;

                        // Background states
                        let bgClass = "bg-zinc-950 border-zinc-850 text-zinc-400 hover:border-zinc-700";
                        if (mockSubmitted) {
                          bgClass = isCorrect
                            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20"
                            : "bg-rose-500/10 border-rose-500/30 text-rose-400 hover:bg-rose-500/20";
                        } else if (hasAnswer) {
                          bgClass = "bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-700";
                        }

                        // Determine active highlighting if the question belongs to current active mock section
                        const isQuestionInActivePart = qPart === (mockActivePassageIdx + 1);
                        const borderActiveStyle = isQuestionInActivePart
                          ? "ring-2 ring-indigo-500/50 ring-offset-2 ring-offset-zinc-950"
                          : "";

                        return (
                          <button
                            key={qNum}
                            onClick={() => {
                              // 1. Switch active passage index if needed
                              setMockActivePassageIdx(qPart - 1);
                              // 2. Scroll to element
                              setTimeout(() => {
                                const el = document.getElementById(`mock-q-${qNum}`);
                                if (el) {
                                  el.scrollIntoView({ behavior: "smooth", block: "center" });
                                  // Highlight effect
                                  el.classList.add("ring-2", "ring-indigo-500/30");
                                  setTimeout(() => {
                                    el.classList.remove("ring-2", "ring-indigo-500/30");
                                  }, 1500);
                                }
                              }, 100);
                            }}
                            className={`h-7 w-7 text-[10px] font-bold rounded-lg border text-center transition flex items-center justify-center cursor-pointer ${bgClass} ${borderActiveStyle}`}
                            title={`Question ${qNum}`}
                          >
                            {qNum}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="p-6 overflow-y-auto space-y-6 flex-1 scrollbar-thin">
                <div className="space-y-6 text-left">
                  {currentMockQuestions.map((q) => {
                    const userAns = mockUserAnswers[q.questionNumber];
                    const isCorrect = normalizeAndCompare(userAns, q.correctAnswer);

                    return (
                      <div
                        key={q.questionNumber}
                        id={`mock-q-${q.questionNumber}`}
                        className={`p-4 md:p-5 rounded-2xl border transition duration-200 break-words ${
                          mockSubmitted
                            ? isCorrect
                              ? "border-emerald-500/30 bg-emerald-500/5"
                              : "border-rose-500/30 bg-rose-50/5"
                            : "border-zinc-800 bg-zinc-900/10 hover:border-zinc-700"
                        }`}
                      >
                        <div className="flex gap-2.5 items-start">
                          <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-300 shrink-0 mt-0.5">
                            Q{q.questionNumber}
                          </span>
                          <div className="space-y-3 w-full">
                            <p className="text-sm font-bold text-zinc-100 leading-snug break-words">
                              {q.questionText}
                            </p>

                            {/* Options if Multiple Choice */}
                            {q.questionType === "multiple-choice" && q.options && q.options.length > 0 ? (
                              <div className="space-y-2 mt-2">
                                {q.options.map((opt, optIdx) => {
                                  const letters = ["A", "B", "C", "D"];
                                  const letter = letters[optIdx];
                                  const isSelected = userAns === letter;
                                  const optText = opt.replace(/^[A-D][\.\)\s]*/i, "");
                                  return (
                                    <button
                                      key={opt}
                                      disabled={mockSubmitted}
                                      onClick={() => handleMockAnswerSelect(q.questionNumber, letter)}
                                      className={`w-full text-left px-3.5 py-2.5 text-xs rounded-xl border font-medium transition duration-150 flex items-start justify-between gap-3 break-words ${
                                        isSelected
                                          ? "bg-indigo-600 border-indigo-600 text-white"
                                          : "bg-zinc-900/60 border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700 text-zinc-300"
                                      } ${mockSubmitted ? "cursor-not-allowed" : "cursor-pointer"}`}
                                    >
                                      <span className="flex-1 min-w-0 break-words text-left">
                                        <span className="font-bold mr-1.5">{letter}.</span>
                                        {optText}
                                      </span>
                                      {mockSubmitted && normalizeAndCompare(letter, q.correctAnswer) && (
                                        <span className="text-[10px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded-md shrink-0">Correct</span>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            ) : (
                              /* Options for True/False/Not Given */
                              <div className="flex flex-wrap gap-2 mt-2">
                                {["True", "False", "Not Given"].map(val => {
                                  const isSelected = userAns === val;
                                  return (
                                    <button
                                      key={val}
                                      disabled={mockSubmitted}
                                      onClick={() => handleMockAnswerSelect(q.questionNumber, val)}
                                      className={`px-4 py-2 text-xs font-semibold rounded-xl border transition duration-150 cursor-pointer ${
                                        isSelected
                                          ? "bg-indigo-600 border-indigo-600 text-white"
                                          : "bg-zinc-900/60 border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700 text-zinc-300"
                                      } ${mockSubmitted ? "cursor-not-allowed" : ""}`}
                                    >
                                      {val}
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            {/* Interactive Corrective Icons */}
                            {mockSubmitted && (
                              <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between">
                                <span className="text-xs font-semibold flex items-center gap-1.5">
                                  {isCorrect ? (
                                    <span className="text-emerald-400 flex items-center gap-1">
                                      <CheckCircle className="h-4 w-4 text-emerald-500" /> Correct
                                    </span>
                                  ) : (
                                    <span className="text-rose-400 flex items-center gap-1">
                                      <AlertCircle className="h-4 w-4 text-rose-500" /> Incorrect (Your ans: {userAns || "None"})
                                    </span>
                                  )}
                                </span>
                                <span className="text-xs font-bold text-zinc-500">
                                  Correct: <span className="text-indigo-400">{q.correctAnswer}</span>
                                </span>
                              </div>
                            )}

                            {/* Explanations shown only after submit */}
                            {mockSubmitted && q.explanation && (
                              <div className="mt-3 bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 text-xs text-zinc-400 leading-relaxed break-words">
                                <div className="flex gap-1.5 items-center font-bold text-indigo-400 mb-1">
                                  <HelpCircle className="h-3.5 w-3.5" /> Explanation
                                </div>
                                {q.explanation}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Submitting Actions */}
              <div className="border-t border-zinc-800 px-6 py-4 bg-[#0d0d0d] flex justify-between items-center shrink-0">
                <div className="text-[10px] text-zinc-500 font-medium">
                  {Object.keys(mockUserAnswers).length} / 40 Questions Answered
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => exportMockExamSessionToPDF(MOCK_EXAM_PASSAGES, MOCK_EXAM_QUESTIONS, mockUserAnswers, mockScore)}
                    className="px-5 py-2.5 text-sm font-semibold bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded-xl transition duration-150 flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="h-4 w-4" />
                    Export PDF
                  </button>
                  {mockSubmitted ? (
                    <button
                      onClick={handleResetMockExam}
                      className="px-5 py-2.5 text-sm font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl transition duration-150 flex items-center gap-1.5 cursor-pointer border border-zinc-700/60"
                    >
                      <RefreshCw className="h-4 w-4" />
                      Try Again
                    </button>
                  ) : (
                    <button
                      onClick={handleMockSubmit}
                      className="px-6 py-2.5 text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md shadow-indigo-950/20 transition duration-150 flex items-center gap-1.5 cursor-pointer border border-indigo-500"
                    >
                      <Send className="h-4 w-4" />
                      Submit Mock Exam
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- PRACTICE MODE MODALS --- */}
      {/* MODAL: AI TOPIC GENERATOR */}
      <AnimatePresence>
        {showTopicModal && (
          <div className="fixed inset-0 bg-[#0a0a0a]/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#121212] rounded-3xl p-6 md:p-8 w-full max-w-md shadow-2xl text-left border border-zinc-800 space-y-4"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-bold text-white">Custom AI Passage Generator</h3>
                  <p className="text-xs text-zinc-400">Provide an academic or educational topic</p>
                </div>
                <button onClick={() => setShowTopicModal(false)} className="text-zinc-500 hover:text-white text-lg cursor-pointer">✕</button>
              </div>

              <form onSubmit={handleGenerateAIPassage} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-300">IELTS Passage Topic</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Climate change and desertification, Medieval architecture"
                    value={customTopic}
                    onChange={(e) => setCustomTopic(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/25"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowTopicModal(false)}
                    className="px-4 py-2 text-xs font-bold text-zinc-400 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 rounded-xl transition cursor-pointer flex items-center gap-1"
                  >
                    <X className="h-3.5 w-3.5" />
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 border border-indigo-500 text-white rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Generate
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: PASTE PASSAGE TEXT */}
      <AnimatePresence>
        {showPasteModal && (
          <div className="fixed inset-0 bg-[#0a0a0a]/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#121212] rounded-3xl p-6 md:p-8 w-full max-w-2xl shadow-2xl text-left border border-zinc-800 space-y-4"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-bold text-white">Analyze Custom Text</h3>
                  <p className="text-xs text-zinc-400">Paste any text, and Gemini will generate 5 relevant questions.</p>
                </div>
                <button onClick={() => setShowPasteModal(false)} className="text-zinc-500 hover:text-white text-lg cursor-pointer">✕</button>
              </div>

              <form onSubmit={handleUploadCustomPassage} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-300 font-medium">Reading Passage Body Text</label>
                  <textarea
                    required
                    rows={12}
                    placeholder="Paste your text here (minimum 100 words)..."
                    value={customPassageText}
                    onChange={(e) => setCustomPassageText(e.target.value)}
                    className="w-full p-4 text-sm bg-[#0d0d0d] border border-zinc-800 rounded-xl text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/25 leading-relaxed font-normal"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowPasteModal(false)}
                    className="px-4 py-2 text-xs font-bold text-zinc-400 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 rounded-xl transition cursor-pointer flex items-center gap-1"
                  >
                    <X className="h-3.5 w-3.5" />
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 border border-indigo-500 text-white rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Create Questions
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
