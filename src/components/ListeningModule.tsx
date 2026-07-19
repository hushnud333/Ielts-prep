import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Headphones, Play, Pause, RotateCcw, Check, AlertTriangle, HelpCircle, AudioLines, Brain, Plus, RefreshCw, Send, ChevronLeft, ChevronRight } from "lucide-react";
import { SAMPLE_LISTENING_MATERIALS } from "../data";
import { saveAttempt, calculateListeningBand } from "../lib/performance";

export default function ListeningModule() {
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>(SAMPLE_LISTENING_MATERIALS[0].id);
  
  // Filters state
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | 'easy' | 'hard'>('all');
  const [partFilter, setPartFilter] = useState<'all' | number>('all');

  const filteredMaterials = SAMPLE_LISTENING_MATERIALS.filter(item => {
    const matchesDiff = difficultyFilter === 'all' || item.difficulty === difficultyFilter;
    const matchesPart = partFilter === 'all' || item.part === partFilter;
    return matchesDiff && matchesPart;
  });

  const material = SAMPLE_LISTENING_MATERIALS.find(m => m.id === selectedMaterialId) || filteredMaterials[0] || SAMPLE_LISTENING_MATERIALS[0];
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null);
  const [customAudioName, setCustomAudioName] = useState<string | null>(null);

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

        <div className="w-full sm:w-auto flex justify-end">
          <label className="px-4 py-2 text-xs font-bold bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 rounded-xl transition duration-150 flex items-center gap-1.5 cursor-pointer border border-indigo-500/20">
            <AudioLines className="h-3.5 w-3.5" />
            + Upload Practice Audio
            <input type="file" accept="audio/*" onChange={handleAudioUpload} className="hidden" />
          </label>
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

      {/* Choice Buttons for Listening Passages & Questions */}
      <div className="bg-[#0d0d0d] border border-zinc-800 rounded-2xl p-5 text-left space-y-3.5" id="listening-passages-list">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Select Listening Section & Questions:</h4>
          {customAudioUrl && (
            <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded-full font-bold">
              Custom Audio Loaded
            </span>
          )}
        </div>

        {filteredMaterials.length === 0 ? (
          <div className="bg-zinc-950/40 border border-dashed border-zinc-800 rounded-2xl p-8 text-center space-y-3" id="no-listening-matched">
            <AlertTriangle className="h-8 w-8 text-indigo-400/80 mx-auto" />
            <div className="space-y-1">
              <p className="text-xs font-bold text-zinc-300">No listening tracks match your current filter selection.</p>
              <p className="text-xs text-zinc-500 max-w-md mx-auto">
                No matching preloaded materials. You can easily reset the filters or upload a custom practice audio file using the button above!
              </p>
            </div>
            <button
              onClick={() => {
                setDifficultyFilter('all');
                setPartFilter('all');
              }}
              className="px-4 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition duration-150 cursor-pointer"
            >
              Show All Tracks
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {filteredMaterials.map((item, idx) => {
              const isSelected = selectedMaterialId === item.id && !customAudioUrl;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setSelectedMaterialId(item.id);
                    setUserAnswers({});
                    setIsSubmitted(false);
                    setCustomAudioUrl(null);
                    setCustomAudioName(null);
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
                    L{idx + 1}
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
          </div>
        )}
      </div>

      <div className="flex flex-col md:flex-row gap-6 w-full">
        {/* Left pane: Audio Player Controls */}
        <div className="w-full md:w-[40%] shrink-0 min-w-0 space-y-6">
          <div className="bg-[#0d0d0d] border border-zinc-800 text-white rounded-3xl p-6 md:p-8 shadow-xl text-left space-y-6">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full uppercase tracking-wider">
                Practice Audio Player
              </span>
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-md uppercase">
                Active Track
              </span>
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
                      <p className="text-sm font-bold text-white leading-snug">
                        {index + 1}. {q.questionText}
                      </p>

                      <div className="grid grid-cols-1 gap-2 mt-2">
                        {q.options.map((opt) => {
                          const letter = opt.trim().substring(0, 1).toUpperCase();
                          const isSelected = userAns === letter;
                          return (
                            <button
                              key={opt}
                              disabled={isSubmitted}
                              onClick={() => handleAnswerChange(q.id, letter)}
                              className={`w-full text-left px-4 py-2.5 text-xs rounded-xl border font-medium transition duration-150 flex items-start justify-between gap-3 ${
                                isSelected
                                  ? "bg-indigo-600 border-indigo-600 text-white"
                                  : "bg-zinc-900/60 border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700 text-zinc-300"
                              } ${isSubmitted ? "cursor-not-allowed" : "cursor-pointer"}`}
                            >
                              <span className="flex-1 min-w-0 break-words text-left">{opt}</span>
                              {isSubmitted && letter === q.correctAnswer && (
                                <span className="text-[9px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded-sm shrink-0">Correct</span>
                              )}
                            </button>
                          );
                        })}
                      </div>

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
      </div>
    </div>
  );
}
