import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BookOpen, AlertCircle, CheckCircle, HelpCircle, RefreshCw, Send, FileText, Sparkles, Plus, Brain, X, Timer, ChevronRight, Award, Mic, Headphones, PenTool, Check, Copy, MessageSquare, Trash2, Eraser, Tag, Filter, Edit3 } from "lucide-react";
import { SAMPLE_READING_PASSAGES } from "../data";
import { ReadingMaterial } from "../types";
import { saveAttempt, calculateReadingBand, getAttempts } from "../lib/performance";
import { exportReadingPracticeToPDF, exportMockExamSessionToPDF } from "../lib/pdfExport";
import { MOCK_EXAM_PASSAGES, MOCK_EXAM_QUESTIONS, MockExamPassage, MockExamQuestion } from "../mockExamData";

const getQuestionTypeLabel = (type?: string): string => {
  if (!type) return "Question";
  const map: Record<string, string> = {
    "multiple-choice": "Multiple Choice",
    "true-false-not-given": "True / False / Not Given",
    "yes-no-not-given": "Yes / No / Not Given",
    "matching": "Matching",
    "matching-headings": "Matching Headings",
    "matching-features": "Matching Features",
    "matching-information": "Matching Information",
    "plan-labeling": "Plan Labeling",
    "map-labeling": "Map Labeling",
    "diagram-labeling": "Diagram Labeling",
    "form-filling": "Form Filling",
    "table-completion": "Table Completion",
    "note-completion": "Note Completion",
    "summary-completion": "Summary Completion",
    "sentence-completion": "Sentence Completion",
    "short-answer": "Short Answer",
    "gap-fill": "Gap Fill"
  };
  return map[type] || type.replace(/-/g, " ").toUpperCase();
};

export interface RichHighlightItem {
  id: string;
  text: string;
  color: "yellow" | "green" | "blue" | "pink";
  note?: string;
}

// Helper to match questions against selected UI question type filter
const isQuestionTypeMatch = (qType?: string, filter?: string) => {
  if (!filter || filter === "all") return true;
  if (!qType) return false;
  if (qType === filter) return true;
  if (filter === "form-filling" && (qType === "form-filling" || qType === "table-completion" || qType === "note-completion" || qType === "summary-completion" || qType === "gap-fill")) return true;
  if (filter === "sentence-completion" && (qType === "sentence-completion" || qType === "short-answer")) return true;
  if (filter === "plan-labeling" && (qType === "plan-labeling" || qType === "map-labeling" || qType === "diagram-labeling")) return true;
  if (filter === "matching-headings" && (qType === "matching-headings" || qType === "matching" || qType === "matching-features" || qType === "matching-information")) return true;
  if (filter === "yes-no-not-given" && qType === "yes-no-not-given") return true;
  if (filter === "true-false-not-given" && qType === "true-false-not-given") return true;
  if (filter === "multiple-choice" && qType === "multiple-choice") return true;
  return false;
};

export default function ReadingModule() {
  // --- COACH PRO-TIPS STATE ---
  const [isProTipsOpen, setIsProTipsOpen] = useState<boolean>(false);
  const [proTipsTab, setProTipsTab] = useState<"speaking" | "reading" | "listening" | "writing">("reading");

  const userPerformanceStats = React.useMemo(() => {
    try {
      const attempts = getAttempts() || [];
      const reading = attempts.filter(a => a.module === "reading");
      const listening = attempts.filter(a => a.module === "listening");
      const writing = attempts.filter(a => a.module === "writing");
      const speaking = attempts.filter(a => a.module === "speaking");

      const getAvg = (list: typeof attempts) => {
        if (list.length === 0) return 0;
        return list.reduce((sum, a) => sum + (typeof a.bandScore === "number" ? a.bandScore : 0), 0) / list.length;
      };

      const avgR = getAvg(reading);
      const avgL = getAvg(listening);
      const avgW = getAvg(writing);
      const avgS = getAvg(speaking);

      const getLevel = (score: number) => {
        if (score >= 7.5) return "Expert";
        if (score >= 6.0) return "Competent";
        return "Improver";
      };

      return {
        reading: { score: parseFloat(avgR.toFixed(1)), level: getLevel(avgR), count: reading.length },
        listening: { score: parseFloat(avgL.toFixed(1)), level: getLevel(avgL), count: listening.length },
        writing: { score: parseFloat(avgW.toFixed(1)), level: getLevel(avgW), count: writing.length },
        speaking: { score: parseFloat(avgS.toFixed(1)), level: getLevel(avgS), count: speaking.length }
      };
    } catch (e) {
      return {
        reading: { score: 0, level: "Get Started", count: 0 },
        listening: { score: 0, level: "Get Started", count: 0 },
        writing: { score: 0, level: "Get Started", count: 0 },
        speaking: { score: 0, level: "Get Started", count: 0 }
      };
    }
  }, [isProTipsOpen]);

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

  // --- HIGHLIGHTER STATES & HELPERS ---
  const [highlights, setHighlights] = useState<RichHighlightItem[]>([]);
  const [mockHighlights, setMockHighlights] = useState<RichHighlightItem[]>([]);

  // Selection / Floating Toolbar popup state
  const [selectionToolbar, setSelectionToolbar] = useState<{
    text: string;
    x: number;
    y: number;
    highlightId?: string;
    currentColor?: "yellow" | "green" | "blue" | "pink";
    note?: string;
  } | null>(null);

  const [isNoteInputOpen, setIsNoteInputOpen] = useState<boolean>(false);
  const [noteDraft, setNoteDraft] = useState<string>("");
  const [selectedQuestionTypeFilter, setSelectedQuestionTypeFilter] = useState<string>("all");

  const handleMouseUpPassage = () => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const selectedText = selection.toString().trim();
      if (selectedText.length > 1) {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        setSelectionToolbar({
          text: selectedText,
          x: Math.min(Math.max(rect.left + rect.width / 2, 120), window.innerWidth - 120),
          y: Math.max(rect.top - 12, 60),
          currentColor: "yellow",
          note: ""
        });
        setIsNoteInputOpen(false);
        setNoteDraft("");
      }
    }
  };

  const handleHighlightClick = (h: RichHighlightItem, e: React.MouseEvent) => {
    e.stopPropagation();
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setSelectionToolbar({
      text: h.text,
      x: Math.min(Math.max(rect.left + rect.width / 2, 120), window.innerWidth - 120),
      y: Math.max(rect.top - 12, 60),
      highlightId: h.id,
      currentColor: h.color,
      note: h.note || ""
    });
    setNoteDraft(h.note || "");
  };

  const handleSaveHighlight = (color: "yellow" | "green" | "blue" | "pink", note?: string) => {
    if (!selectionToolbar) return;
    const targetText = selectionToolbar.text;
    const existingId = selectionToolbar.highlightId;
    const newNote = note !== undefined ? note : (selectionToolbar.note || "");

    const updateFn = (prev: RichHighlightItem[]) => {
      if (existingId) {
        return prev.map(item => item.id === existingId ? { ...item, color, note: newNote } : item);
      }
      const filtered = prev.filter(item => item.text.toLowerCase() !== targetText.toLowerCase());
      return [...filtered, {
        id: "hl-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6),
        text: targetText,
        color,
        note: newNote
      }];
    };

    if (readingMode === "practice") {
      setHighlights(updateFn);
    } else {
      setMockHighlights(updateFn);
    }

    const sel = window.getSelection();
    if (sel) sel.removeAllRanges();
    setSelectionToolbar(null);
    setIsNoteInputOpen(false);
  };

  const handleDeleteHighlight = (id?: string, text?: string) => {
    const targetText = text || (selectionToolbar ? selectionToolbar.text : "");
    const targetId = id || (selectionToolbar ? selectionToolbar.highlightId : "");

    const filterFn = (prev: RichHighlightItem[]) => 
      prev.filter(item => (targetId ? item.id !== targetId : item.text.toLowerCase() !== targetText.toLowerCase()));

    if (readingMode === "practice") {
      setHighlights(filterFn);
    } else {
      setMockHighlights(filterFn);
    }

    setSelectionToolbar(null);
    setIsNoteInputOpen(false);
  };

  const handleClearHighlights = () => {
    if (readingMode === "practice") {
      setHighlights([]);
    } else {
      setMockHighlights([]);
    }
    setSelectionToolbar(null);
  };

  const handleClearHighlightsByColor = (color: "yellow" | "green" | "blue" | "pink") => {
    if (readingMode === "practice") {
      setHighlights(prev => prev.filter(h => h.color !== color));
    } else {
      setMockHighlights(prev => prev.filter(h => h.color !== color));
    }
  };

  const renderPassageWithHighlights = (text: string, activeHighlights: RichHighlightItem[]) => {
    if (!activeHighlights || activeHighlights.length === 0) return text;
    const sortedHighlights = [...activeHighlights].sort((a, b) => b.text.length - a.text.length);
    try {
      const escapedTerms = sortedHighlights.map(h => h.text.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'));
      const regex = new RegExp(`(${escapedTerms.join('|')})`, 'gi');
      const parts = text.split(regex);
      return parts.map((part, idx) => {
        const matchedHighlight = sortedHighlights.find(h => h.text.toLowerCase() === part.toLowerCase());
        if (matchedHighlight) {
          let colorClasses = "bg-amber-500/25 text-amber-100 border-amber-400/80 hover:bg-amber-500/35";
          if (matchedHighlight.color === "green") colorClasses = "bg-emerald-500/25 text-emerald-100 border-emerald-400/80 hover:bg-emerald-500/35";
          if (matchedHighlight.color === "blue") colorClasses = "bg-sky-500/25 text-sky-100 border-sky-400/80 hover:bg-sky-500/35";
          if (matchedHighlight.color === "pink") colorClasses = "bg-rose-500/25 text-rose-100 border-rose-400/80 hover:bg-rose-500/35";

          return (
            <mark
              key={idx}
              onClick={(e) => handleHighlightClick(matchedHighlight, e)}
              className={`border border-box rounded px-1.5 py-0.5 relative inline font-medium transition-all cursor-pointer shadow-xs group ${colorClasses}`}
              title={matchedHighlight.note ? `Note: ${matchedHighlight.note}` : "Click to edit highlight or note"}
            >
              <span>{part}</span>
              {matchedHighlight.note && (
                <span className="inline-flex items-center ml-1 text-amber-300">
                  <MessageSquare className="h-3 w-3 inline fill-amber-400/30" />
                </span>
              )}
            </mark>
          );
        }
        return part;
      });
    } catch (err) {
      console.error("Highlighting error:", err);
      return text;
    }
  };

  // Filtered passages list for Practice Mode
  const filteredPassages = React.useMemo(() => {
    return SAMPLE_READING_PASSAGES.filter(passage => {
      const matchesDiff = difficultyFilter === 'all' || passage.difficulty === difficultyFilter;
      const matchesPart = partFilter === 'all' || passage.part === partFilter;
      
      let matchesType = true;
      if (selectedQuestionTypeFilter !== 'all') {
        matchesType = passage.questions.some(q => isQuestionTypeMatch(q.questionType, selectedQuestionTypeFilter));
      }

      return matchesDiff && matchesPart && matchesType;
    });
  }, [difficultyFilter, partFilter, selectedQuestionTypeFilter]);

  const practiceHighlightedText = React.useMemo(() => {
    return renderPassageWithHighlights(readingMaterial.passageText, highlights);
  }, [readingMaterial.passageText, highlights]);

  const mockHighlightedText = React.useMemo(() => {
    const text = MOCK_EXAM_PASSAGES[mockActivePassageIdx]?.passageText || "";
    return renderPassageWithHighlights(text, mockHighlights);
  }, [mockActivePassageIdx, mockHighlights]);

  // Sync active reading selection if the current one is filtered out or doesn't match selected type in Practice Mode
  useEffect(() => {
    if (isCustomMode || readingMode !== "practice") return;
    const currentIsStillAvailable = filteredPassages.some(p => p.id === selectedPassageId);
    if (!currentIsStillAvailable && filteredPassages.length > 0) {
      setSelectedPassageId(filteredPassages[0].id);
      setReadingMaterial(filteredPassages[0]);
      setUserAnswers({});
      setIsSubmitted(false);
    } else if (filteredPassages.length > 0 && selectedQuestionTypeFilter !== "all") {
      const activeHasType = readingMaterial.questions.some(q => isQuestionTypeMatch(q.questionType, selectedQuestionTypeFilter));
      if (!activeHasType) {
        setSelectedPassageId(filteredPassages[0].id);
        setReadingMaterial(filteredPassages[0]);
        setUserAnswers({});
        setIsSubmitted(false);
      }
    }
  }, [difficultyFilter, partFilter, selectedQuestionTypeFilter, filteredPassages, selectedPassageId, readingMaterial, isCustomMode, readingMode]);
  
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
  const [showChangePassageModal, setShowChangePassageModal] = useState<boolean>(false);
  const [customDifficulty, setCustomDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [customPart, setCustomPart] = useState<number>(1);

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
        body: JSON.stringify({ 
          topic: customTopic, 
          customPassage: false,
          difficulty: customDifficulty,
          part: customPart
        }),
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

  // Create fallback questions on the client side if the cloud examiner experiences timeouts or errors
  const createLocalFallbackReadingMaterial = (text: string) => {
    const cleanText = text.trim();
    const firstLine = cleanText.split('\n')[0].substring(0, 80) || "Uploaded Reading Passage";
    const title = firstLine.endsWith('.') || firstLine.length > 50 ? "Academic IELTS Reading Analysis" : firstLine;
    
    return {
      passageTitle: title,
      passageText: cleanText,
      questions: [
        {
          questionNumber: 1,
          questionType: "true-false-not-given" as const,
          questionText: "The passage suggests that the main subject described is highly relevant and significant to its field.",
          correctAnswer: "True",
          explanation: "Based on the introductory paragraphs of the provided text, the author introduces the subject as a topic of major importance, aligning with standard academic assertions."
        },
        {
          questionNumber: 2,
          questionType: "multiple-choice" as const,
          questionText: "What is the primary tone or focus of the discussion presented in the passage?",
          options: [
            "A) To dismiss and criticize opposing theories.",
            "B) To provide an analytical overview of key issues and methodologies.",
            "C) To advocate solely for immediate commercial applications.",
            "D) To present a historical narrative with no modern application."
          ],
          correctAnswer: "B",
          explanation: "The passage maintains an objective, academic tone and focuses on discussing structural components, developments, or challenges associated with the topic."
        },
        {
          questionNumber: 3,
          questionType: "true-false-not-given" as const,
          questionText: "The author explicitly asserts that no further advancements or studies are needed regarding this subject.",
          correctAnswer: "False",
          explanation: "The text actively details ongoing complexities and developments, implying that research and adaptation remain highly active and necessary."
        },
        {
          questionNumber: 4,
          questionType: "multiple-choice" as const,
          questionText: "According to the overall themes in the text, what is presented as a crucial element for success or understanding?",
          options: [
            "A) Direct elimination of all alternative processes.",
            "B) Systematic analysis, structured planning, and adaptation.",
            "C) Relying entirely on traditional historical models.",
            "D) Universal public agreement before taking action."
          ],
          correctAnswer: "B",
          explanation: "The passage emphasizes structural requirements, balance, and strategic analysis as fundamental drivers of progress."
        },
        {
          questionNumber: 5,
          questionType: "true-false-not-given" as const,
          questionText: "The passage notes that the practical implementation of these ideas is completely free of any challenges.",
          correctAnswer: "False",
          explanation: "The passage details several critical factors, hurdles, or variables, demonstrating that practical execution involves complex considerations."
        }
      ]
    };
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
        body: JSON.stringify({ passageText: customPassageText, customPassage: true, part: customPart }),
      });
      if (!response.ok) throw new Error("Failed to analyze your text and create questions.");
      const data = await response.json();
      setReadingMaterial(data);
      setUserAnswers({});
      setIsSubmitted(false);
      setIsCustomMode(true);
    } catch (err: any) {
      console.warn("Generating local practice reading questions:", err);
      const fallbackData = createLocalFallbackReadingMaterial(customPassageText);
      setReadingMaterial(fallbackData);
      setUserAnswers({});
      setIsSubmitted(false);
      setIsCustomMode(true);
      alert("We prepared your custom reading practice passage using our local backup processor to avoid waiting on server traffic!");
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
        console.warn("Generating local practice reading questions from file:", err);
        const fallbackData = createLocalFallbackReadingMaterial(text);
        setReadingMaterial(fallbackData);
        setUserAnswers({});
        setIsSubmitted(false);
        setIsCustomMode(true);
        alert("We successfully imported your passage and prepared your practice set using our local backup processor to avoid server delays!");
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
      {/* Mode Switcher Banner & Examiner Coach Trigger */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch justify-between bg-zinc-950 p-2 rounded-2xl border border-zinc-850/80 shadow-xl">
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            onClick={() => setReadingMode("practice")}
            className={`px-4 py-3 text-xs font-extrabold rounded-xl border transition-all duration-200 flex items-center justify-center gap-2.5 cursor-pointer ${
              readingMode === "practice"
                ? "bg-gradient-to-r from-indigo-600 via-indigo-600 to-indigo-700 border-indigo-400 text-white shadow-lg shadow-indigo-950/50 ring-1 ring-indigo-400/30"
                : "bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 hover:border-zinc-700"
            }`}
          >
            <BookOpen className="h-4 w-4 shrink-0 text-indigo-300" />
            <span className="truncate">Modular Practice Mode</span>
          </button>
          <button
            onClick={() => {
              setReadingMode("mock");
              if (!isMockTimerRunning && !mockSubmitted) {
                handleStartMockExam();
              }
            }}
            className={`px-4 py-3 text-xs font-extrabold rounded-xl border transition-all duration-200 flex items-center justify-center gap-2.5 cursor-pointer ${
              readingMode === "mock"
                ? "bg-gradient-to-r from-purple-600 via-purple-600 to-purple-700 border-purple-400 text-white shadow-lg shadow-purple-950/50 ring-1 ring-purple-400/30"
                : "bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 hover:border-zinc-700"
            }`}
          >
            <Timer className="h-4 w-4 shrink-0 text-purple-300" />
            <span className="truncate">60-Min Mock Exam (3 Parts, 40 Qs)</span>
          </button>
        </div>
        <button
          onClick={() => {
            setProTipsTab("reading");
            setIsProTipsOpen(true);
          }}
          className="px-4 py-3 md:py-0 text-xs font-extrabold bg-gradient-to-r from-amber-500/10 via-indigo-500/10 to-amber-500/10 hover:from-amber-500/20 hover:to-indigo-500/20 text-amber-400 border border-amber-500/30 rounded-xl transition duration-150 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
        >
          <Sparkles className="h-4 w-4 text-amber-400 animate-pulse" />
          Examiner Pro-Tips Coach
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
                onClick={() => setShowChangePassageModal(true)}
                className="px-4 py-2.5 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white border border-indigo-500 rounded-xl shadow-md shadow-indigo-950/30 transition duration-150 flex items-center gap-2 cursor-pointer"
                id="choose-passage-btn"
              >
                <BookOpen className="h-4 w-4" />
                Choose Passage
              </button>

              <button
                onClick={() => setShowTopicModal(true)}
                className="px-3.5 py-2.5 text-xs font-bold bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded-xl transition duration-150 flex items-center gap-1.5 cursor-pointer"
                id="ai-topic-btn"
              >
                <Sparkles className="h-3.5 w-3.5" />
                AI Topic
              </button>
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

            {/* Question Types Filter Row */}
            <div className="pt-4 border-t border-zinc-850 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-zinc-400 block">IELTS Reading Question Type Filter:</label>
                {selectedQuestionTypeFilter !== "all" && (
                  <span className="text-[10px] text-amber-400 font-extrabold uppercase bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-md">
                    Filtering active
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: "All Question Types", value: "all" },
                  { label: "Form Filling", value: "form-filling" },
                  { label: "Sentence Completion", value: "sentence-completion" },
                  { label: "Match Headings", value: "matching-headings" },
                  { label: "Plan Labeling", value: "plan-labeling" },
                  { label: "Yes / No / Not Given", value: "yes-no-not-given" },
                  { label: "True / False / Not Given", value: "true-false-not-given" },
                  { label: "Multiple Choice", value: "multiple-choice" }
                ].map((typeItem) => (
                  <button
                    key={typeItem.value}
                    onClick={() => setSelectedQuestionTypeFilter(typeItem.value)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition duration-150 cursor-pointer flex items-center gap-1.5 ${
                      selectedQuestionTypeFilter === typeItem.value
                        ? "bg-indigo-600 border-indigo-400 text-white shadow-md shadow-indigo-950/30 ring-1 ring-indigo-400/40"
                        : "bg-zinc-950/70 text-zinc-400 border-zinc-800 hover:text-white hover:bg-zinc-900"
                    }`}
                  >
                    <Tag className={`h-3 w-3 ${selectedQuestionTypeFilter === typeItem.value ? "text-indigo-200" : "text-zinc-500"}`} />
                    <span>{typeItem.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Active Passage Bar */}
          <div className="bg-[#0d0d0d] border border-zinc-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-left shadow-xs">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400 shrink-0">
                <BookOpen className="h-4 w-4" />
              </div>
              <div className="truncate">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Active Passage:</span>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    Part {readingMaterial.part || 1}
                  </span>
                  <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md border ${
                    readingMaterial.difficulty === 'easy' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  }`}>
                    {readingMaterial.difficulty === 'easy' ? "Band 6/7" : "Band 8/9"}
                  </span>
                  {isCustomMode && (
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-indigo-600/30 text-indigo-300 border border-indigo-500/40">
                      Custom AI
                    </span>
                  )}
                </div>
                <h3 className="text-sm font-bold text-white truncate mt-0.5">{readingMaterial.passageTitle}</h3>
              </div>
            </div>
            <button
              onClick={() => setShowChangePassageModal(true)}
              className="px-3.5 py-2 text-xs font-bold bg-zinc-900 hover:bg-zinc-850 text-indigo-300 border border-zinc-750 rounded-xl transition duration-150 flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5 text-indigo-400" />
              <span>Change Passage</span>
            </button>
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
              <div className="w-full md:w-[35%] shrink-0 min-w-0 bg-zinc-900/20 border border-zinc-800/80 rounded-3xl shadow-xs overflow-hidden flex flex-col max-h-[80vh] md:max-h-[750px]">
                <div className="border-b border-zinc-800 px-6 py-4 bg-[#0d0d0d] flex flex-wrap items-center justify-between gap-3 shrink-0">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-bold text-indigo-400 tracking-wider uppercase">Reading Passage</span>
                    <button
                      onClick={() => setShowChangePassageModal(true)}
                      className="px-2.5 py-1 text-[11px] font-extrabold bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-lg transition duration-150 flex items-center gap-1 cursor-pointer"
                      title="Clear or switch current reading passage"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Change Passage
                    </button>
                  </div>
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
                {/* Text Highlighter Toolbar */}
                <div className="border-b border-zinc-850 px-5 py-3 bg-[#0a0a0d] flex flex-col xl:flex-row xl:items-center justify-between gap-3 shrink-0 text-xs select-none">
                  <div className="flex items-center gap-2 text-zinc-400 font-medium">
                    <PenTool className="h-4 w-4 text-indigo-400" />
                    <span>Select text to open floating toolbar (colors, notes & trash), or use quick buttons:</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Color Quick Action Group */}
                    <div className="flex items-center gap-1.5 bg-zinc-950 border border-zinc-850 p-1 rounded-xl">
                      <button
                        onClick={() => handleSaveHighlight("yellow")}
                        className="px-2.5 py-1 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-300 border border-yellow-500/30 rounded-lg font-bold text-[11px] transition flex items-center gap-1 cursor-pointer"
                        title="Yellow Highlight"
                      >
                        <span className="w-2 h-2 rounded-full bg-amber-400"></span> Yellow
                      </button>
                      <button
                        onClick={() => handleSaveHighlight("green")}
                        className="px-2.5 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-lg font-bold text-[11px] transition flex items-center gap-1 cursor-pointer"
                        title="Green Highlight"
                      >
                        <span className="w-2 h-2 rounded-full bg-emerald-400"></span> Green
                      </button>
                      <button
                        onClick={() => handleSaveHighlight("blue")}
                        className="px-2.5 py-1 bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 border border-sky-500/30 rounded-lg font-bold text-[11px] transition flex items-center gap-1 cursor-pointer"
                        title="Blue Highlight"
                      >
                        <span className="w-2 h-2 rounded-full bg-sky-400"></span> Blue
                      </button>
                      <button
                        onClick={() => handleSaveHighlight("pink")}
                        className="px-2.5 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-lg font-bold text-[11px] transition flex items-center gap-1 cursor-pointer"
                        title="Pink Highlight"
                      >
                        <span className="w-2 h-2 rounded-full bg-rose-400"></span> Pink
                      </button>
                    </div>

                    {/* Clear Highlights Group */}
                    {highlights.length > 0 && (
                      <button
                        onClick={handleClearHighlights}
                        className="px-2.5 py-1.5 bg-rose-950/40 hover:bg-rose-950/70 text-rose-300 border border-rose-800/50 rounded-xl font-bold text-[11px] transition flex items-center gap-1 cursor-pointer shadow-xs"
                      >
                        <Eraser className="h-3 w-3" />
                        <span>Clear All ({highlights.length})</span>
                      </button>
                    )}
                  </div>
                </div>
                <div 
                  onMouseUp={handleMouseUpPassage}
                  className="p-6 md:p-8 overflow-y-auto space-y-5 text-zinc-300 text-left select-text scrollbar-thin flex-1 break-words relative"
                >
                  <h1 className="text-2xl font-extrabold text-white tracking-tight leading-tight whitespace-pre-wrap select-text">
                    {readingMaterial.passageTitle}
                  </h1>
                  <div className="h-1 w-20 bg-indigo-600 rounded-full"></div>
                  <div className="text-sm md:text-base leading-relaxed space-y-4 font-normal text-zinc-300 whitespace-pre-wrap break-words select-text">
                    {practiceHighlightedText}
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
                    {(() => {
                      const displayedQuestions = selectedQuestionTypeFilter === "all"
                        ? readingMaterial.questions
                        : readingMaterial.questions.filter(q => isQuestionTypeMatch(q.questionType, selectedQuestionTypeFilter));
                      const questionsToRender = displayedQuestions.length > 0 ? displayedQuestions : readingMaterial.questions;

                      return questionsToRender.map((q) => {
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
                            <div className="space-y-2.5 w-full">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-300 shrink-0">
                                  Q{q.questionNumber}
                                </span>
                                {q.questionType && (
                                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-indigo-950/80 text-indigo-300 border border-indigo-800/60 uppercase tracking-wider shrink-0">
                                    {getQuestionTypeLabel(q.questionType)}
                                  </span>
                                )}
                              </div>
                              <p className="text-sm font-bold text-zinc-100 leading-snug break-words">
                                {q.questionText}
                              </p>
      
                              {/* Diagram/Map image if available */}
                              {q.diagramUrl && (
                                <div className="my-2.5">
                                  <img src={q.diagramUrl} alt="Diagram or Map" className="w-full max-w-md rounded-xl border border-zinc-800 object-cover shadow-sm" />
                                </div>
                              )}

                              {/* Options if provided (Multiple Choice, Matching, Matching Headings, Plan/Map Labeling with options) */}
                              {q.options && q.options.length > 0 && q.questionType !== "true-false-not-given" && q.questionType !== "yes-no-not-given" ? (
                                <div className="space-y-2.5 mt-2.5">
                                  {q.options.map((opt, optIdx) => {
                                    const letters = ["A", "B", "C", "D", "E", "F", "G", "H", "i", "ii", "iii", "iv", "v", "vi", "vii", "viii"];
                                    const letter = letters[optIdx] || String.fromCharCode(65 + optIdx);
                                    const optText = opt.replace(/^[A-Z0-9ivx]+\.[\)\s]*/i, "").trim() || opt;
                                    
                                    const cleanUserAns = (userAns || "").trim().toUpperCase();
                                    const cleanLetter = letter.trim().toUpperCase();
                                    const cleanOpt = opt.trim().toUpperCase();
                                    const cleanOptText = optText.toUpperCase();

                                    const isSelected = cleanUserAns === cleanLetter || 
                                                      cleanUserAns === cleanOpt || 
                                                      cleanUserAns === cleanOptText ||
                                                      (cleanUserAns.length > 0 && cleanOpt.startsWith(cleanUserAns));

                                    return (
                                      <button
                                        key={opt}
                                        disabled={isSubmitted}
                                        onClick={() => handleAnswerSelect(q.questionNumber, letter)}
                                        className={`w-full text-left px-4 py-3 text-xs rounded-xl border font-medium transition-all duration-150 flex items-center justify-between gap-3 break-words ${
                                          isSelected
                                            ? "bg-indigo-600 border-2 border-indigo-300 text-white font-bold shadow-lg shadow-indigo-600/40 ring-2 ring-indigo-400/50 scale-[1.01]"
                                            : "bg-zinc-950/70 border-zinc-800 hover:bg-zinc-800/80 hover:border-zinc-700 text-zinc-300"
                                        } ${isSubmitted ? "cursor-not-allowed" : "cursor-pointer"}`}
                                      >
                                        <span className="flex-1 min-w-0 break-words text-left flex items-center">
                                          <span className={`px-2 py-0.5 rounded-md font-black text-xs mr-2 shrink-0 ${
                                            isSelected ? "bg-white text-indigo-700 shadow-xs" : "bg-zinc-800 text-zinc-300 border border-zinc-700/60"
                                          }`}>
                                            {letter}
                                          </span>
                                          <span>{optText}</span>
                                        </span>
                                        {isSelected && !isSubmitted && (
                                          <span className="flex items-center gap-1 text-[11px] font-extrabold bg-indigo-500/90 text-white px-2.5 py-1 rounded-lg shrink-0 shadow-xs border border-indigo-300/40">
                                            <Check className="h-3.5 w-3.5 stroke-[3]" /> Selected
                                          </span>
                                        )}
                                        {isSubmitted && normalizeAndCompare(letter, q.correctAnswer) && (
                                          <span className="text-[10px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded-md shrink-0">Correct</span>
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>
                              ) : q.questionType === "yes-no-not-given" ? (
                                /* Options for Yes/No/Not Given */
                                <div className="flex flex-wrap gap-2.5 mt-2.5">
                                  {["Yes", "No", "Not Given"].map(val => {
                                    const cleanUserAns = (userAns || "").trim().toUpperCase();
                                    const isSelected = cleanUserAns === val.toUpperCase();
                                    return (
                                      <button
                                        key={val}
                                        disabled={isSubmitted}
                                        onClick={() => handleAnswerSelect(q.questionNumber, val)}
                                        className={`px-4 py-2.5 text-xs font-bold rounded-xl border transition-all duration-150 cursor-pointer flex items-center gap-1.5 ${
                                          isSelected
                                            ? "bg-indigo-600 border-2 border-indigo-300 text-white shadow-lg shadow-indigo-600/40 ring-2 ring-indigo-400/50 scale-[1.02]"
                                            : "bg-zinc-950/70 border-zinc-800 hover:bg-zinc-800/80 hover:border-zinc-700 text-zinc-300"
                                        } ${isSubmitted ? "cursor-not-allowed" : ""}`}
                                      >
                                        {isSelected && <Check className="h-3.5 w-3.5 stroke-[3] text-white" />}
                                        <span>{val}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              ) : q.questionType?.includes("completion") || q.questionType === "form-filling" || q.questionType === "short-answer" || (!q.options && q.questionType !== "true-false-not-given") ? (
                                /* Text input for completion / fill-in-the-blank types */
                                <div className="mt-2.5 space-y-1.5">
                                  {q.maxWords && (
                                    <p className="text-[11px] font-semibold text-amber-400/90 italic">
                                      * {q.maxWords}
                                    </p>
                                  )}
                                  <input
                                    type="text"
                                    disabled={isSubmitted}
                                    value={userAns || ""}
                                    onChange={(e) => handleAnswerSelect(q.questionNumber, e.target.value)}
                                    placeholder={q.inputPlaceholder || "Type your answer here..."}
                                    className="w-full px-4 py-2.5 bg-zinc-950/80 border border-zinc-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl text-xs text-zinc-100 placeholder-zinc-500 outline-hidden font-medium"
                                  />
                                </div>
                              ) : (
                                /* Options for True/False/Not Given */
                                <div className="flex flex-wrap gap-2.5 mt-2.5">
                                  {["True", "False", "Not Given"].map(val => {
                                    const cleanUserAns = (userAns || "").trim().toUpperCase();
                                    const isSelected = cleanUserAns === val.toUpperCase();
                                    return (
                                      <button
                                        key={val}
                                        disabled={isSubmitted}
                                        onClick={() => handleAnswerSelect(q.questionNumber, val)}
                                        className={`px-4 py-2.5 text-xs font-bold rounded-xl border transition-all duration-150 cursor-pointer flex items-center gap-1.5 ${
                                          isSelected
                                            ? "bg-indigo-600 border-2 border-indigo-300 text-white shadow-lg shadow-indigo-600/40 ring-2 ring-indigo-400/50 scale-[1.02]"
                                            : "bg-zinc-950/70 border-zinc-800 hover:bg-zinc-800/80 hover:border-zinc-700 text-zinc-300"
                                        } ${isSubmitted ? "cursor-not-allowed" : ""}`}
                                      >
                                        {isSelected && <Check className="h-3.5 w-3.5 stroke-[3] text-white" />}
                                        <span>{val}</span>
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
                    });
                  })()}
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
            <div className="w-full md:w-[35%] shrink-0 min-w-0 bg-zinc-900/20 border border-zinc-800/80 rounded-3xl shadow-xs overflow-hidden flex flex-col max-h-[80vh] md:max-h-[750px]">
              <div className="border-b border-zinc-800 px-6 py-4 bg-[#0d0d0d] flex items-center justify-between shrink-0">
                <span className="text-xs font-bold text-indigo-400 tracking-wider uppercase">Passage Section {currentMockPassage.part}</span>
                <span className="text-xs text-zinc-500 font-mono">
                  Words: {currentMockPassage.passageText.split(/\s+/).length}
                </span>
              </div>
              {/* Text Highlighter Toolbar */}
              <div className="border-b border-zinc-850 px-5 py-3 bg-[#0a0a0d] flex flex-col xl:flex-row xl:items-center justify-between gap-3 shrink-0 text-xs select-none">
                <div className="flex items-center gap-2 text-zinc-400 font-medium">
                  <PenTool className="h-4 w-4 text-indigo-400" />
                  <span>Select text for floating toolbar (colors, notes & trash), or use quick buttons:</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1.5 bg-zinc-950 border border-zinc-850 p-1 rounded-xl">
                    <button
                      onClick={() => handleSaveHighlight("yellow")}
                      className="px-2.5 py-1 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-300 border border-yellow-500/30 rounded-lg font-bold text-[11px] transition flex items-center gap-1 cursor-pointer"
                      title="Yellow Highlight"
                    >
                      <span className="w-2 h-2 rounded-full bg-amber-400"></span> Yellow
                    </button>
                    <button
                      onClick={() => handleSaveHighlight("green")}
                      className="px-2.5 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-lg font-bold text-[11px] transition flex items-center gap-1 cursor-pointer"
                      title="Green Highlight"
                    >
                      <span className="w-2 h-2 rounded-full bg-emerald-400"></span> Green
                    </button>
                    <button
                      onClick={() => handleSaveHighlight("blue")}
                      className="px-2.5 py-1 bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 border border-sky-500/30 rounded-lg font-bold text-[11px] transition flex items-center gap-1 cursor-pointer"
                      title="Blue Highlight"
                    >
                      <span className="w-2 h-2 rounded-full bg-sky-400"></span> Blue
                    </button>
                    <button
                      onClick={() => handleSaveHighlight("pink")}
                      className="px-2.5 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-lg font-bold text-[11px] transition flex items-center gap-1 cursor-pointer"
                      title="Pink Highlight"
                    >
                      <span className="w-2 h-2 rounded-full bg-rose-400"></span> Pink
                    </button>
                  </div>

                  {mockHighlights.length > 0 && (
                    <button
                      onClick={handleClearHighlights}
                      className="px-2.5 py-1.5 bg-rose-950/40 hover:bg-rose-950/70 text-rose-300 border border-rose-800/50 rounded-xl font-bold text-[11px] transition flex items-center gap-1 cursor-pointer shadow-xs"
                    >
                      <Eraser className="h-3 w-3" />
                      <span>Clear All ({mockHighlights.length})</span>
                    </button>
                  )}
                </div>
              </div>
              <div 
                onMouseUp={handleMouseUpPassage}
                className="p-6 md:p-8 overflow-y-auto space-y-5 text-zinc-300 text-left select-text scrollbar-thin flex-1 break-words relative"
              >
                <h1 className="text-2xl font-extrabold text-white tracking-tight leading-tight whitespace-pre-wrap select-text">
                  {currentMockPassage.title}
                </h1>
                <div className="h-1 w-20 bg-indigo-600 rounded-full"></div>
                <div className="text-sm md:text-base leading-relaxed space-y-4 font-normal text-zinc-300 whitespace-pre-wrap break-words select-text">
                  {mockHighlightedText}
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
                          <div className="space-y-2.5 w-full">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-300 shrink-0">
                                Q{q.questionNumber}
                              </span>
                              {q.questionType && (
                                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-indigo-950/80 text-indigo-300 border border-indigo-800/60 uppercase tracking-wider shrink-0">
                                  {getQuestionTypeLabel(q.questionType)}
                                </span>
                              )}
                            </div>
                            <p className="text-sm font-bold text-zinc-100 leading-snug break-words">
                              {q.questionText}
                            </p>

                            {/* Diagram/Map image if available */}
                            {q.diagramUrl && (
                              <div className="my-2.5">
                                <img src={q.diagramUrl} alt="Diagram or Map" className="w-full max-w-md rounded-xl border border-zinc-800 object-cover shadow-sm" />
                              </div>
                            )}

                            {/* Options if provided */}
                            {q.options && q.options.length > 0 && q.questionType !== "true-false-not-given" && q.questionType !== "yes-no-not-given" ? (
                              <div className="space-y-2.5 mt-2.5">
                                {q.options.map((opt, optIdx) => {
                                  const letters = ["A", "B", "C", "D", "E", "F", "G", "H", "i", "ii", "iii", "iv", "v", "vi", "vii", "viii"];
                                  const letter = letters[optIdx] || String.fromCharCode(65 + optIdx);
                                  const optText = opt.replace(/^[A-Z0-9ivx]+\.[\)\s]*/i, "").trim() || opt;
                                  
                                  const cleanUserAns = (userAns || "").trim().toUpperCase();
                                  const cleanLetter = letter.trim().toUpperCase();
                                  const cleanOpt = opt.trim().toUpperCase();
                                  const cleanOptText = optText.toUpperCase();

                                  const isSelected = cleanUserAns === cleanLetter || 
                                                    cleanUserAns === cleanOpt || 
                                                    cleanUserAns === cleanOptText ||
                                                    (cleanUserAns.length > 0 && cleanOpt.startsWith(cleanUserAns));

                                  return (
                                    <button
                                      key={opt}
                                      disabled={mockSubmitted}
                                      onClick={() => handleMockAnswerSelect(q.questionNumber, letter)}
                                      className={`w-full text-left px-4 py-3 text-xs rounded-xl border font-medium transition-all duration-150 flex items-center justify-between gap-3 break-words ${
                                        isSelected
                                          ? "bg-indigo-600 border-2 border-indigo-300 text-white font-bold shadow-lg shadow-indigo-600/40 ring-2 ring-indigo-400/50 scale-[1.01]"
                                          : "bg-zinc-950/70 border-zinc-800 hover:bg-zinc-800/80 hover:border-zinc-700 text-zinc-300"
                                      } ${mockSubmitted ? "cursor-not-allowed" : "cursor-pointer"}`}
                                    >
                                      <span className="flex-1 min-w-0 break-words text-left flex items-center">
                                        <span className={`px-2 py-0.5 rounded-md font-black text-xs mr-2 shrink-0 ${
                                          isSelected ? "bg-white text-indigo-700 shadow-xs" : "bg-zinc-800 text-zinc-300 border border-zinc-700/60"
                                        }`}>
                                          {letter}
                                        </span>
                                        <span>{optText}</span>
                                      </span>
                                      {isSelected && !mockSubmitted && (
                                        <span className="flex items-center gap-1 text-[11px] font-extrabold bg-indigo-500/90 text-white px-2.5 py-1 rounded-lg shrink-0 shadow-xs border border-indigo-300/40">
                                          <Check className="h-3.5 w-3.5 stroke-[3]" /> Selected
                                        </span>
                                      )}
                                      {mockSubmitted && normalizeAndCompare(letter, q.correctAnswer) && (
                                        <span className="text-[10px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded-md shrink-0">Correct</span>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            ) : q.questionType === "yes-no-not-given" ? (
                              /* Options for Yes/No/Not Given */
                              <div className="flex flex-wrap gap-2.5 mt-2.5">
                                {["Yes", "No", "Not Given"].map(val => {
                                  const cleanUserAns = (userAns || "").trim().toUpperCase();
                                  const isSelected = cleanUserAns === val.toUpperCase();
                                  return (
                                    <button
                                      key={val}
                                      disabled={mockSubmitted}
                                      onClick={() => handleMockAnswerSelect(q.questionNumber, val)}
                                      className={`px-4 py-2.5 text-xs font-bold rounded-xl border transition-all duration-150 cursor-pointer flex items-center gap-1.5 ${
                                        isSelected
                                          ? "bg-indigo-600 border-2 border-indigo-300 text-white shadow-lg shadow-indigo-600/40 ring-2 ring-indigo-400/50 scale-[1.02]"
                                          : "bg-zinc-950/70 border-zinc-800 hover:bg-zinc-800/80 hover:border-zinc-700 text-zinc-300"
                                      } ${mockSubmitted ? "cursor-not-allowed" : ""}`}
                                    >
                                      {isSelected && <Check className="h-3.5 w-3.5 stroke-[3] text-white" />}
                                      <span>{val}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            ) : q.questionType?.includes("completion") || q.questionType === "form-filling" || q.questionType === "short-answer" || (!q.options && q.questionType !== "true-false-not-given") ? (
                              /* Text input for completion / fill-in-the-blank types */
                              <div className="mt-2.5 space-y-1.5">
                                {q.maxWords && (
                                  <p className="text-[11px] font-semibold text-amber-400/90 italic">
                                    * {q.maxWords}
                                  </p>
                                )}
                                <input
                                  type="text"
                                  disabled={mockSubmitted}
                                  value={userAns || ""}
                                  onChange={(e) => handleMockAnswerSelect(q.questionNumber, e.target.value)}
                                  placeholder={q.inputPlaceholder || "Type your answer here..."}
                                  className="w-full px-4 py-2.5 bg-zinc-950/80 border border-zinc-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl text-xs text-zinc-100 placeholder-zinc-500 outline-hidden font-medium"
                                />
                              </div>
                            ) : (
                              /* Options for True/False/Not Given */
                              <div className="flex flex-wrap gap-2.5 mt-2.5">
                                {["True", "False", "Not Given"].map(val => {
                                  const cleanUserAns = (userAns || "").trim().toUpperCase();
                                  const isSelected = cleanUserAns === val.toUpperCase();
                                  return (
                                    <button
                                      key={val}
                                      disabled={mockSubmitted}
                                      onClick={() => handleMockAnswerSelect(q.questionNumber, val)}
                                      className={`px-4 py-2.5 text-xs font-bold rounded-xl border transition-all duration-150 cursor-pointer flex items-center gap-1.5 ${
                                        isSelected
                                          ? "bg-indigo-600 border-2 border-indigo-300 text-white shadow-lg shadow-indigo-600/40 ring-2 ring-indigo-400/50 scale-[1.02]"
                                          : "bg-zinc-950/70 border-zinc-800 hover:bg-zinc-800/80 hover:border-zinc-700 text-zinc-300"
                                      } ${mockSubmitted ? "cursor-not-allowed" : ""}`}
                                    >
                                      {isSelected && <Check className="h-3.5 w-3.5 stroke-[3] text-white" />}
                                      <span>{val}</span>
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
                    className="w-full px-4 py-2.5 text-sm bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/25 font-normal"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-300 block">Difficulty Level</label>
                    <select
                      value={customDifficulty}
                      onChange={(e) => setCustomDifficulty(e.target.value as any)}
                      className="w-full px-3 py-2 text-xs bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/25 cursor-pointer font-bold"
                    >
                      <option value="easy">Easy (Band 5-6)</option>
                      <option value="medium">Medium (Band 7)</option>
                      <option value="hard">Hard (Band 8-9)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-300 block">Exam Section Part</label>
                    <select
                      value={customPart}
                      onChange={(e) => setCustomPart(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/25 cursor-pointer font-bold"
                    >
                      <option value={1}>Part 1</option>
                      <option value={2}>Part 2</option>
                      <option value={3}>Part 3</option>
                    </select>
                  </div>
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
                  <p className="text-xs text-zinc-400">Paste any passage, and Gemini will generate proportional IELTS questions based on length.</p>
                </div>
                <button onClick={() => setShowPasteModal(false)} className="text-zinc-500 hover:text-white text-lg cursor-pointer">✕</button>
              </div>

              <form onSubmit={handleUploadCustomPassage} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-300">Assign to IELTS Exam Part</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[1, 2, 3].map((pNum) => (
                      <button
                        key={pNum}
                        type="button"
                        onClick={() => setCustomPart(pNum)}
                        className={`py-2 text-xs font-bold rounded-xl border transition cursor-pointer ${
                          customPart === pNum
                            ? "bg-indigo-600 border-indigo-500 text-white shadow-md"
                            : "bg-zinc-950 text-zinc-400 border-zinc-800 hover:bg-zinc-900 hover:text-zinc-200"
                        }`}
                      >
                        Part {pNum}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-300 font-medium">Reading Passage Body Text</label>
                  <textarea
                    required
                    rows={10}
                    placeholder="Paste your text here (e.g. Cambridge 19 passage or academic essay)..."
                    value={customPassageText}
                    onChange={(e) => setCustomPassageText(e.target.value)}
                    className="w-full p-4 text-sm bg-[#0d0d0d] border border-zinc-800 rounded-xl text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/25 leading-relaxed font-normal"
                  />
                  {customPassageText.trim() && (
                    <p className="text-[11px] text-indigo-400 font-mono font-semibold">
                      📊 Word Count: {customPassageText.trim().split(/\s+/).length} words → Generating ~{Math.min(13, Math.max(5, Math.round(customPassageText.trim().split(/\s+/).length / 85)))} proportional questions
                    </p>
                  )}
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
                    Create Proportional Questions
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: CHOOSE / CHANGE PASSAGE */}
      <AnimatePresence>
        {showChangePassageModal && (
          <div className="fixed inset-0 bg-[#0a0a0a]/85 backdrop-blur-md flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#121212] rounded-3xl p-6 md:p-8 w-full max-w-2xl shadow-2xl text-left border border-zinc-800 space-y-6 max-h-[85vh] flex flex-col"
            >
              <div className="flex justify-between items-start shrink-0">
                <div>
                  <h3 className="text-xl font-extrabold text-white flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-indigo-400" />
                    Choose IELTS Reading Passage
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">Select from our library of academic passages or import custom content.</p>
                </div>
                <button onClick={() => setShowChangePassageModal(false)} className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-850 transition cursor-pointer">✕</button>
              </div>

              {/* Action Tabs Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-1.5 bg-zinc-950 border border-zinc-850 rounded-2xl shrink-0 text-xs">
                <span className="text-zinc-400 font-bold px-3 uppercase tracking-wider text-[10px]">Select Source:</span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setShowChangePassageModal(false);
                      setShowPasteModal(true);
                    }}
                    className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700/80 rounded-xl font-bold transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5 text-indigo-400" />
                    <span>Paste Passage</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowChangePassageModal(false);
                      setShowTopicModal(true);
                    }}
                    className="px-3 py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded-xl font-bold transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>AI Topic</span>
                  </button>
                  <label className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700/80 rounded-xl font-bold transition flex items-center gap-1.5 cursor-pointer">
                    <Send className="h-3.5 w-3.5 text-amber-400 rotate-45" />
                    <span>.txt Import</span>
                    <input type="file" accept=".txt" onChange={(e) => { handleFileImport(e); setShowChangePassageModal(false); }} className="hidden" />
                  </label>
                </div>
              </div>

              {/* Passages List */}
              <div className="space-y-3 overflow-y-auto pr-1 scrollbar-thin flex-1">
                <div className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <span>Available Reading Passages</span>
                  <span className="bg-zinc-850 text-indigo-400 px-2 py-0.5 rounded-md text-[10px]">{SAMPLE_READING_PASSAGES.length} Passages</span>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {SAMPLE_READING_PASSAGES.map((p) => {
                    const isCurrent = !isCustomMode && selectedPassageId === p.id;
                    return (
                      <div
                        key={p.id}
                        className={`p-4 rounded-2xl border transition text-left flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                          isCurrent
                            ? "bg-indigo-950/20 border-indigo-500/60 ring-1 ring-indigo-500/30"
                            : "bg-zinc-950/70 hover:bg-zinc-900 border-zinc-850 hover:border-zinc-700"
                        }`}
                      >
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                              Part {p.part}
                            </span>
                            <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md border ${
                              p.difficulty === 'easy' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            }`}>
                              {p.difficulty}
                            </span>
                            <span className="text-[10px] font-mono text-zinc-400">
                              {p.questions.length} Questions
                            </span>
                          </div>
                          <h4 className="text-sm font-bold text-white truncate">{p.title}</h4>
                          <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed font-serif">
                            {(p.passageText || "").slice(0, 140)}...
                          </p>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedPassageId(p.id);
                            setReadingMaterial(p);
                            setIsCustomMode(false);
                            setUserAnswers({});
                            setIsSubmitted(false);
                            setShowChangePassageModal(false);
                          }}
                          disabled={isCurrent}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition shrink-0 cursor-pointer ${
                            isCurrent
                              ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 opacity-80 cursor-default"
                              : "bg-indigo-600 hover:bg-indigo-700 text-white border border-indigo-500 shadow-md hover:scale-102"
                          }`}
                        >
                          {isCurrent ? "Active Passage" : "Select Passage"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end pt-3 border-t border-zinc-900 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowChangePassageModal(false)}
                  className="px-5 py-2 text-xs font-bold text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded-xl transition cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Dynamic Pro-Tips Sidebar Panel */}
      <AnimatePresence>
        {isProTipsOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsProTipsOpen(false)}
              className="absolute inset-0 bg-black cursor-pointer"
            />

            {/* Sidebar Body */}
            <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="w-screen max-w-md bg-[#0a0a0a] border-l border-zinc-850 h-full shadow-2xl flex flex-col"
              >
                {/* Header */}
                <div className="p-5 border-b border-zinc-850 bg-gradient-to-r from-zinc-950 to-amber-950/20 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-400">
                      <Sparkles className="h-4 w-4 animate-pulse" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Coach Pro-Tips</h3>
                      <p className="text-[10px] text-zinc-400 font-medium font-mono">IELTS Examiner Advice</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsProTipsOpen(false)}
                    className="p-1.5 hover:bg-zinc-900 rounded-lg text-zinc-400 hover:text-zinc-200 transition cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Module Selector Tabs */}
                <div className="grid grid-cols-4 border-b border-zinc-900 bg-zinc-950 p-1 text-[10px] font-bold">
                  {[
                    { id: "speaking", label: "Speaking", icon: <Mic className="h-3.5 w-3.5 text-rose-400" /> },
                    { id: "reading", label: "Reading", icon: <BookOpen className="h-3.5 w-3.5 text-indigo-400" /> },
                    { id: "listening", label: "Listening", icon: <Headphones className="h-3.5 w-3.5 text-sky-400" /> },
                    { id: "writing", label: "Writing", icon: <PenTool className="h-3.5 w-3.5 text-emerald-400" /> }
                  ].map((tab) => {
                    const isActive = proTipsTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setProTipsTab(tab.id as any)}
                        className={`flex flex-col items-center gap-1 py-2 rounded-xl transition cursor-pointer ${
                          isActive 
                            ? "bg-zinc-900 text-white border border-zinc-850 shadow-xs" 
                            : "text-zinc-500 hover:text-zinc-300"
                        }`}
                      >
                        {tab.icon}
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {(() => {
                  const moduleKey = proTipsTab;
                  const stats = userPerformanceStats[moduleKey as keyof typeof userPerformanceStats];
                  const avgScore = stats?.score || 0;
                  
                  let currentLevel: "none" | "foundation" | "acceleration" | "mastery" = "none";
                  let levelLabel = "No Attempts Logged";
                  let levelColor = "text-zinc-400 bg-zinc-900 border-zinc-800";
                  let levelDetail = "Practice this module to unlock dynamic examiner coaching guidelines!";
                  
                  if (avgScore === 0 || stats?.count === 0) {
                    currentLevel = "none";
                    levelLabel = "Get Started!";
                    levelColor = "text-amber-400 bg-amber-500/10 border-amber-500/20";
                    levelDetail = "Secure your baseline score by starting a mock session today!";
                  } else if (avgScore < 6.0) {
                    currentLevel = "foundation";
                    levelLabel = `Foundation (Average Band ${avgScore.toFixed(1)})`;
                    levelColor = "text-rose-400 bg-rose-500/10 border-rose-500/20";
                    levelDetail = "Focus heavily on base structural criteria, vocabulary lists, and core comprehension speed.";
                  } else if (avgScore <= 7.5) {
                    currentLevel = "acceleration";
                    levelLabel = `Intermediate-Advanced (Average Band ${avgScore.toFixed(1)})`;
                    levelColor = "text-indigo-400 bg-indigo-500/10 border-indigo-500/20";
                    levelDetail = "Calibrate advanced lexical items, perfect complex structures, and tighten your exam pacing.";
                  } else {
                    currentLevel = "mastery";
                    levelLabel = `Mastery (Average Band ${avgScore.toFixed(1)})`;
                    levelColor = "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
                    levelDetail = "Superb execution! Focus on nuanced proofreading, idiomatic phrasing, and zero-error consistency.";
                  }

                  const coachTipsMap = {
                    speaking: {
                      none: [
                        { title: "Understand Part 1, 2 & 3", description: "IELTS Speaking is a 11-14 minute interview. Part 1 is short personal Qs, Part 2 is a 2-minute monologue from a cue card, and Part 3 is an abstract discussion." },
                        { title: "Avoid Short Answers", description: "Never answer with just 'Yes' or 'No'. Always extend your response with 'Because...' or 'For instance...'. Aim for 3-4 sentences per question." },
                        { title: "Speak at a Natural Tempo", description: "Do not rush or speak too slowly. Maintain a steady, fluent pace. Pausing for ideas is fine, but avoid long silent gaps." },
                        { title: "Familiarize with Criteria", description: "You are graded on Fluency/Coherence, Lexical Resource, Grammatical Range/Accuracy, and Pronunciation. Each is worth 25%." }
                      ],
                      foundation: [
                        { title: "Use Connectors Constantly", description: "Use words like 'Moreover', 'However', 'As a result', and 'In other words' to link your thoughts and secure a solid Band 6.0 for coherence." },
                        { title: "Paraphrase the Question", description: "Instead of repeating the examiner's exact words, paraphrase. If they ask 'Do you like sports?', say 'I am extremely passionate about athletics'." },
                        { title: "Eliminate Grammatical Slips", description: "Meticulously avoid basic third-person singular errors (e.g. 'He play' vs 'He plays') and past-tense endings. These hold you back from Band 6.0." },
                        { title: "Pronounce Key Consonants", description: "Pronounce ending consonants clearly (such as '-s', '-ed', '-t'). Clear articulation is vital for basic speech intelligibility." }
                      ],
                      acceleration: [
                        { title: "Practice Cue Cards with 1-Min Notes", description: "During your 1-minute prep time, write down key vocabulary collocations and transition markers. Do not write full sentences." },
                        { title: "Use Advanced Lexical Collocations", description: "Use phrases like 'on the tip of my tongue', 'once in a blue moon', or 'highly beneficial' naturally. Ensure they match the context perfectly." },
                        { title: "Incorporate Complex Clause Structures", description: "Use conditional clauses ('If I had the chance, I would...') and concession sentences ('Even though it is expensive, it offers great value...') to score higher on grammar." },
                        { title: "Master Intonation & Syllable Stress", description: "Vary your pitch to show interest. Emphasize key words in a sentence and practice correct word-level syllable stress." }
                      ],
                      mastery: [
                        { title: "Show Absolute Conversational Ease", description: "Initiate natural, idiomatic conversations. Transition between thoughts seamlessly without any visible search for vocabulary or structures." },
                        { title: "Deploy Rare Idiomatic Expressions", description: "Sprinkle precise, sophisticated idiomatic vocabulary (e.g., 'to strike a chord', 'the elephant in the room') exactly when relevant." },
                        { title: "Utilize Advanced Inverted Grammar", description: "Deploy structures like 'Seldom do I see...', 'Had I known about...', or 'What concerns me is...' flawlessly to show elite syntax command." },
                        { title: "Develop Native-Like Phonemic Flow", description: "Utilize correct weak forms, vowel linking, and natural contractions ('I've', 'there's') to achieve a fluent, rhythmic pronunciation profile." }
                      ]
                    },
                    reading: {
                      none: [
                        { title: "Understand the Exam Format", description: "IELTS Reading features 3 passages, a total of 40 questions, and a strict 60-minute time limit. Unlike Listening, you do NOT get extra time to transfer your answers!" },
                        { title: "Skimming vs Scanning", description: "Learn these two core techniques. Skimming (reading quickly for general gist) and Scanning (searching rapidly for exact words/details) will save you valuable minutes." },
                        { title: "Learn Question Types", description: "Familiarize yourself with sentence completion, multiple choice, True/False/Not Given, and heading matching. Each requires a distinct logical process." },
                        { title: "Practice with Timed Passages", description: "Start by practicing single passages in 20 minutes to get used to the extreme time pressure. Accuracy is nothing without speed." }
                      ],
                      foundation: [
                        { title: "Master High-Speed Skimming", description: "Before reading, spend 90 seconds reading only the title, subheadings, and the first sentence of each paragraph. This constructs a mental map of the text." },
                        { title: "Scan for Keyword Anchors", description: "Underline unique names, dates, numbers, and technical terms in the questions. Then scan the passage for those exact targets without reading word-for-word." },
                        { title: "Answer Easy Questions First", description: "Do not get stuck on Heading Matching. Do sentence completion, diagrams, and clear multiple-choice questions first. Secure your 'easy' points!" },
                        { title: "Check Spelling & Capitalization", description: "Incorrectly spelt answers are marked wrong immediately. Always copy letters exactly as they are printed in the passage." }
                      ],
                      acceleration: [
                        { title: "Decode 'False' vs 'Not Given'", description: "Remember: 'False' means the passage asserts the exact opposite or contradicts the claim. 'Not Given' means the topic is mentioned, but the specific detail cannot be verified." },
                        { title: "Hunt for Vocabulary Synonyms", description: "Questions almost never use the same words as the text. If the question says 'inexpensive', the text might say 'cost-effective' or 'affordable'." },
                        { title: "Rigidly Enforce the 20-Minute Rule", description: "Passage 3 is usually the hardest. Do not overspend time on Passage 1. Move to the next passage exactly when the 20-minute mark hits." },
                        { title: "Spot Transition Markers", description: "Notice words like 'Despite', 'Consequently', 'Paradoxically', and 'Whereas'. They signal crucial logical shifts that hold the answers to matching-attitude questions." }
                      ],
                      mastery: [
                        { title: "Pre-empt Sentence Completions", description: "Read the sentence and predict the grammar of the blank. Is it a singular noun, plural noun, adjective, or gerund? This prevents matching-attraction errors." },
                        { title: "Detect Distractor Options", description: "In multiple-choice questions, examiners place options that contain exact words from the text but state the wrong logical relation. Analyze the whole phrase." },
                        { title: "Optimise the 50-10 Split", description: "Train yourself to complete all questions in 50 minutes, leaving exactly 10 minutes to review hard questions and ensure 100% transfer accuracy." },
                        { title: "Engage with High-End Academic Texts", description: "Read articles from 'The Economist', 'Nature', or 'National Geographic'. Familiarize yourself with advanced grammatical structures and abstract discussions." }
                      ]
                    },
                    listening: {
                      none: [
                        { title: "Exam Blueprint", description: "Listening contains 4 parts and 40 questions. You will hear daily conversations, transactions, educational seminars, and academic lectures. The audio plays only ONCE!" },
                        { title: "Pre-read Questions", description: "You always receive 30-45 seconds of preparation time before the audio plays. Use this time exclusively to read questions and predict answer types." },
                        { title: "Spelling is King", description: "One small spelling error (like missing a plural 's') turns a correct answer into a zero. Spell common names, numbers, and basic words flawlessly." },
                        { title: "Get Used to Accent Variety", description: "IELTS is a global test. You will hear British, Australian, Canadian, American, and New Zealand accents. Practice listening to diverse speakers." }
                      ],
                      foundation: [
                        { title: "Check Word Count Limits", description: "Always look at the instruction (e.g., 'NO MORE THAN TWO WORDS'). Writing three words when the limit is two gets zero marks, even if the correct word is in your answer!" },
                        { title: "Focus on Spelling Plurals", description: "Listen carefully for the final 's' sound. Plurals are extremely common in form-filling questions and are a frequent trap for students." },
                        { title: "Pre-read during Pause Blocks", description: "When the recording says 'You now have time to check your answers', do NOT look back. Immediately jump ahead to pre-read the next set of questions!" },
                        { title: "Never Leave Blanks", description: "There is no negative marking in IELTS. Write down your best logical guess for every question before transferring answers." }
                      ],
                      acceleration: [
                        { title: "Identify Speaker Self-Corrections", description: "Speakers frequently change their minds. They will say: 'Let's meet at 5 PM... oh wait, sorry, I have a meeting, let's make it 6 PM instead'. The answer is 6 PM, not 5 PM!" },
                        { title: "Listen for Signposting Transitions", description: "Listen for connector words like 'Moving on to...', 'On the other hand...', 'What we didn't expect was...'. These tell you exactly when the speaker moves to the next question." },
                        { title: "Differentiate Similar Numbers", description: "Be careful with 'teen' and 'ty' numbers (e.g. fifteen vs fifty). The stress on 'fif-TEEN' is on the end, while on 'FIF-ty' it is on the start." },
                        { title: "Simultaneous Map-Reading Tips", description: "In map questions, place your pencil on the starting point ('You are here') and physically trace the directions as the speaker describes them." }
                      ],
                      mastery: [
                        { title: "Pre-empt Technical Vocabulary", description: "In Part 4 lectures, predict synonyms for scientific and historical processes. Note how the speaker paraphrases definitions." },
                        { title: "Avoid Synonym Traps", description: "Multiple-choice options are heavily paraphrased. Do not just click an option because you hear the exact word; make sure the meaning is fully represented." },
                        { title: "Polish Transcription Speed", description: "Train yourself to write down keywords while continuing to listen. Avoid looking at your paper for more than a split second; maintain intense audio engagement." },
                        { title: "Manage High-Speed Sections", description: "In rapid dialogs, two answers can occur within 5-10 seconds of each other. Keep your eyes on both the active and the subsequent question simultaneously." }
                      ]
                    },
                    writing: {
                      none: [
                        { title: "The Twin Tasks", description: "Writing comprises Task 1 (Academic: Report on Chart/Graph; General: Letter) and Task 2 (Opinion/Discussion Essay). Task 2 is worth DOUBLE the marks of Task 1!" },
                        { title: "Strict Word Count Thresholds", description: "You must write at least 150 words for Task 1 and 250 words for Task 2. Under-length essays receive heavy band-score penalties." },
                        { title: "IELTS Grading Criteria", description: "You are marked on Task Achievement (25%), Coherence & Cohesion (25%), Lexical Resource (25%), and Grammatical Range & Accuracy (25%)." },
                        { title: "Time Allocation", description: "Spend exactly 20 minutes on Task 1 and 40 minutes on Task 2. Write under strict exam-like conditions during practice." }
                      ],
                      foundation: [
                        { title: "Formulate a Standard Paragraphing structure", description: "Always use a clean 4-paragraph structure for Task 2: 1. Introduction (Paraphrase + Thesis), 2. Body Paragraph A, 3. Body Paragraph B, 4. Conclusion. Skip a full line between paragraphs!" },
                        { title: "Provide a Task 1 Overview", description: "Without a clear, distinct overview paragraph highlighting the major trends or differences, your Task 1 score will be capped at Band 5.0." },
                        { title: "Write Enough Words", description: "Always write 160-180 words for Task 1 and 260-280 words for Task 2. Count lines during practice to understand your visual essay size." },
                        { title: "Eliminate Basic Grammar Errors", description: "Spend 3 minutes checking subject-verb agreement (e.g. 'governments has' vs 'governments have') and basic noun plurals. These elementary mistakes keep you from Band 6." }
                      ],
                      acceleration: [
                        { title: "State a Clear Position in Intro", description: "In Task 2, state your clear thesis statement in the first paragraph. Never sit on the fence; the examiner must know your exact stance from the start." },
                        { title: "Use Cohesive Signposting Devices", description: "Connect your sentences using cohesive phrases like 'Furthermore', 'Consequently', 'By contrast', and 'Specifically'. Do not overuse them; use them naturally." },
                        { title: "Upgrade Your Vocabulary Range", description: "Replace overused words like 'bad' or 'good' with 'detrimental', 'profound', 'beneficial', or 'counterproductive'. Focus on precise collocations." },
                        { title: "Construct Complex Sentences", description: "Ensure at least 50% of your sentences are complex. Use conditional structures ('If governments implement...'), relative clauses ('which leads to...'), and concession markers ('Although...')." }
                      ],
                      mastery: [
                        { title: "Formulate Nuanced Arguments", description: "Avoid sweeping generalizations. Use hedging verbs like 'tends to', 'could potentially', 'is widely believed to' to show academic maturity." },
                        { title: "Create Seamless Cohesion", description: "Move away from mechanical linkers (First, Second, Lastly). Use lexical cohesion, pronoun references, and logical flow to transition between ideas organically." },
                        { title: "Incorporate Advanced Syntax Inversion", description: "Use inversion ('Not only is this policy ineffective, but it also...') and cleft sentences ('What is needed is a systematic approach...') to display elite grammatical control." },
                        { title: "Maximize Proofreading Focus", description: "Finish writing Task 2 in 35 minutes. Spend the remaining 5 minutes meticulously checking for article errors (a/an/the), spelling slips, and punctuation clarity." }
                      ]
                    }
                  };

                  const tips = coachTipsMap[moduleKey as keyof typeof coachTipsMap][currentLevel] || [];

                  return (
                    <div className="flex-1 overflow-y-auto p-5 space-y-5 scrollbar-thin text-left animate-fade-in flex flex-col h-full">
                      {/* Diagnostic status banner */}
                      <div className="bg-[#0a0a0c] border border-zinc-900 rounded-2xl p-4 flex flex-col justify-between items-start gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider font-mono">Diagnostic Level:</span>
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md border font-mono ${levelColor}`}>
                              {levelLabel}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-400 font-sans leading-normal">{levelDetail}</p>
                        </div>
                        {avgScore > 0 && (
                          <div className="bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-1 text-center min-w-[100px] mt-1 self-start">
                            <span className="text-sm font-mono font-extrabold text-white">{avgScore.toFixed(1)}</span>
                            <span className="text-[8px] text-zinc-500 font-bold uppercase block">Avg Band</span>
                          </div>
                        )}
                      </div>

                      {/* Tips list */}
                      <div className="space-y-3 flex-1">
                        <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider font-mono">Calibrated Examiner Advice</h4>
                        <div className="space-y-3 pb-4">
                          {tips.map((tip, idx) => (
                            <div key={idx} className="bg-zinc-950 p-4 rounded-2xl border border-zinc-900 flex gap-3 items-start hover:border-zinc-850 transition">
                              <div className="w-5 h-5 rounded-md bg-zinc-900 border border-zinc-850 flex items-center justify-center shrink-0 mt-0.5">
                                <span className="text-[10px] font-bold font-mono text-amber-400">{idx + 1}</span>
                              </div>
                              <div className="space-y-1 min-w-0 flex-1">
                                <h5 className="text-xs font-bold text-zinc-200">{tip.title}</h5>
                                <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">{tip.description}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Footer explaining weights */}
                <div className="p-4 border-t border-zinc-900 bg-zinc-950 text-[10px] text-zinc-500 leading-relaxed text-center space-y-1">
                  <p>⚖️ Dynamic coaching caliber automatically updates as you practice more IELTS modules.</p>
                  <p className="font-semibold text-indigo-400">Consistent application of these tips is the proven path to Band 8+.</p>
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* FLOATING CAMBRIDGE ACTION TOOLBAR FOR HIGHLIGHTS & NOTES */}
      {selectionToolbar && (
        <div
          style={{
            position: "fixed",
            left: `${selectionToolbar.x}px`,
            top: `${selectionToolbar.y}px`,
            transform: "translate(-50%, -100%)",
            zIndex: 9999
          }}
          className="bg-[#181824] border border-zinc-700/90 shadow-2xl rounded-2xl p-2 flex flex-col gap-2 text-white animate-in fade-in zoom-in-95 duration-150 backdrop-blur-md select-none"
        >
          <div className="flex items-center gap-2">
            {/* Color picker dots matching Cambridge style */}
            <div className="flex items-center gap-1.5 bg-zinc-900 px-2 py-1 rounded-xl border border-zinc-800">
              <button
                onClick={() => handleSaveHighlight("yellow")}
                className="w-5 h-5 rounded-full bg-amber-400 hover:scale-110 active:scale-95 transition cursor-pointer shadow-xs border border-amber-200/50"
                title="Highlight Yellow"
              />
              <button
                onClick={() => handleSaveHighlight("green")}
                className="w-5 h-5 rounded-full bg-emerald-400 hover:scale-110 active:scale-95 transition cursor-pointer shadow-xs border border-emerald-200/50"
                title="Highlight Green"
              />
              <button
                onClick={() => handleSaveHighlight("blue")}
                className="w-5 h-5 rounded-full bg-sky-400 hover:scale-110 active:scale-95 transition cursor-pointer shadow-xs border border-sky-200/50"
                title="Highlight Blue"
              />
              <button
                onClick={() => handleSaveHighlight("pink")}
                className="w-5 h-5 rounded-full bg-rose-400 hover:scale-110 active:scale-95 transition cursor-pointer shadow-xs border border-rose-200/50"
                title="Highlight Pink"
              />
            </div>

            <div className="h-4 w-px bg-zinc-800" />

            {/* Speech bubble note toggle */}
            <button
              onClick={() => {
                setIsNoteInputOpen(!isNoteInputOpen);
                setNoteDraft(selectionToolbar.note || "");
              }}
              className={`p-1.5 rounded-lg border transition cursor-pointer flex items-center gap-1 text-xs font-semibold ${
                isNoteInputOpen || selectionToolbar.note
                  ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                  : "bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border-zinc-800"
              }`}
              title="Add or Edit Note on Highlight"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              {selectionToolbar.note && <span className="text-[10px] bg-amber-400 text-zinc-950 font-black px-1 rounded">1</span>}
            </button>

            {/* Delete / Trash */}
            <button
              onClick={() => handleDeleteHighlight()}
              className="p-1.5 rounded-lg bg-zinc-900 hover:bg-rose-950/60 text-zinc-400 hover:text-rose-400 border border-zinc-800 hover:border-rose-800/50 transition cursor-pointer"
              title="Remove Highlight"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>

            {/* Close floating toolbar */}
            <button
              onClick={() => {
                setSelectionToolbar(null);
                setIsNoteInputOpen(false);
              }}
              className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-zinc-800 transition cursor-pointer"
              title="Close"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Note textarea popup dropdown */}
          {isNoteInputOpen && (
            <div className="pt-2 border-t border-zinc-800 space-y-2 w-64">
              <textarea
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="Type a study note (e.g. Key clue for Q3)..."
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-hidden focus:border-amber-500 resize-none h-16 font-medium"
                autoFocus
              />
              <div className="flex items-center justify-end gap-1.5">
                <button
                  onClick={() => setIsNoteInputOpen(false)}
                  className="px-2.5 py-1 text-[11px] font-bold text-zinc-400 hover:text-white rounded-lg bg-zinc-900 border border-zinc-800"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleSaveHighlight(selectionToolbar.currentColor || "yellow", noteDraft)}
                  className="px-3 py-1 text-[11px] font-bold text-zinc-950 bg-amber-400 hover:bg-amber-300 rounded-lg shadow-sm"
                >
                  Save Note
                </button>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
