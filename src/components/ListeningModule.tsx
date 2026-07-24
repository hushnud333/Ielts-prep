import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Headphones, Play, Pause, RotateCcw, Check, AlertTriangle, HelpCircle, AudioLines, Brain, Plus, RefreshCw, Send, ChevronLeft, ChevronRight, Timer, CheckCircle, Award, FileText, Sparkles, X, Mic, BookOpen, PenTool, Copy } from "lucide-react";
import { SAMPLE_LISTENING_MATERIALS } from "../data";
import { ListeningMaterial } from "../types";
import { saveAttempt, calculateListeningBand, getAttempts } from "../lib/performance";
import { MOCK_LISTENING_SECTIONS, MOCK_LISTENING_QUESTIONS, ieltsListeningBandTable } from "../mockListeningData";

const getQuestionTypeLabel = (type?: string): string => {
  if (!type) return "Question";
  const map: Record<string, string> = {
    "MULTIPLE_CHOICE_SINGLE": "Multiple Choice (Single)",
    "MULTIPLE_CHOICE_MULTI": "Multiple Choice (Select 2+)",
    "MATCHING": "Matching",
    "PLAN_MAP_DIAGRAM_LABELLING": "Plan / Map / Diagram Labelling",
    "FORM_NOTE_TABLE_FLOWCHART_SUMMARY_COMPLETION": "Form / Note / Table / Flowchart / Summary Completion",
    "SENTENCE_COMPLETION": "Sentence Completion",
    "SHORT_ANSWER": "Short Answer",
    "multiple-choice": "Multiple Choice",
    "true-false-not-given": "True / False / Not Given",
    "plan-labeling": "Plan Labeling",
    "map-labeling": "Map Labeling",
    "diagram-labeling": "Diagram Labeling",
    "form-filling": "Form Filling",
    "table-completion": "Table Completion",
    "note-completion": "Note Completion",
    "summary-completion": "Summary Completion",
    "gap-fill": "Gap-Fill"
  };
  return map[type] || type.replace(/_/g, " ").replace(/-/g, " ").toUpperCase();
};

export default function ListeningModule() {
  // --- COACH PRO-TIPS STATE ---
  const [isProTipsOpen, setIsProTipsOpen] = useState<boolean>(false);
  const [proTipsTab, setProTipsTab] = useState<"speaking" | "reading" | "listening" | "writing">("listening");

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
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>(SAMPLE_LISTENING_MATERIALS[0].id);
  
  // AI Custom Generator states
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);
  const [listeningMaterial, setListeningMaterial] = useState<ListeningMaterial>(SAMPLE_LISTENING_MATERIALS[0]);
  const [showTopicModal, setShowTopicModal] = useState<boolean>(false);
  const [showPasteModal, setShowPasteModal] = useState<boolean>(false);
  const [showChangeTrackModal, setShowChangeTrackModal] = useState<boolean>(false);
  const [customTopic, setCustomTopic] = useState<string>("");
  const [customTranscriptText, setCustomTranscriptText] = useState<string>("");
  const [customDifficulty, setCustomDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [customPart, setCustomPart] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Upload/Paste custom transcript & generate questions
  const handleUploadCustomTranscript = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTranscriptText.trim()) return;

    setIsLoading(true);
    setShowPasteModal(false);
    try {
      const response = await fetch("/api/ielts/generate-listening", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          topic: `Custom Transcript - Part ${customPart}`, 
          difficulty: customDifficulty, 
          part: customPart,
          transcriptText: customTranscriptText 
        }),
      });
      if (!response.ok) throw new Error("Failed to generate questions from transcript.");
      const data = await response.json();
      setListeningMaterial(data);
      setUserAnswers({});
      setIsSubmitted(false);
      setIsCustomMode(true);
    } catch (err: any) {
      alert("Error processing transcript: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Import transcript via .txt file
  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      const text = evt.target?.result as string;
      if (!text) return;
      
      setIsLoading(true);
      try {
        const response = await fetch("/api/ielts/generate-listening", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            topic: file.name.replace(/\.[^/.]+$/, ""), 
            difficulty: customDifficulty, 
            part: customPart,
            transcriptText: text 
          }),
        });
        if (!response.ok) throw new Error("Failed to process file.");
        const data = await response.json();
        setListeningMaterial(data);
        setUserAnswers({});
        setIsSubmitted(false);
        setIsCustomMode(true);
      } catch (err: any) {
        alert("Error importing file: " + err.message);
      } finally {
        setIsLoading(false);
      }
    };
    reader.readAsText(file);
  };
  
  const handleGenerateAIListening = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTopic.trim()) return;

    setIsLoading(true);
    setShowTopicModal(false);
    try {
      const response = await fetch("/api/ielts/generate-listening", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          topic: customTopic, 
          difficulty: customDifficulty, 
          part: customPart 
        }),
      });
      if (!response.ok) throw new Error("Failed to generate listening material from AI.");
      const data = await response.json();
      setListeningMaterial(data);
      setUserAnswers({});
      setIsSubmitted(false);
      setIsCustomMode(true);
    } catch (err: any) {
      alert("Error generating listening: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Filters state
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | 'easy' | 'hard'>('all');
  const [partFilter, setPartFilter] = useState<'all' | number>('all');

  const filteredMaterials = React.useMemo(() => {
    return SAMPLE_LISTENING_MATERIALS.filter(item => {
      const matchesDiff = difficultyFilter === 'all' || item.difficulty === difficultyFilter;
      const matchesPart = partFilter === 'all' || item.part === partFilter;
      return matchesDiff && matchesPart;
    });
  }, [difficultyFilter, partFilter]);

  const material = isCustomMode ? listeningMaterial : (SAMPLE_LISTENING_MATERIALS.find(m => m.id === selectedMaterialId) || filteredMaterials[0] || SAMPLE_LISTENING_MATERIALS[0]);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null);
  const [customAudioName, setCustomAudioName] = useState<string | null>(null);

  // --- LISTENING MOCK EXAM STATES ---
  const [listeningMode, setListeningMode] = useState<"practice" | "mock">("practice");
  const [mockActiveSectionIdx, setMockActiveSectionIdx] = useState<number>(0);
  const [mockUserAnswers, setMockUserAnswers] = useState<Record<number, string>>({});
  const [mockSubmitted, setMockSubmitted] = useState<boolean>(false);
  const [mockTimeRemaining, setMockTimeRemaining] = useState<number>(1800); // 30 minutes (1800s)
  const [isMockTimerRunning, setIsMockTimerRunning] = useState<boolean>(false);
  const [mockScore, setMockScore] = useState<{ correct: number; total: number; band: number } | null>(null);
  const [mockIsPaletteExpanded, setMockIsPaletteExpanded] = useState<boolean>(false);

  // Mock Listening countdown logic
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (listeningMode === "mock" && isMockTimerRunning && !mockSubmitted && mockTimeRemaining > 0) {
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
  }, [isMockTimerRunning, mockSubmitted, mockTimeRemaining, listeningMode]);

  const handleStartMockExam = () => {
    setMockUserAnswers({});
    setMockSubmitted(false);
    setMockScore(null);
    setMockTimeRemaining(1800); // 30 mins
    setIsMockTimerRunning(true);
    setMockActiveSectionIdx(0);
    // Pause any other practice audio
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
    }
  };

  const handleMockSubmit = () => {
    setMockSubmitted(true);
    setIsMockTimerRunning(false);

    // Calculate score
    let correct = 0;
    MOCK_LISTENING_QUESTIONS.forEach(q => {
      const uAns = (mockUserAnswers[q.questionNumber] || "").trim().toUpperCase();
      const cAns = q.correctAnswer.trim().toUpperCase();
      if (uAns === cAns) {
        correct++;
      }
    });

    const band = calculateListeningBand(correct, 40);
    setMockScore({
      correct,
      total: 40,
      band
    });

    // Save to attempt history
    saveAttempt("listening", "IELTS Listening Full Mock Exam (40 Qs)", correct, 40, band, 1800 - mockTimeRemaining);
  };

  // Sync selection if filtered out
  useEffect(() => {
    if (customAudioUrl) return;
    const currentIsStillAvailable = filteredMaterials.some(m => m.id === selectedMaterialId);
    if (!currentIsStillAvailable && filteredMaterials.length > 0) {
      setSelectedMaterialId(filteredMaterials[0].id);
      setUserAnswers({});
      setIsSubmitted(false);
    }
  }, [difficultyFilter, partFilter, filteredMaterials, selectedMaterialId, customAudioUrl]);

  // Audio player states
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);

  // Web Speech API Synthesis state
  const [useAIVoice, setUseAIVoice] = useState<boolean>(true);
  const [showTranscript, setShowTranscript] = useState<boolean>(false);

  // --- MOCK AUDIO STATES ---
  const [isMockAudioPlaying, setIsMockAudioPlaying] = useState<boolean>(false);
  const mockAudioRef = useRef<HTMLAudioElement | null>(null);
  const [mockAudioCurrentTime, setMockAudioCurrentTime] = useState<number>(0);
  const [mockAudioDuration, setMockAudioDuration] = useState<number>(0);

  const handleMockSectionSelect = (idx: number) => {
    setMockActiveSectionIdx(idx);
    setIsMockAudioPlaying(false);
    if (mockAudioRef.current) {
      mockAudioRef.current.pause();
      mockAudioRef.current.currentTime = 0;
    }
  };

  // Reload audio player on material switch or voice toggle
  useEffect(() => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
    
    if (useAIVoice && material && material.audioScript && !customAudioUrl) {
      // Estimate duration: 2.2 words per second
      const wordCount = material.audioScript.split(/\s+/).length;
      const estimatedDuration = Math.round(wordCount / 2.2);
      setDuration(estimatedDuration);
      setCurrentTime(0);
    } else {
      if (audioRef.current) {
        audioRef.current.load();
        setCurrentTime(0);
        setDuration(0);
      }
    }
  }, [selectedMaterialId, customAudioUrl, useAIVoice, material]);

  // Clean up speech synthesis on component unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  // Sync speech synthesis progress while playing
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (isPlaying && useAIVoice && !customAudioUrl) {
      timer = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= duration) {
            setIsPlaying(false);
            window.speechSynthesis.cancel();
            return duration;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPlaying, useAIVoice, duration, customAudioUrl]);

  // Vocabulary saving states
  const [vocabWord, setVocabWord] = useState<string>("");
  const [isSavingVocab, setIsSavingVocab] = useState<boolean>(false);
  const [vocabFeedback, setVocabFeedback] = useState<string | null>(null);

  // Vocabulary quick save handler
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

      // Load existing vocabulary
      const saved = localStorage.getItem("ielts-vocab-bank");
      let words = [];
      if (saved) {
        try {
          words = JSON.parse(saved);
        } catch (e) {
          console.error(e);
        }
      }

      // Prepare word item
      const newWordItem = {
        id: `word-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        word: data.word || vocabWord.trim(),
        partOfSpeech: data.partOfSpeech || "Noun",
        phonetic: data.phonetic || "",
        definition: data.definition || "Definition not found.",
        exampleSentence: data.exampleSentence || "",
        synonyms: data.synonyms || [],
        sourceModule: "listening",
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

  // Handle custom audio upload
  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCustomAudioName(file.name);
    const url = URL.createObjectURL(file);
    setCustomAudioUrl(url);
    setIsSubmitted(false);
    setUserAnswers({});
    
    if (audioRef.current) {
      audioRef.current.src = url;
      audioRef.current.load();
      setIsPlaying(false);
      setCurrentTime(0);
    }
  };

  // Audio actions
  const togglePlay = () => {
    if (useAIVoice && !customAudioUrl) {
      if (isPlaying) {
        window.speechSynthesis.pause();
        setIsPlaying(false);
      } else {
        if (window.speechSynthesis.speaking && window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
          setIsPlaying(true);
        } else {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(material.audioScript || "");
          
          // Select an English voice (prefer UK or US)
          const voices = window.speechSynthesis.getVoices();
          const englishVoice = voices.find(v => v.lang.startsWith("en-GB")) || 
                               voices.find(v => v.lang.startsWith("en-US")) || 
                               voices.find(v => v.lang.startsWith("en")) || 
                               voices[0];
          if (englishVoice) {
            utterance.voice = englishVoice;
          }
          
          utterance.rate = 0.95; // clear, natural rate for IELTS prep
          
          utterance.onend = () => {
            setIsPlaying(false);
            setCurrentTime(duration);
          };
          
          utterance.onerror = (err) => {
            console.error("Speech synthesis error", err);
            setIsPlaying(false);
          };

          if (currentTime >= duration) {
            setCurrentTime(0);
          }

          setIsPlaying(true);
          window.speechSynthesis.speak(utterance);
        }
      }
    } else {
      if (!audioRef.current) return;
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const handleTimeUpdate = () => {
    if (!useAIVoice || customAudioUrl) {
      if (audioRef.current) {
        setCurrentTime(audioRef.current.currentTime);
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (!useAIVoice || customAudioUrl) {
      if (audioRef.current) {
        setDuration(audioRef.current.duration);
      }
    }
  };

  const skipTime = (amount: number) => {
    if (useAIVoice && !customAudioUrl) {
      setCurrentTime(prev => Math.max(0, Math.min(duration, prev + amount)));
    } else {
      if (audioRef.current) {
        audioRef.current.currentTime = Math.max(0, Math.min(duration, audioRef.current.currentTime + amount));
      }
    }
  };

  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (useAIVoice && !customAudioUrl) {
      if (duration) {
        const rect = e.currentTarget.getBoundingClientRect();
        const offsetX = e.clientX - rect.left;
        const pct = offsetX / rect.width;
        setCurrentTime(Math.round(pct * duration));
      }
    } else {
      if (audioRef.current && duration) {
        const rect = e.currentTarget.getBoundingClientRect();
        const offsetX = e.clientX - rect.left;
        const pct = offsetX / rect.width;
        audioRef.current.currentTime = pct * duration;
      }
    }
  };

  const formatAudioTime = (sec: number) => {
    if (!sec || !isFinite(sec)) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const handleAnswerChange = (questionId: string, answer: string) => {
    if (isSubmitted) return;
    setUserAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const handleSubmitAnswers = () => {
    if (Object.keys(userAnswers).length === 0) {
      alert("Please answer at least one question before submitting.");
      return;
    }
    setIsSubmitted(true);

    const correct = material.questions.reduce((acc, q) => {
      const userAns = (userAnswers[q.id] || "").trim().toUpperCase();
      const correctAns = q.correctAnswer.trim().toUpperCase();
      return userAns === correctAns ? acc + 1 : acc;
    }, 0);
    const total = material.questions.length;
    const band = calculateListeningBand(correct, total);
    const mockTimeSpent = Math.max(90, Math.floor(currentTime) || (total * 60 + Math.floor(Math.random() * 30)));

    saveAttempt("listening", customAudioName || material.title, correct, total, band, mockTimeSpent);
  };

  const handleResetListening = () => {
    setUserAnswers({});
    setIsSubmitted(false);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
  };

  // Calculate score
  const correctCount = material.questions.reduce((acc, q) => {
    const userAns = (userAnswers[q.id] || "").trim().toUpperCase();
    const correctAns = q.correctAnswer.trim().toUpperCase();
    return userAns === correctAns ? acc + 1 : acc;
  }, 0);

  const activeMockSection = MOCK_LISTENING_SECTIONS[mockActiveSectionIdx];
  const activeSectionQuestions = MOCK_LISTENING_QUESTIONS.filter(q => q.section === activeMockSection.section);

  return (
    <div className="space-y-6" id="listening-container">
      {/* Header bar */}
      <div className="bg-[#0d0d0d] border border-zinc-800 rounded-2xl p-4 md:p-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto text-left">
          <Headphones className="h-6 w-6 text-indigo-400" id="listening-icon" />
          <div>
            <h2 className="text-lg font-bold text-white leading-snug">Listening Training</h2>
            <p className="text-xs text-zinc-400">Practice IELTS multi-speaker dialogs and research presentations</p>
          </div>
        </div>

        <div className="w-full sm:w-auto flex flex-wrap items-center gap-2.5 justify-end">
          <button
            onClick={() => setShowPasteModal(true)}
            className="px-3.5 py-2 text-xs font-bold bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-xl transition duration-150 flex items-center gap-1.5 cursor-pointer"
            id="listening-paste-btn"
          >
            <FileText className="h-3.5 w-3.5" />
            Paste Transcript
          </button>

          <button
            onClick={() => setShowTopicModal(true)}
            className="px-3.5 py-2 text-xs font-bold bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded-xl transition duration-150 flex items-center gap-1.5 cursor-pointer"
            id="listening-ai-topic-btn"
          >
            <Sparkles className="h-3.5 w-3.5 animate-pulse" />
            AI Topic
          </button>

          <label className="px-3.5 py-2 text-xs font-bold bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-750 rounded-xl transition duration-150 flex items-center gap-1.5 cursor-pointer">
            <AudioLines className="h-3.5 w-3.5" />
            + Upload Practice Audio
            <input type="file" accept="audio/*" onChange={handleAudioUpload} className="hidden" />
          </label>
        </div>
      </div>

      {/* Mode Switcher Banner & Examiner Coach Trigger */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch justify-between bg-zinc-950 p-2 rounded-2xl border border-zinc-850/80 shadow-xl">
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            onClick={() => setListeningMode("practice")}
            className={`px-4 py-3 text-xs font-extrabold rounded-xl border transition-all duration-200 flex items-center justify-center gap-2.5 cursor-pointer ${
              listeningMode === "practice"
                ? "bg-gradient-to-r from-indigo-600 via-indigo-600 to-indigo-700 border-indigo-400 text-white shadow-lg shadow-indigo-950/50 ring-1 ring-indigo-400/30"
                : "bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 hover:border-zinc-700"
            }`}
          >
            <Headphones className="h-4 w-4 shrink-0 text-indigo-300" />
            <span className="truncate">Modular Practice Mode</span>
          </button>
          <button
            onClick={() => {
              setListeningMode("mock");
              if (!isMockTimerRunning && !mockSubmitted) {
                handleStartMockExam();
              }
            }}
            className={`px-4 py-3 text-xs font-extrabold rounded-xl border transition-all duration-200 flex items-center justify-center gap-2.5 cursor-pointer ${
              listeningMode === "mock"
                ? "bg-gradient-to-r from-purple-600 via-purple-600 to-purple-700 border-purple-400 text-white shadow-lg shadow-purple-950/50 ring-1 ring-purple-400/30"
                : "bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 hover:border-zinc-700"
            }`}
          >
            <Timer className="h-4 w-4 shrink-0 text-purple-300" />
            <span className="truncate">30-Min Mock Exam (4 Parts, 40 Qs)</span>
          </button>
        </div>
        <button
          onClick={() => {
            setProTipsTab("listening");
            setIsProTipsOpen(true);
          }}
          className="px-4 py-3 md:py-0 text-xs font-extrabold bg-gradient-to-r from-amber-500/10 via-indigo-500/10 to-amber-500/10 hover:from-amber-500/20 hover:to-indigo-500/20 text-amber-400 border border-amber-500/30 rounded-xl transition duration-150 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
        >
          <Sparkles className="h-4 w-4 text-amber-400 animate-pulse" />
          Examiner Pro-Tips Coach
        </button>
      </div>

      {listeningMode === "practice" && (
        <>
          {/* Practice Action Bar */}
          <div className="bg-[#0d0d0d] border border-zinc-800 rounded-2xl p-4 md:p-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Headphones className="h-6 w-6 text-indigo-400" id="listening-icon" />
              <div className="text-left">
                <h2 className="text-lg font-bold text-white leading-snug">Listening Passages & Tracks</h2>
                <p className="text-xs text-zinc-400">Practice IELTS Listening across Parts 1, 2, 3, and 4</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
              <button
                onClick={() => setShowChangeTrackModal(true)}
                className="px-4 py-2.5 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white border border-indigo-500 rounded-xl shadow-md shadow-indigo-950/30 transition duration-150 flex items-center gap-2 cursor-pointer"
                id="choose-track-btn"
              >
                <Headphones className="h-4 w-4" />
                Choose Track / Passage
              </button>

              <button
                onClick={() => setShowTopicModal(true)}
                className="px-3.5 py-2.5 text-xs font-bold bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded-xl transition duration-150 flex items-center gap-1.5 cursor-pointer"
                id="ai-topic-listening-btn"
              >
                <Sparkles className="h-3.5 w-3.5" />
                AI Topic
              </button>
            </div>
          </div>

          {/* Practice Filters for Difficulty and Parts */}
          <div className="bg-[#0d0d0d] border border-zinc-800 rounded-2xl p-5 text-left space-y-4 shadow-xs" id="listening-filters-container">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Practice Filters</h4>
            <p className="text-xs text-zinc-500">Tailor your listening practice by choosing a target band (difficulty) and specific exam part.</p>
          </div>
          <button
            onClick={() => {
              setDifficultyFilter('all');
              setPartFilter('all');
            }}
            className="text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-700 px-3 py-1.5 rounded-xl transition duration-150 flex items-center gap-1.5 cursor-pointer"
            id="reset-listening-filters"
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
              {[1, 2, 3, 4].map((pNum) => (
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

      {/* Active Listening Track Bar */}
      <div className="bg-[#0d0d0d] border border-zinc-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-left shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400 shrink-0">
            <Headphones className="h-4 w-4" />
          </div>
          <div className="truncate">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Active Track:</span>
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                Part {listeningMaterial?.part || 1}
              </span>
              <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md border ${
                listeningMaterial?.difficulty === 'easy' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
              }`}>
                {listeningMaterial?.difficulty === 'easy' ? "Band 6/7" : "Band 8/9"}
              </span>
              {(isCustomMode || customAudioUrl) && (
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-indigo-600/30 text-indigo-300 border border-indigo-500/40">
                  Custom Audio
                </span>
              )}
            </div>
            <h3 className="text-sm font-bold text-white truncate mt-0.5">{listeningMaterial?.title || "IELTS Listening Track"}</h3>
          </div>
        </div>
        <button
          onClick={() => setShowChangeTrackModal(true)}
          className="px-3.5 py-2 text-xs font-bold bg-zinc-900 hover:bg-zinc-850 text-indigo-300 border border-zinc-750 rounded-xl transition duration-150 flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <Headphones className="h-3.5 w-3.5 text-indigo-400" />
          <span>Change Track</span>
        </button>
      </div>

      {isLoading ? (
        <div className="bg-zinc-900/30 border border-zinc-800/80 rounded-3xl p-16 text-center space-y-4 shadow-xs animate-fade-in" id="listening-loader">
          <div className="relative w-16 h-16 mx-auto">
            <div className="absolute inset-0 border-4 border-zinc-800 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-t-indigo-500 rounded-full animate-spin"></div>
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white">Gemini is creating your Listening practice track...</h3>
            <p className="text-xs text-zinc-400 max-w-sm mx-auto">Writing dialogues, configuring question options and preparing keys. This might take 10-15 seconds.</p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col md:flex-row gap-6 w-full">
        {/* Left pane: Audio Player Controls */}
        <div className="w-full md:w-[40%] shrink-0 min-w-0 space-y-6">
          <div className="bg-[#0d0d0d] border border-zinc-800 text-white rounded-3xl p-6 md:p-8 shadow-xl text-left space-y-6">
            <div className="flex justify-between items-center gap-2 flex-wrap">
              <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full uppercase tracking-wider">
                Practice Audio Player
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowChangeTrackModal(true)}
                  className="px-2.5 py-1 text-[11px] font-extrabold bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-lg transition duration-150 flex items-center gap-1 cursor-pointer"
                  title="Clear or switch current listening track"
                >
                  <RefreshCw className="h-3 w-3" />
                  Change Track
                </button>
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-md uppercase">
                  Active
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white leading-snug">
                {customAudioName || material.title}
              </h3>
              <p className="text-xs text-zinc-400">
                {customAudioName ? "Uploaded file response" : "AI IELTS Simulated Spoken English"}
              </p>
            </div>

            {/* Simulated audio frequency waves */}
            <div className="h-16 flex items-center justify-center gap-1 bg-zinc-950 rounded-2xl border border-zinc-900 px-4">
              {isPlaying ? (
                Array.from({ length: 24 }).map((_, i) => {
                  const h = 10 + Math.random() * 80;
                  return (
                    <div
                      key={i}
                      className="w-1 bg-indigo-500 rounded-full transition-all duration-150"
                      style={{ height: `${h}%` }}
                    />
                  );
                })
              ) : (
                <div className="text-xs text-zinc-500 italic">Audio paused</div>
              )}
            </div>

            {/* Custom Slider / Progress Bar */}
            <div className="space-y-2">
              <div
                onClick={handleProgressBarClick}
                className="w-full h-2 bg-zinc-800 rounded-full cursor-pointer relative overflow-hidden hover:h-2.5 transition-all duration-100"
              >
                <div
                  className="h-full bg-indigo-500 rounded-full"
                  style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                />
              </div>

              <div className="flex justify-between text-[11px] font-mono text-zinc-400">
                <span>{formatAudioTime(currentTime)}</span>
                <span>{formatAudioTime(duration)}</span>
              </div>
            </div>

            {/* Core HTML5 Audio element */}
            <audio
              ref={audioRef}
              src={customAudioUrl || material.audioUrl}
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              onEnded={() => setIsPlaying(false)}
            />

            {/* Playback Actions buttons */}
            <div className="flex justify-center items-center gap-4 pt-2">
              <button
                onClick={() => skipTime(-10)}
                className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-300 flex items-center justify-center hover:bg-zinc-800 transition cursor-pointer"
                title="Rewind 10s"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={togglePlay}
                className="w-14 h-14 rounded-full bg-indigo-600 hover:bg-indigo-700 border border-indigo-500 text-white flex items-center justify-center hover:scale-105 active:scale-95 shadow-md shadow-indigo-950/15 transition cursor-pointer"
                title={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? <Pause className="h-6 w-6 stroke-2" /> : <Play className="h-6 w-6 stroke-2 ml-0.5" />}
              </button>
              <button
                onClick={() => skipTime(10)}
                className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-300 flex items-center justify-center hover:bg-zinc-800 transition cursor-pointer"
                title="Skip Forward 10s"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {/* Transcript Toggle & View */}
            {material.audioScript && !customAudioUrl && (
              <div className="border-t border-zinc-900 pt-4 space-y-3">
                <button
                  onClick={() => setShowTranscript(!showTranscript)}
                  className="w-full flex items-center justify-between text-xs text-zinc-400 hover:text-white font-semibold cursor-pointer select-none py-1.5 px-3 bg-zinc-950 rounded-xl border border-zinc-900"
                >
                  <span className="flex items-center gap-1.5">
                    <AudioLines className="h-3.5 w-3.5 text-indigo-400" />
                    {showTranscript ? "Hide Transcript" : "Show Practice Transcript"}
                  </span>
                  <span className="text-[10px] bg-zinc-900 text-indigo-400 px-2 py-0.5 rounded-md font-bold uppercase">
                    {showTranscript ? "Hide" : "Reveal"}
                  </span>
                </button>
                
                <AnimatePresence>
                  {showTranscript && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-4 text-xs leading-relaxed text-zinc-300 max-h-48 overflow-y-auto scrollbar-thin font-serif whitespace-pre-wrap">
                        {material.audioScript}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Quick Vocabulary Save Card */}
          <div className="bg-[#0d0d0d] border border-zinc-800 text-white rounded-3xl p-6 shadow-xl text-left space-y-4 relative">
            <div className="flex items-center gap-2 text-indigo-400 select-none">
              <Brain className="h-5 w-5" />
              <h4 className="text-xs font-bold uppercase tracking-wider">Listening Vocab Helper</h4>
            </div>
            <p className="text-xs text-zinc-400 leading-normal font-sans">
              Encountered a difficult academic word during this audio session? Log it instantly:
            </p>
            <form onSubmit={handleQuickSaveVocab} className="flex gap-2 w-full">
              <input
                type="text"
                placeholder="e.g. Substantiate..."
                value={vocabWord}
                onChange={(e) => setVocabWord(e.target.value)}
                className="flex-1 min-w-0 bg-zinc-950 border border-zinc-850 px-3 py-2 rounded-xl text-xs text-white focus:outline-hidden focus:border-indigo-500 font-medium font-sans"
              />
              <button
                type="submit"
                disabled={isSavingVocab || !vocabWord.trim()}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-zinc-900 disabled:text-zinc-500 text-white rounded-xl font-bold text-xs transition flex items-center gap-1 cursor-pointer shrink-0 border border-indigo-500 disabled:border-zinc-800"
              >
                {isSavingVocab ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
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
                  className="absolute -top-10 left-1/2 -translate-x-1/2 bg-emerald-600 text-white px-3 py-1 rounded-xl text-[10px] font-bold shadow-md tracking-wide"
                >
                  {vocabFeedback}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right pane: Listening Questions */}
        <div className="w-full md:flex-1 min-w-0 bg-zinc-900/20 border border-zinc-800/80 rounded-3xl shadow-xs overflow-hidden flex flex-col">
          <div className="border-b border-zinc-800 px-6 py-4 bg-[#0d0d0d] flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-400 tracking-wider uppercase">Multiple Choice Comprehension</span>
            <span className="text-xs text-zinc-500">Answer sheet</span>
          </div>

          <div className="p-6 md:p-8 space-y-6 overflow-y-auto max-h-[550px] scrollbar-thin text-left">
            {/* Grading Report */}
            {isSubmitted && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-zinc-950 border border-zinc-800 text-white rounded-2xl p-5 text-center space-y-2 shadow-xs"
              >
                <div className="flex justify-center items-center gap-2">
                  <span className="text-2xl font-extrabold text-emerald-400">{correctCount}</span>
                  <span className="text-sm text-zinc-400">/ {material.questions.length} Correct Answers</span>
                </div>
                <p className="text-[11px] text-zinc-500">
                  Great training! Review the explanation keys below to solidify your listening strategies.
                </p>
              </motion.div>
            )}

            {/* Questions lists */}
            <div className="space-y-6">
              {material.questions.map((q, index) => {
                const userAns = userAnswers[q.id];
                const isCorrect = userAns === q.correctAnswer;
                return (
                  <div
                    key={q.id}
                    className={`p-4 md:p-5 rounded-2xl border transition duration-150 ${
                      isSubmitted
                        ? isCorrect
                          ? "border-emerald-500/30 bg-emerald-500/5"
                          : "border-rose-500/30 bg-rose-50/5"
                        : "border-zinc-800 bg-zinc-900/10"
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-300 shrink-0">
                            Q{index + 1}
                          </span>
                          {q.questionType && (
                            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-indigo-950/80 text-indigo-300 border border-indigo-800/60 uppercase tracking-wider shrink-0">
                              {getQuestionTypeLabel(q.questionType)}
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-bold text-white leading-snug">
                          {q.questionText}
                        </p>
                      </div>

                      {/* Diagram or map display if available */}
                      {q.diagramUrl && (
                        <div className="my-2">
                          <img src={q.diagramUrl} alt="Plan/Map Diagram" className="w-full max-w-md rounded-xl border border-zinc-800 object-cover shadow-sm" />
                        </div>
                      )}

                      {/* Word limit constraint notice */}
                      {q.maxWords && (
                        <div className="text-[11px] font-bold text-amber-400 bg-amber-950/40 border border-amber-800/40 px-2.5 py-1 rounded-lg w-fit italic">
                          * {q.maxWords}
                        </div>
                      )}

                      {q.options && q.options.length > 0 ? (
                        <div className="grid grid-cols-1 gap-2 mt-2">
                          {q.options.map((opt, optIdx) => {
                            const letter = opt.trim().substring(0, 1).toUpperCase();
                            const isSelected = (userAns || "").trim().toUpperCase() === letter || (userAns || "").trim().toUpperCase() === opt.trim().toUpperCase();
                            return (
                              <button
                                key={opt}
                                disabled={isSubmitted}
                                onClick={() => handleAnswerChange(q.id, letter.length === 1 ? letter : opt)}
                                className={`w-full text-left px-4 py-2.5 text-xs rounded-xl border font-medium transition duration-150 flex items-start justify-between gap-3 ${
                                  isSelected
                                    ? "bg-indigo-600 border-indigo-600 text-white"
                                    : "bg-zinc-900/60 border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700 text-zinc-300"
                                } ${isSubmitted ? "cursor-not-allowed" : "cursor-pointer"}`}
                              >
                                <span className="flex-1 min-w-0 break-words text-left">{opt}</span>
                                {isSubmitted && (letter === q.correctAnswer || opt === q.correctAnswer) && (
                                  <span className="text-[9px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded-sm shrink-0">Correct</span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="mt-2">
                          <input
                            type="text"
                            disabled={isSubmitted}
                            value={userAns || ""}
                            onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                            placeholder={q.inputPlaceholder || "Type answer here..."}
                            className="w-full px-4 py-2.5 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl text-xs text-zinc-100 placeholder-zinc-500 outline-hidden font-medium"
                          />
                        </div>
                      )}

                      {/* Score correction labels */}
                      {isSubmitted && (
                        <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between text-xs">
                          <span className="font-semibold flex items-center gap-1">
                            {isCorrect ? (
                              <span className="text-emerald-400 flex items-center gap-1">
                                <Check className="h-4 w-4 text-emerald-500" /> Correct Answer
                              </span>
                            ) : (
                              <span className="text-rose-400 flex items-center gap-1">
                                <AlertTriangle className="h-4 w-4 text-rose-500" /> Incorrect (Your response: {userAns || "None"})
                              </span>
                            )}
                          </span>
                          <span className="font-bold text-zinc-500">
                            Key: <span className="text-indigo-400">{q.correctAnswer}</span>
                          </span>
                        </div>
                      )}

                      {/* Explanation displayed */}
                      {isSubmitted && q.explanation && (
                        <div className="mt-3 bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 text-xs text-zinc-400 leading-relaxed">
                          <div className="flex gap-1.5 items-center font-bold text-indigo-400 mb-1">
                            <HelpCircle className="h-3.5 w-3.5" /> Explanation Key
                          </div>
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border-t border-zinc-800 px-6 py-4 bg-[#0d0d0d] flex justify-end gap-3">
            {isSubmitted ? (
              <button
                onClick={handleResetListening}
                className="px-5 py-2.5 text-sm font-semibold bg-zinc-800 hover:bg-zinc-700 border border-zinc-700/60 text-zinc-200 rounded-xl transition duration-150 flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Quiz
              </button>
            ) : (
              <button
                onClick={handleSubmitAnswers}
                className="px-6 py-2.5 text-sm font-bold bg-indigo-600 hover:bg-indigo-700 border border-indigo-500 text-white rounded-xl shadow-md shadow-indigo-950/20 transition duration-150 flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                Submit Answers
              </button>
            )}
          </div>
        </div>
      </div>)}
        </>
      )}

      {/* --- RENDER 30-MINUTE FULL MOCK EXAM MODE --- */}
      {listeningMode === "mock" && (
        <div className="space-y-6">
          {/* Mock Exam Dashboard Header / Scoring Status */}
          <div className="bg-[#0e0e14] border border-indigo-950/80 rounded-2xl p-5 md:p-6 text-left flex flex-col md:flex-row items-center justify-between gap-5 shadow-2xl animate-fade-in">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-widest bg-indigo-600 text-white px-2.5 py-0.5 rounded-md">Official Format</span>
                <span className="text-xs font-bold uppercase tracking-widest bg-zinc-850 text-zinc-300 px-2.5 py-0.5 rounded-md">30 Minutes</span>
              </div>
              <h2 className="text-xl font-extrabold text-white">Academic Listening Full Mock Exam</h2>
              <p className="text-xs text-zinc-400">Contains 4 complete conversation/lecture sections and exactly 40 graded questions.</p>
            </div>

            <div className="flex items-center gap-4 w-full md:w-auto justify-end">
              {/* Main Timer Display */}
              <div className={`flex items-center gap-3 px-5 py-3 rounded-2xl border font-mono font-bold shadow-md ${
                mockSubmitted 
                  ? "bg-zinc-900/60 border-zinc-800 text-zinc-500"
                  : mockTimeRemaining < 180 
                  ? "bg-rose-950/40 border-rose-500/50 text-rose-400 animate-pulse"
                  : "bg-zinc-950 border-zinc-850 text-emerald-400"
              }`}>
                <Timer className={`h-5 w-5 ${isMockTimerRunning && !mockSubmitted ? "animate-spin text-indigo-400" : ""}`} />
                <div className="text-right">
                  <p className="text-[9px] font-sans font-bold text-zinc-500 uppercase tracking-widest leading-none">Remaining</p>
                  <p className="text-lg mt-0.5 leading-none">
                    {formatAudioTime(mockTimeRemaining)}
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
                  onClick={handleStartMockExam}
                  className="px-4 py-2.5 text-xs font-extrabold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition duration-150 cursor-pointer border border-indigo-500 flex items-center gap-1.5"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Retake Exam
                </button>
              )}
            </div>
          </div>

          {/* Main Dual-Pane for active mock section */}
          <div className="flex flex-col md:flex-row gap-6 w-full">
            {/* Left Pane: Audio Section Player Controls */}
            <div className="w-full md:w-[40%] shrink-0 min-w-0 space-y-6">
              <div className="bg-[#0d0d0d] border border-zinc-800 text-white rounded-3xl p-6 md:p-8 shadow-xl text-left space-y-6">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full uppercase tracking-wider">
                    Exam Audio Player
                  </span>
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/15 px-2.5 py-1 rounded-full uppercase">
                    Section {activeMockSection.section} / 4
                  </span>
                </div>

                {/* Quick Section Switcher */}
                <div className="grid grid-cols-4 gap-1 bg-zinc-950 p-1 rounded-xl border border-zinc-900">
                  {MOCK_LISTENING_SECTIONS.map((sec, idx) => (
                    <button
                      key={sec.section}
                      onClick={() => handleMockSectionSelect(idx)}
                      className={`py-2 text-[10px] font-bold rounded-lg transition duration-150 cursor-pointer ${
                        mockActiveSectionIdx === idx
                          ? "bg-indigo-600 text-white"
                          : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
                      }`}
                    >
                      Sec {sec.section}
                    </button>
                  ))}
                </div>

                <div className="space-y-1">
                  <h3 className="text-base font-bold text-white leading-snug">
                    {activeMockSection.title}
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {activeMockSection.description}
                  </p>
                </div>

                {/* Simulated audio frequency waves */}
                <div className="h-16 flex items-center justify-center gap-1 bg-zinc-950 rounded-2xl border border-zinc-900 px-4">
                  {isMockAudioPlaying ? (
                    Array.from({ length: 24 }).map((_, i) => {
                      const h = 10 + Math.random() * 80;
                      return (
                        <div
                          key={i}
                          className="w-1 bg-indigo-500 rounded-full transition-all duration-150"
                          style={{ height: `${h}%` }}
                        />
                      );
                    })
                  ) : (
                    <div className="text-xs text-zinc-500 italic">Audio paused</div>
                  )}
                </div>

                {/* Progress Bar */}
                <div className="space-y-2">
                  <div
                    onClick={(e) => {
                      if (mockAudioRef.current && mockAudioDuration) {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const offsetX = e.clientX - rect.left;
                        const pct = offsetX / rect.width;
                        mockAudioRef.current.currentTime = pct * mockAudioDuration;
                      }
                    }}
                    className="w-full h-2 bg-zinc-800 rounded-full cursor-pointer relative overflow-hidden hover:h-2.5 transition-all duration-100"
                  >
                    <div
                      className="h-full bg-indigo-500 rounded-full"
                      style={{ width: `${mockAudioDuration ? (mockAudioCurrentTime / mockAudioDuration) * 100 : 0}%` }}
                    />
                  </div>

                  <div className="flex justify-between text-[11px] font-mono text-zinc-400">
                    <span>{formatAudioTime(mockAudioCurrentTime)}</span>
                    <span>{formatAudioTime(mockAudioDuration)}</span>
                  </div>
                </div>

                {/* HTML5 Audio */}
                <audio
                  ref={mockAudioRef}
                  src={activeMockSection.audioUrl}
                  onTimeUpdate={() => {
                    if (mockAudioRef.current) {
                      setMockAudioCurrentTime(mockAudioRef.current.currentTime);
                    }
                  }}
                  onLoadedMetadata={() => {
                    if (mockAudioRef.current) {
                      setMockAudioDuration(mockAudioRef.current.duration);
                    }
                  }}
                  onEnded={() => setIsMockAudioPlaying(false)}
                />

                {/* Audio actions */}
                <div className="flex justify-center items-center gap-4 pt-2">
                  <button
                    onClick={() => {
                      if (mockAudioRef.current) {
                        mockAudioRef.current.currentTime = Math.max(0, mockAudioRef.current.currentTime - 10);
                      }
                    }}
                    className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-300 flex items-center justify-center hover:bg-zinc-800 transition cursor-pointer"
                    title="Rewind 10s"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => {
                      if (!mockAudioRef.current) return;
                      if (isMockAudioPlaying) {
                        mockAudioRef.current.pause();
                        setIsMockAudioPlaying(false);
                      } else {
                        mockAudioRef.current.play().catch(e => console.error("Audio error: ", e));
                        setIsMockAudioPlaying(true);
                      }
                    }}
                    className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-500 transition duration-150 shadow-lg shadow-indigo-950/40 cursor-pointer"
                    title={isMockAudioPlaying ? "Pause Audio" : "Play Audio"}
                  >
                    {isMockAudioPlaying ? <Pause className="h-5 w-5 text-white" /> : <Play className="h-5 w-5 text-white ml-0.5" />}
                  </button>
                  <button
                    onClick={() => {
                      if (mockAudioRef.current) {
                        mockAudioRef.current.currentTime = Math.min(mockAudioDuration, mockAudioRef.current.currentTime + 10);
                      }
                    }}
                    className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-300 flex items-center justify-center hover:bg-zinc-800 transition cursor-pointer"
                    title="Skip 10s"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Quick Script Reveal */}
              <div className="bg-[#0d0d0d] border border-zinc-800 text-white rounded-3xl p-5 shadow-xl text-left space-y-3">
                <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Exam Script helper</h4>
                <p className="text-xs text-zinc-500">Transcripts are available for review purposes after submitting your answers.</p>
                {mockSubmitted ? (
                  <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-4 text-xs leading-relaxed text-zinc-300 max-h-48 overflow-y-auto scrollbar-thin font-serif whitespace-pre-wrap">
                    {activeMockSection.audioScript}
                  </div>
                ) : (
                  <div className="text-xs italic text-zinc-600 bg-zinc-950/40 p-4 border border-zinc-900 rounded-xl border-dashed">
                    🔐 Transcripts are locked. Complete and submit the mock exam to unlock full section scripts.
                  </div>
                )}
              </div>
            </div>

            {/* Right Pane: 10 Sectional Questions */}
            <div className="w-full md:flex-1 min-w-0 bg-zinc-900/20 border border-zinc-800/80 rounded-3xl shadow-xs overflow-hidden flex flex-col">
              <div className="border-b border-zinc-800 px-6 py-4 bg-[#0d0d0d] flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400 tracking-wider uppercase">Section Questions</span>
                <span className="text-xs bg-zinc-800 text-zinc-300 font-bold px-2 py-0.5 rounded-md">
                  {activeSectionQuestions.length} Questions
                </span>
              </div>

              {/* 40-Question Progress Board (Collapse/Expand) */}
              <div className="border-b border-zinc-800/60 bg-[#0b0b10] px-6 py-3 shrink-0">
                <button
                  onClick={() => setMockIsPaletteExpanded(!mockIsPaletteExpanded)}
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
                    <span>{mockIsPaletteExpanded ? "Hide Palette" : "Show Palette"}</span>
                    <ChevronRight className={`h-3 w-3 transition-transform duration-200 ${mockIsPaletteExpanded ? "rotate-90" : ""}`} />
                  </div>
                </button>

                {mockIsPaletteExpanded && (
                  <div className="mt-3 pt-3 border-t border-zinc-850/60">
                    <p className="text-[10px] text-zinc-500 mb-2.5 leading-relaxed">
                      Click any number to jump to its corresponding section and scroll directly to that question.
                    </p>
                    <div className="grid grid-cols-8 sm:grid-cols-10 gap-1.5 max-h-[160px] overflow-y-auto pr-1 scrollbar-thin text-left">
                      {Array.from({ length: 40 }, (_, idx) => {
                        const qNum = idx + 1;
                        const uAns = mockUserAnswers[qNum];
                        const hasAns = !!uAns;
                        const qObj = MOCK_LISTENING_QUESTIONS.find(mq => mq.questionNumber === qNum);
                        const qSec = qObj ? qObj.section : 1;
                        const isCorrect = qObj ? (uAns || "").trim().toUpperCase() === qObj.correctAnswer.trim().toUpperCase() : false;

                        let bgClass = "bg-zinc-950 border-zinc-850 text-zinc-400 hover:border-zinc-700";
                        if (mockSubmitted) {
                          bgClass = isCorrect
                            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20"
                            : "bg-rose-500/10 border-rose-500/30 text-rose-400 hover:bg-rose-500/20";
                        } else if (hasAns) {
                          bgClass = "bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-700";
                        }

                        const isQuestionInActiveSec = qSec === activeMockSection.section;
                        const borderActiveStyle = isQuestionInActiveSec
                          ? "ring-2 ring-indigo-500/50 ring-offset-2 ring-offset-zinc-950"
                          : "";

                        return (
                          <button
                            key={qNum}
                            onClick={() => {
                              setMockActiveSectionIdx(qSec - 1);
                              setTimeout(() => {
                                const el = document.getElementById(`mock-listening-q-${qNum}`);
                                if (el) {
                                  el.scrollIntoView({ behavior: "smooth", block: "center" });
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

              <div className="p-6 md:p-8 space-y-6 overflow-y-auto max-h-[550px] scrollbar-thin text-left">
                {/* Scoring Board on submission */}
                {mockSubmitted && mockScore && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-zinc-950 border border-zinc-800 text-white rounded-2xl p-5 text-center space-y-2 shadow-xs"
                  >
                    <div className="flex justify-center items-center gap-2">
                      <span className="text-3xl font-extrabold text-emerald-400">{mockScore.correct}</span>
                      <span className="text-sm text-zinc-400">/ 40 Correct Answers</span>
                    </div>
                    <div className="text-xs text-zinc-400">
                      Estimated IELTS Listening Band Score: <span className="font-extrabold text-indigo-400">{mockScore.band}</span>
                    </div>
                    <p className="text-[11px] text-zinc-500 leading-normal pt-2 border-t border-zinc-850">
                      Calculated using standard IELTS Listening score conversion metrics. Look over explanations to strengthen your core comprehension.
                    </p>
                  </motion.div>
                )}

                {/* Questions List */}
                <div className="space-y-6">
                  {activeSectionQuestions.map((q) => {
                    const uAns = mockUserAnswers[q.questionNumber];
                    const isCorrect = (uAns || "").trim().toUpperCase() === q.correctAnswer.trim().toUpperCase();

                    return (
                      <div
                        key={q.questionNumber}
                        id={`mock-listening-q-${q.questionNumber}`}
                        className={`p-4 md:p-5 rounded-2xl border transition duration-150 ${
                          mockSubmitted
                            ? isCorrect
                              ? "border-emerald-500/30 bg-emerald-500/5"
                              : "border-rose-500/30 bg-rose-50/5"
                            : "border-zinc-800 bg-zinc-900/10"
                        }`}
                      >
                        <div className="space-y-3">
                          <div className="space-y-2">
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
                            <p className="text-sm font-bold text-white leading-snug">
                              {q.questionText}
                            </p>
                          </div>

                          {/* Diagram or map display if available */}
                          {q.diagramUrl && (
                            <div className="my-2">
                              <img src={q.diagramUrl} alt="Plan/Map Diagram" className="w-full max-w-md rounded-xl border border-zinc-800 object-cover shadow-sm" />
                            </div>
                          )}

                          {/* Word limit constraint notice */}
                          {q.maxWords && (
                            <div className="text-[11px] font-bold text-amber-400 bg-amber-950/40 border border-amber-800/40 px-2.5 py-1 rounded-lg w-fit italic">
                              * {q.maxWords}
                            </div>
                          )}

                          {q.options && q.options.length > 0 ? (
                            <div className="grid grid-cols-1 gap-2 mt-2">
                              {q.options.map((opt) => {
                                const letter = opt.trim().substring(0, 1).toUpperCase();
                                const isSelected = (uAns || "").trim().toUpperCase() === letter || (uAns || "").trim().toUpperCase() === opt.trim().toUpperCase();
                                return (
                                  <button
                                    key={opt}
                                    disabled={mockSubmitted}
                                    onClick={() => {
                                      if (mockSubmitted) return;
                                      setMockUserAnswers(prev => ({
                                        ...prev,
                                        [q.questionNumber]: letter.length === 1 ? letter : opt
                                      }));
                                    }}
                                    className={`w-full text-left px-4 py-2.5 text-xs rounded-xl border font-medium transition duration-150 flex items-start justify-between gap-3 ${
                                      isSelected
                                        ? "bg-indigo-600 border-indigo-600 text-white"
                                        : "bg-zinc-900/60 border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700 text-zinc-300"
                                    } ${mockSubmitted ? "cursor-not-allowed" : "cursor-pointer"}`}
                                  >
                                    <span className="flex-1 min-w-0 break-words text-left">{opt}</span>
                                    {mockSubmitted && (letter === q.correctAnswer || opt === q.correctAnswer) && (
                                      <span className="text-[9px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded-sm shrink-0">Correct</span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="mt-2">
                              <input
                                type="text"
                                disabled={mockSubmitted}
                                value={uAns || ""}
                                onChange={(e) => {
                                  if (mockSubmitted) return;
                                  setMockUserAnswers(prev => ({
                                    ...prev,
                                    [q.questionNumber]: e.target.value
                                  }));
                                }}
                                placeholder={q.inputPlaceholder || "Type answer here..."}
                                className="w-full px-4 py-2.5 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl text-xs text-zinc-100 placeholder-zinc-500 outline-hidden font-medium"
                              />
                            </div>
                          )}

                          {/* Score corrections */}
                          {mockSubmitted && (
                            <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between text-xs">
                              <span className="font-semibold flex items-center gap-1">
                                {isCorrect ? (
                                  <span className="text-emerald-400 flex items-center gap-1">
                                    <Check className="h-4 w-4 text-emerald-500" /> Correct Answer
                                  </span>
                                ) : (
                                  <span className="text-rose-400 flex items-center gap-1">
                                    <AlertTriangle className="h-4 w-4 text-rose-500" /> Incorrect (Your response: {uAns || "None"})
                                  </span>
                                )}
                              </span>
                              <span className="font-bold text-zinc-500">
                                Key: <span className="text-indigo-400">{q.correctAnswer}</span>
                              </span>
                            </div>
                          )}

                          {/* Explanation displayed */}
                          {mockSubmitted && q.explanation && (
                            <div className="mt-3 bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 text-xs text-zinc-400 leading-relaxed">
                              <div className="flex gap-1.5 items-center font-bold text-indigo-400 mb-1">
                                <HelpCircle className="h-3.5 w-3.5" /> Explanation Key
                              </div>
                              {q.explanation}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Bottom Actions bar */}
              <div className="border-t border-zinc-800 px-6 py-4 bg-[#0d0d0d] flex justify-end gap-3">
                {mockSubmitted ? (
                  <button
                    onClick={handleStartMockExam}
                    className="px-5 py-2.5 text-sm font-semibold bg-zinc-800 hover:bg-zinc-700 border border-zinc-700/60 text-zinc-200 rounded-xl transition duration-150 flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Reset Mock Exam
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      if (Object.keys(mockUserAnswers).length === 0) {
                        alert("Please answer at least one question before submitting.");
                        return;
                      }
                      if (confirm("Are you sure you want to submit your listening mock exam? All 40 questions will be graded and saved.")) {
                        handleMockSubmit();
                      }
                    }}
                    className="px-6 py-2.5 text-sm font-bold bg-indigo-600 hover:bg-indigo-700 border border-indigo-500 text-white rounded-xl shadow-md shadow-indigo-950/20 transition duration-150 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    Submit Mock Exam (40 Qs)
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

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
                  <h3 className="text-lg font-bold text-white">Custom AI Listening Generator</h3>
                  <p className="text-xs text-zinc-400">Specify an academic, educational, or transactional topic</p>
                </div>
                <button onClick={() => setShowTopicModal(false)} className="text-zinc-500 hover:text-white text-lg cursor-pointer">✕</button>
              </div>

              <form onSubmit={handleGenerateAIListening} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-300">Listening Topic / Context</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. University course enrolment, Library services"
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
                    <label className="text-xs font-bold text-zinc-300 block">Listening Part</label>
                    <select
                      value={customPart}
                      onChange={(e) => setCustomPart(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/25 cursor-pointer font-bold"
                    >
                      <option value={1}>Part 1 (Conversation)</option>
                      <option value={2}>Part 2 (Social Monologue)</option>
                      <option value={3}>Part 3 (Academic Group)</option>
                      <option value={4}>Part 4 (Academic Lecture)</option>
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

      {/* MODAL: PASTE LISTENING TRANSCRIPT */}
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
                  <h3 className="text-lg font-bold text-white">Paste Listening Transcript</h3>
                  <p className="text-xs text-zinc-400">Paste any dialog or lecture transcript, and Gemini will generate proportional questions with audio narration script.</p>
                </div>
                <button onClick={() => setShowPasteModal(false)} className="text-zinc-500 hover:text-white text-lg cursor-pointer">✕</button>
              </div>

              <form onSubmit={handleUploadCustomTranscript} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-300">Assign to Listening Part</label>
                  <div className="grid grid-cols-4 gap-2">
                    {[1, 2, 3, 4].map((pNum) => (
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
                  <label className="text-xs font-bold text-zinc-300">Transcript Body Text</label>
                  <textarea
                    required
                    rows={10}
                    placeholder="Paste listening dialogue or academic lecture transcript here..."
                    value={customTranscriptText}
                    onChange={(e) => setCustomTranscriptText(e.target.value)}
                    className="w-full p-4 text-sm bg-[#0d0d0d] border border-zinc-800 rounded-xl text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/25 leading-relaxed font-normal"
                  />
                  {customTranscriptText.trim() && (
                    <p className="text-[11px] text-indigo-400 font-mono font-semibold">
                      📊 Word Count: {customTranscriptText.trim().split(/\s+/).length} words → Generating ~{Math.min(10, Math.max(5, Math.round(customTranscriptText.trim().split(/\s+/).length / 70)))} proportional questions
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
                    Create Questions
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: CHOOSE / CHANGE LISTENING TRACK */}
      <AnimatePresence>
        {showChangeTrackModal && (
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
                    <Headphones className="h-5 w-5 text-indigo-400" />
                    Choose IELTS Listening Track / Passage
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">Select from our library of audio tracks (Part 1 to Part 4) or generate custom scripts.</p>
                </div>
                <button onClick={() => setShowChangeTrackModal(false)} className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-zinc-850 transition cursor-pointer">✕</button>
              </div>

              {/* Action Tabs Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-1.5 bg-zinc-950 border border-zinc-850 rounded-2xl shrink-0 text-xs">
                <span className="text-zinc-400 font-bold px-3 uppercase tracking-wider text-[10px]">Select Source:</span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setShowChangeTrackModal(false);
                      setShowPasteModal(true);
                    }}
                    className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700/80 rounded-xl font-bold transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5 text-indigo-400" />
                    <span>Paste Script</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowChangeTrackModal(false);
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
                    <input type="file" accept=".txt" onChange={(e) => { handleFileImport(e); setShowChangeTrackModal(false); }} className="hidden" />
                  </label>
                </div>
              </div>

              {/* Listening Tracks List */}
              <div className="space-y-3 overflow-y-auto pr-1 scrollbar-thin flex-1">
                <div className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <span>Available IELTS Listening Tracks</span>
                  <span className="bg-zinc-850 text-indigo-400 px-2 py-0.5 rounded-md text-[10px]">{SAMPLE_LISTENING_MATERIALS.length} Tracks</span>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {SAMPLE_LISTENING_MATERIALS.map((m) => {
                    const isCurrent = !isCustomMode && selectedMaterialId === m.id;
                    return (
                      <div
                        key={m.id}
                        className={`p-4 rounded-2xl border transition text-left flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                          isCurrent
                            ? "bg-indigo-950/20 border-indigo-500/60 ring-1 ring-indigo-500/30"
                            : "bg-zinc-950/70 hover:bg-zinc-900 border-zinc-850 hover:border-zinc-700"
                        }`}
                      >
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                              Part {m.part}
                            </span>
                            <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md border ${
                              m.difficulty === 'easy' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                            }`}>
                              {m.difficulty}
                            </span>
                            <span className="text-[10px] font-mono text-zinc-400">
                              {m.questions.length} Questions
                            </span>
                          </div>
                          <h4 className="text-sm font-bold text-white truncate">{m.title}</h4>
                          {m.audioScript && (
                            <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed font-serif">
                              {m.audioScript.slice(0, 140)}...
                            </p>
                          )}
                        </div>

                        <button
                          onClick={() => {
                            setSelectedMaterialId(m.id);
                            setIsCustomMode(false);
                            setUserAnswers({});
                            setIsSubmitted(false);
                            setCustomAudioUrl(null);
                            setCustomAudioName(null);
                            setShowChangeTrackModal(false);
                          }}
                          disabled={isCurrent}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition shrink-0 cursor-pointer ${
                            isCurrent
                              ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 opacity-80 cursor-default"
                              : "bg-indigo-600 hover:bg-indigo-700 text-white border border-indigo-500 shadow-md hover:scale-102"
                          }`}
                        >
                          {isCurrent ? "Active Track" : "Select Track"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end pt-3 border-t border-zinc-900 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowChangeTrackModal(false)}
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

    </div>
  );
}
