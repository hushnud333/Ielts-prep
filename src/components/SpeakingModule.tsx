import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Mic, Square, Play, Pause, Trash, Download, Sparkles, AlertCircle, CheckCircle, ChevronRight, Clock, HelpCircle, FileAudio, BookOpen, UserCheck, MapPin, Sparkle, ListTodo, Plus, X, PenTool, Award, BookMarked, Copy, Check, Info, Headphones } from "lucide-react";
import { SAMPLE_SPEAKING_CUES, SAMPLE_SPEAKING_PART1 } from "../data";
import { SavedRecording, SpeakingEvaluation } from "../types";
import { saveAttempt, getAttempts } from "../lib/performance";
import { getDynamicTips } from "../utils/speakingTips";

export default function SpeakingModule() {
  const [speakingPart, setSpeakingPart] = useState<"part1" | "part2">("part1");
  const [selectedTopicIndex, setSelectedTopicIndex] = useState<number>(0);
  const [selectedQuestionIndex, setSelectedQuestionIndex] = useState<number>(0);
  const [selectedCueIndex, setSelectedCueIndex] = useState<number>(0);
  const [isRecording, setIsRecording] = useState<boolean>(false);

  const [recordingStatus, setRecordingStatus] = useState<string>("Ready to practice");
  const [recordTime, setRecordTime] = useState<number>(0);
  
  // MediaRecorder refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Active audio URL for playback of the current recording
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [savedRecordings, setSavedRecordings] = useState<SavedRecording[]>([]);
  const [activeEvaluation, setActiveEvaluation] = useState<SpeakingEvaluation | null>(null);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [toast, setToast] = useState<{ text: string; type: "success" | "error" | "info" } | null>(null);

  const showToast = (text: string, type: "success" | "error" | "info" = "info") => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Custom question additions & scratchpad states
  const [isCustomModalOpen, setIsCustomModalOpen] = useState<boolean>(false);
  const [customCues, setCustomCues] = useState<{ title: string; bulletPoints: string[] }[]>([]);
  const [customPart1Topics, setCustomPart1Topics] = useState<{ topic: string; questions: string[] }[]>([]);

  // Add question form states
  const [newQuestionType, setNewQuestionType] = useState<"part1" | "part2">("part1");
  const [newPart1Topic, setNewPart1Topic] = useState<string>("");
  const [newPart1Question, setNewPart1Question] = useState<string>("");
  const [newCueTitle, setNewCueTitle] = useState<string>("");
  const [newCueBullets, setNewCueBullets] = useState<string>("");

  // Scratchpad interactive notes
  const [scratchpadMode, setScratchpadMode] = useState<"draw" | "type">("type");
  const [scratchpadText, setScratchpadText] = useState<string>("");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);

  // Pro-tips dynamic panel states
  const [isProTipsOpen, setIsProTipsOpen] = useState<boolean>(false);
  const [proTipsTab, setProTipsTab] = useState<"speaking" | "reading" | "listening" | "writing">("speaking");
  const [activeTipTab, setActiveTipTab] = useState<"fluency" | "vocabulary" | "grammar" | "pronunciation">("fluency");
  const [copiedText, setCopiedText] = useState<string>("");

  // Timing states for speaking preparation and response
  const [prepTime, setPrepTime] = useState<number>(60);
  const [isPrepActive, setIsPrepActive] = useState<boolean>(false);
  const prepTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Audio elements for playback
  const audioPlaybackRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Sync saved recordings and custom prompts on mount
  useEffect(() => {
    const raw = localStorage.getItem("ielts_saved_recordings");
    if (raw) {
      try {
        setSavedRecordings(JSON.parse(raw));
      } catch (e) {
        console.error(e);
      }
    }

    const rawCustomCues = localStorage.getItem("ielts_custom_speaking_cues");
    if (rawCustomCues) {
      try {
        setCustomCues(JSON.parse(rawCustomCues));
      } catch (e) {
        console.error(e);
      }
    }

    const rawCustomPart1 = localStorage.getItem("ielts_custom_speaking_part1");
    if (rawCustomPart1) {
      try {
        setCustomPart1Topics(JSON.parse(rawCustomPart1));
      } catch (e) {
        console.error(e);
      }
    }

    return () => {
      stopAllTimers();
    };
  }, []);

  const stopAllTimers = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (prepTimerRef.current) {
      clearInterval(prepTimerRef.current);
      prepTimerRef.current = null;
    }
  };

  const saveToLocalStorage = (list: SavedRecording[]) => {
    setSavedRecordings(list);
    localStorage.setItem("ielts_saved_recordings", JSON.stringify(list));
  };

  // Cue card selection
  const handleRandomCue = () => {
    if (allCues.length === 0) return;
    const idx = Math.floor(Math.random() * allCues.length);
    setSelectedCueIndex(idx);
    handleClearCurrent();
    stopAllTimers();
    setPrepTime(60);
    setIsPrepActive(false);
    clearAllScratchpad();
  };

  const handleSelectCue = (idx: number) => {
    setSelectedCueIndex(idx);
    handleClearCurrent();
    stopAllTimers();
    setPrepTime(60);
    setIsPrepActive(false);
    clearAllScratchpad();
  };

  // Part 1 topic and question selection
  const handleSelectTopic = (topicIdx: number) => {
    setSelectedTopicIndex(topicIdx);
    setSelectedQuestionIndex(0);
    handleClearCurrent();
    stopAllTimers();
  };

  const handleSelectQuestion = (qIdx: number) => {
    setSelectedQuestionIndex(qIdx);
    handleClearCurrent();
    stopAllTimers();
  };

  const handleRandomPart1 = () => {
    if (allPart1Topics.length === 0) return;
    const topicIdx = Math.floor(Math.random() * allPart1Topics.length);
    const topic = allPart1Topics[topicIdx];
    if (!topic.questions || topic.questions.length === 0) return;
    const qIdx = Math.floor(Math.random() * topic.questions.length);
    setSelectedTopicIndex(topicIdx);
    setSelectedQuestionIndex(qIdx);
    handleClearCurrent();
    stopAllTimers();
  };

  // --- SCRATCHPAD DRAWING HANDLERS ---
  const clearAllScratchpad = () => {
    setScratchpadText("");
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.strokeStyle = "#818cf8"; // beautiful indigo line
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;
    if ("touches" in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;
    if ("touches" in e) {
      if (e.cancelable) e.preventDefault();
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };


  // Preparation Timer (1 minute given in IELTS before speaking)
  const handleTogglePrepTimer = () => {
    if (isPrepActive) {
      if (prepTimerRef.current) {
        clearInterval(prepTimerRef.current);
        prepTimerRef.current = null;
      }
      setIsPrepActive(false);
    } else {
      setIsPrepActive(true);
      if (prepTimerRef.current) clearInterval(prepTimerRef.current);
      prepTimerRef.current = setInterval(() => {
        setPrepTime(prev => {
          if (prev <= 1) {
            if (prepTimerRef.current) {
              clearInterval(prepTimerRef.current);
              prepTimerRef.current = null;
            }
            setIsPrepActive(false);
            showToast("Preparation time is up! Click record to start speaking.", "info");
            return 60;
          }
          return prev - 1;
        });
      }, 1000);
    }
  };

  // --- RECORDING ENGINE ---

  const startRecording = async () => {
    audioChunksRef.current = [];
    setAudioUrl(null);
    setAudioBase64(null);
    setActiveEvaluation(null);
    stopAllTimers();

    try {
      // Prompt user for microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const mediaRecorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        // Stop all tracks to release mic hardware lock
        stream.getTracks().forEach(track => track.stop());

        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);

        // Convert blob to base64 for server upload
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64Data = reader.result as string;
          // Extract core base64 string
          const cleanBase64 = base64Data.split(",")[1];
          setAudioBase64(cleanBase64);
        };
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordTime(0);
      setRecordingStatus("Recording your answer...");

      // Start active counting timer
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setRecordTime(prev => prev + 1);
      }, 1000);

    } catch (err: any) {
      console.error(err);
      showToast("Microphone Access Blocked! Please ensure that you have granted microphone permissions in your browser.", "error");
      setRecordingStatus("Ready (Mic Permission Denied)");
    }
  };

  const stopRecording = () => {
    setIsRecording(false);
    setRecordingStatus("Recording captured!");
    stopAllTimers();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      try {
        mediaRecorderRef.current.stop();
      } catch (err) {
        console.error("Error stopping MediaRecorder:", err);
      }
    }
  };

  const handleClearCurrent = () => {
    if (audioPlaybackRef.current) {
      try {
        audioPlaybackRef.current.pause();
      } catch (err) {
        console.error("Error pausing audio playback on clear:", err);
      }
      audioPlaybackRef.current = null;
    }
    setIsPlaying(false);
    setAudioUrl(null);
    setAudioBase64(null);
    setActiveEvaluation(null);
    setRecordTime(0);
    setRecordingStatus("Ready to practice");
  };

  // Play / Pause captured speaking response
  const handleTogglePlayback = () => {
    if (!audioUrl) return;
    if (!audioPlaybackRef.current) {
      audioPlaybackRef.current = new Audio(audioUrl);
      audioPlaybackRef.current.onended = () => setIsPlaying(false);
    }

    if (isPlaying) {
      audioPlaybackRef.current.pause();
      setIsPlaying(false);
    } else {
      audioPlaybackRef.current.play();
      setIsPlaying(true);
    }
  };

  const formatTimerValue = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // --- AI FEEDBACK & BAND SCORES ---

  const handleEvaluateSpeaking = async () => {
    if (!audioBase64) {
      showToast("Please record an answer first.", "info");
      return;
    }

    if (recordTime < 3) {
      showToast("Your recording is too short (less than 3 seconds). Please speak clearly for at least 3 to 5 seconds before submitting for AI evaluation.", "info");
      return;
    }

    setIsEvaluating(true);
    setActiveEvaluation(null);

    let promptText = "";
    let practiceTitle = "";

    if (speakingPart === "part1") {
      const activeTopic = allPart1Topics[selectedTopicIndex] || allPart1Topics[0];
      const activeQuestion = activeTopic.questions[selectedQuestionIndex] || activeTopic.questions[0];
      practiceTitle = `Part 1: ${activeTopic.topic} - ${activeQuestion}`;
      promptText = `IELTS Speaking Part 1 Topic: "${activeTopic.topic}"\nQuestion: "${activeQuestion}"\nInstructions: This is Part 1, where candidates are asked short personal questions on familiar topics. Give clear feedback on how they structured their answer, pronunciation, vocabulary range, and grammar.`;
    } else {
      const cue = allCues[selectedCueIndex] || allCues[0];
      practiceTitle = cue.title;
      promptText = `IELTS Cue Card:\n- Title: "${cue.title}"\n- Bullet points: ${cue.bulletPoints.join(", ")}`;
    }

    try {
      const response = await fetch("/api/ielts/evaluate-speaking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audioBase64: audioBase64,
          mimeType: "audio/webm",
          promptText: promptText,
          duration: recordTime
        }),
      });

      if (!response.ok) {
        throw new Error("Gemini Speaking assessment service failed.");
      }

      const data: SpeakingEvaluation = await response.json();
      setActiveEvaluation(data);

      // Save recording to history list
      const newRecording: SavedRecording = {
        id: Date.now().toString(),
        cueCardTitle: practiceTitle,
        audioUrl: audioUrl || "",
        audioBase64: audioBase64,
        recordedAt: new Date().toLocaleDateString() + " " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        duration: recordTime,
        evaluation: data
      };

      const updated = [newRecording, ...savedRecordings];
      saveToLocalStorage(updated);

      // Save speaking attempt to centralized performance history
      saveAttempt("speaking", practiceTitle, data.overallBand, 9.0, data.overallBand, recordTime || 120);
      showToast("Speaking evaluation completed!", "success");

    } catch (err: any) {
      showToast("AI Speaking Evaluation Error: " + err.message, "error");
    } finally {
      setIsEvaluating(false);
    }
  };

  // Replay a saved recording from list
  const handlePlaySavedRecording = (recording: SavedRecording) => {
    // If we have base64, construct a fresh blob url so we don't depend on expired blob urls
    try {
      const byteCharacters = atob(recording.audioBase64);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const audioBlob = new Blob([byteArray], { type: "audio/webm" });
      const freshUrl = URL.createObjectURL(audioBlob);
      
      const audio = new Audio(freshUrl);
      audio.play();
    } catch (e) {
      // Fallback
      if (recording.audioUrl) {
        const audio = new Audio(recording.audioUrl);
        audio.play();
      }
    }
    showToast(`Replaying your response for: "${recording.cueCardTitle}"`, "info");
  };

  const handleShowSavedEvaluation = (recording: SavedRecording) => {
    if (recording.evaluation) {
      setActiveEvaluation(recording.evaluation);
      // Synchronize index to match
      const matchedIdx = allCues.findIndex(cue => cue.title === recording.cueCardTitle);
      if (matchedIdx >= 0) {
        setSelectedCueIndex(matchedIdx);
        setSpeakingPart("part2");
      } else {
        // Try to match Part 1 questions
        for (let tIdx = 0; tIdx < allPart1Topics.length; tIdx++) {
          const t = allPart1Topics[tIdx];
          const qIdx = t.questions.findIndex(q => `Part 1: ${t.topic} - ${q}` === recording.cueCardTitle || `${t.topic} - ${q}` === recording.cueCardTitle);
          if (qIdx >= 0) {
            setSelectedTopicIndex(tIdx);
            setSelectedQuestionIndex(qIdx);
            setSpeakingPart("part1");
            break;
          }
        }
      }
    }
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => {
      setCopiedText("");
    }, 2000);
  };

  const handleDeleteSavedRecording = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Delete this recording?")) {
      const filtered = savedRecordings.filter(item => item.id !== id);
      saveToLocalStorage(filtered);
    }
  };

  const handleAddCustomQuestionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newQuestionType === "part1") {
      if (!newPart1Topic.trim() || !newPart1Question.trim()) {
        showToast("Please fill in both the Topic name and the Question text.", "info");
        return;
      }
      const cleanedTopic = newPart1Topic.trim();
      const cleanedQuestion = newPart1Question.trim();
      const newCustom = {
        topic: cleanedTopic,
        questions: [cleanedQuestion]
      };
      
      const updated = [...customPart1Topics];
      const existingIdx = updated.findIndex(t => t.topic.toLowerCase() === cleanedTopic.toLowerCase());
      if (existingIdx >= 0) {
        if (!updated[existingIdx].questions.includes(cleanedQuestion)) {
          updated[existingIdx].questions.push(cleanedQuestion);
        }
      } else {
        updated.push(newCustom);
      }

      setCustomPart1Topics(updated);
      localStorage.setItem("ielts_custom_speaking_part1", JSON.stringify(updated));

      // Select this new custom question
      setTimeout(() => {
        const list = [...SAMPLE_SPEAKING_PART1.map(t => ({ ...t, questions: [...t.questions] }))];
        updated.forEach(custom => {
          const existingIdx = list.findIndex(t => t.topic.toLowerCase() === custom.topic.toLowerCase());
          if (existingIdx >= 0) {
            custom.questions.forEach(q => {
              if (!list[existingIdx].questions.includes(q)) {
                list[existingIdx].questions.push(q);
              }
            });
          } else {
            list.push({
              topic: custom.topic,
              questions: [...custom.questions]
            });
          }
        });
        const freshTopicIdx = list.findIndex(t => t.topic.toLowerCase() === cleanedTopic.toLowerCase());
        if (freshTopicIdx >= 0) {
          setSelectedTopicIndex(freshTopicIdx);
          const freshTopic = list[freshTopicIdx];
          const freshQIdx = freshTopic.questions.indexOf(cleanedQuestion);
          if (freshQIdx >= 0) {
            setSelectedQuestionIndex(freshQIdx);
          } else {
            setSelectedQuestionIndex(freshTopic.questions.length - 1);
          }
        }
      }, 100);

      // Reset
      setNewPart1Question("");
      setIsCustomModalOpen(false);
    } else {
      if (!newCueTitle.trim()) {
        showToast("Please fill in the Cue Card Topic Title.", "info");
        return;
      }
      // Bullet points splits by line breaks
      const bullets = newCueBullets
        .split("\n")
        .map(b => b.trim())
        .filter(b => b.length > 0);
      
      // Default bullet points if empty
      const finalBullets = bullets.length > 0 ? bullets : [
        "What it is and when it happened",
        "Who was involved / where it occurred",
        "Explain how you felt about it",
        "Why you remember this clearly"
      ];

      const newCue = {
        title: newCueTitle.trim(),
        bulletPoints: finalBullets
      };

      const updated = [...customCues, newCue];
      setCustomCues(updated);
      localStorage.setItem("ielts_custom_speaking_cues", JSON.stringify(updated));

      // Select this new custom cue card
      setTimeout(() => {
        setSelectedCueIndex(SAMPLE_SPEAKING_CUES.length + customCues.length); // The newly appended element index
      }, 100);

      // Reset
      setNewCueTitle("");
      setNewCueBullets("");
      setIsCustomModalOpen(false);
    }
  };

  const downloadAudioFile = () => {
    if (!audioUrl) return;
    const link = document.createElement("a");
    link.href = audioUrl;
    link.download = `IELTS-Speaking-Practice-${Date.now()}.webm`;
    link.click();
  };

  // Combine preset and custom Part 1 topics
  const allPart1Topics = React.useMemo(() => {
    const list = [...SAMPLE_SPEAKING_PART1.map(t => ({ ...t, questions: [...t.questions] }))];
    customPart1Topics.forEach(custom => {
      const existingIdx = list.findIndex(t => t.topic.toLowerCase() === custom.topic.toLowerCase());
      if (existingIdx >= 0) {
        custom.questions.forEach(q => {
          if (!list[existingIdx].questions.includes(q)) {
            list[existingIdx].questions.push(q);
          }
        });
      } else {
        list.push({
          topic: custom.topic,
          questions: [...custom.questions]
        });
      }
    });
    return list;
  }, [customPart1Topics]);

  // Combine preset and custom Cue Cards
  const allCues = React.useMemo(() => {
    return [...SAMPLE_SPEAKING_CUES, ...customCues];
  }, [customCues]);

  const cue = allCues[selectedCueIndex] || allCues[0] || SAMPLE_SPEAKING_CUES[0];
  const activeTopic = allPart1Topics[selectedTopicIndex] || allPart1Topics[0] || SAMPLE_SPEAKING_PART1[0];
  const activeQuestion = activeTopic?.questions[selectedQuestionIndex] || activeTopic?.questions[0] || "Describe your studies.";

  const activeTips = React.useMemo(() => {
    const qText = speakingPart === "part1" ? activeQuestion : cue.title;
    return getDynamicTips(qText, speakingPart === "part2");
  }, [activeQuestion, cue, speakingPart]);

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

  // Helper icons for Part 1 Topics
  const getTopicIcon = (topicName: string) => {
    switch (topicName) {
      case "Music": return <BookOpen className="h-4 w-4 text-emerald-400" />;
      case "Teachers": return <UserCheck className="h-4 w-4 text-sky-400" />;
      case "Hometown": return <MapPin className="h-4 w-4 text-rose-400" />;
      case "Tidiness": return <Sparkle className="h-4 w-4 text-amber-400" />;
      case "Work and Studies": return <ListTodo className="h-4 w-4 text-purple-400" />;
      default: return <HelpCircle className="h-4 w-4 text-indigo-400" />;
    }
  };

  return (
    <div className="space-y-6" id="speaking-container">
      {/* Toast Notification Banner */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center justify-between shadow-lg ${
              toast.type === "error"
                ? "bg-rose-500/10 border-rose-500/20 text-rose-300"
                : toast.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300"
                : "bg-indigo-500/10 border-indigo-500/20 text-indigo-300"
            }`}
          >
            <span>{toast.text}</span>
            <button onClick={() => setToast(null)} className="ml-2 hover:opacity-80 cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Page header banner */}
      <div className="bg-[#0d0d0d] border border-zinc-800 rounded-2xl p-4 md:p-6 shadow-xs flex flex-col xl:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full xl:w-auto text-left">
          <Mic className="h-6 w-6 text-indigo-400 shrink-0" id="speaking-icon" />
          <div>
            <h2 className="text-lg font-bold text-white leading-snug">IELTS Speaking Practice</h2>
            <p className="text-xs text-zinc-400 font-medium">Practice official Part 1 Interview topics and Part 2 Cue Cards with instant AI assessment</p>
          </div>
        </div>

        {/* Dynamic Controls based on current part */}
        <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto justify-end">
          {speakingPart === "part1" ? (
            <>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-zinc-400 whitespace-nowrap font-mono">Topic:</span>
                <select
                  value={selectedTopicIndex}
                  onChange={(e) => handleSelectTopic(Number(e.target.value))}
                  className="px-3 py-2 text-xs font-medium bg-zinc-900 border border-zinc-800 text-zinc-200 rounded-xl focus:outline-none focus:border-indigo-500 transition duration-150 cursor-pointer min-w-[150px]"
                >
                  {allPart1Topics.map((item, idx) => (
                    <option key={idx} value={idx}>
                      {item.topic}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleRandomPart1}
                className="px-4 py-2.5 text-xs font-bold bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 rounded-xl transition duration-150 flex items-center gap-1.5 cursor-pointer"
                id="random-part1-btn"
              >
                <Sparkle className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
                Random Question
              </button>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-zinc-400 whitespace-nowrap">Cue Card:</span>
                <select
                  value={selectedCueIndex}
                  onChange={(e) => handleSelectCue(Number(e.target.value))}
                  className="px-3 py-2 text-xs font-medium bg-zinc-900 border border-zinc-800 text-zinc-200 rounded-xl focus:outline-none focus:border-indigo-500 transition duration-150 cursor-pointer max-w-[240px]"
                >
                  {allCues.map((item, idx) => (
                    <option key={idx} value={idx}>
                      Question {idx + 1} of {allCues.length}: {item.title}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleRandomCue}
                className="px-4 py-2.5 text-xs font-bold bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 rounded-xl transition duration-150 flex items-center gap-1.5 cursor-pointer"
                id="random-cue-btn"
              >
                <Clock className="h-3.5 w-3.5" />
                Random Cue Card
              </button>
            </>
          )}
        </div>
      </div>

      {/* Speaking Modules Tabs (Part 1 vs Part 2) & Add Custom button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 w-full">
        <div className="flex bg-[#0d0d0d] p-1.5 border border-zinc-800 rounded-2xl w-fit" id="speaking-part-tabs">
          <button
            onClick={() => {
              setSpeakingPart("part1");
              handleClearCurrent();
              stopAllTimers();
            }}
            className={`px-5 py-2.5 text-xs font-bold rounded-xl transition-all duration-200 cursor-pointer flex items-center gap-2 ${
              speakingPart === "part1"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/20"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
            }`}
          >
            <HelpCircle className="h-4 w-4" />
            Part 1: Introduction & Interview
          </button>
          <button
            onClick={() => {
              setSpeakingPart("part2");
              handleClearCurrent();
              stopAllTimers();
            }}
            className={`px-5 py-2.5 text-xs font-bold rounded-xl transition-all duration-200 cursor-pointer flex items-center gap-2 ${
              speakingPart === "part2"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-950/20"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
            }`}
          >
            <Mic className="h-4 w-4" />
            Part 2: Cue Card Practice
          </button>
        </div>

        <button
          onClick={() => {
            // Pre-select type based on active tab
            setNewQuestionType(speakingPart);
            setIsCustomModalOpen(true);
          }}
          className="px-4 py-2.5 text-xs font-bold bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 rounded-xl border border-indigo-500/20 transition duration-150 flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
        >
          <Plus className="h-4 w-4" />
          ✍️ Add Custom Question
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 w-full">
        {/* Left column: Cue card prompt / Part 1 prompt + recorder controls */}
        <div className="w-full lg:w-[55%] shrink-0 min-w-0 space-y-6">
          {speakingPart === "part1" ? (
            <div className="space-y-6">
              {/* Part 1 Topic Selector Quick Pills */}
              <div className="bg-[#0d0d0d] border border-zinc-800 rounded-2xl p-4 text-left">
                <h4 className="text-xs font-bold text-zinc-400 mb-3 uppercase tracking-wider">Select Interview Topic</h4>
                <div className="flex flex-wrap gap-2">
                  {allPart1Topics.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelectTopic(idx)}
                      className={`px-3 py-2 text-xs font-semibold rounded-xl flex items-center gap-2 transition border cursor-pointer ${
                        selectedTopicIndex === idx
                          ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/40 font-bold"
                          : "bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-zinc-200 hover:bg-zinc-850"
                      }`}
                    >
                      {getTopicIcon(item.topic)}
                      {item.topic}
                    </button>
                  ))}
                </div>
              </div>

              {/* Part 1 Questions grid */}
              <div className="bg-[#0d0d0d] border border-zinc-800 rounded-2xl p-4 text-left">
                <h4 className="text-xs font-bold text-zinc-400 mb-3 uppercase tracking-wider font-mono">Interview Questions: {activeTopic.topic}</h4>
                <div className="grid grid-cols-1 gap-2">
                  {activeTopic.questions.map((q, qIdx) => (
                    <button
                      key={qIdx}
                      onClick={() => handleSelectQuestion(qIdx)}
                      className={`p-3 text-xs md:text-sm text-left rounded-xl flex items-start gap-2.5 transition border cursor-pointer ${
                        selectedQuestionIndex === qIdx
                          ? "bg-indigo-600/15 text-white border-indigo-500/60 font-semibold"
                          : "bg-zinc-900/50 text-zinc-400 border-zinc-800/80 hover:text-zinc-200 hover:bg-zinc-850/50"
                      }`}
                    >
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] shrink-0 font-bold font-mono ${
                        selectedQuestionIndex === qIdx
                          ? "bg-indigo-500 text-white"
                          : "bg-zinc-800 text-zinc-500"
                      }`}>
                        {qIdx + 1}
                      </span>
                      <span className="leading-snug">{q}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Part 1 Question Card */}
              <div className="bg-[#0d0d0d] border border-zinc-800 rounded-3xl p-6 md:p-8 shadow-xs text-left space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full uppercase tracking-wider">IELTS Speaking Part 1</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setActiveTipTab("fluency");
                        setIsProTipsOpen(true);
                      }}
                      className="px-3 py-1.5 text-xs font-bold bg-amber-500/10 hover:bg-amber-500/25 text-amber-400 rounded-xl border border-amber-500/20 transition duration-150 flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
                      💡 Coach Pro-Tips
                    </button>
                    <span className="text-xs font-mono font-medium text-zinc-400">
                      Topic: {activeTopic.topic}
                    </span>
                  </div>
                </div>

                <div className="space-y-4 pt-2">
                  <p className="text-xs text-zinc-400 italic font-medium">Examiner's Question:</p>
                  <h3 className="text-xl md:text-2xl font-extrabold text-white tracking-tight leading-tight">
                    "{activeQuestion}"
                  </h3>
                  <div className="pt-2 bg-zinc-950/50 p-4 border border-zinc-800/60 rounded-2xl">
                    <p className="text-xs text-zinc-400 leading-relaxed flex gap-2 items-start">
                      <Sparkle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                      <span>
                        <strong>Expert Coach Tip:</strong> Answer this in 2 to 4 complete sentences. State your direct answer, provide a reason or specific personal detail, and wrap up with a concluding thought. No preparation time is given in Part 1!
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Part 2 Cue Card Topic Selector Grid */}
              <div className="bg-[#0d0d0d] border border-zinc-800 rounded-2xl p-4 md:p-5 text-left">
                <h4 className="text-xs font-bold text-zinc-400 mb-3 uppercase tracking-wider">Select Speaking Cue Card Topic</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[220px] overflow-y-auto pr-1 scrollbar-thin">
                  {allCues.map((item, idx) => {
                    const isSelected = selectedCueIndex === idx;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectCue(idx)}
                        className={`px-3 py-2.5 text-xs font-semibold rounded-xl text-left truncate flex items-center gap-2.5 transition border cursor-pointer ${
                          isSelected
                            ? "bg-indigo-600/15 text-white border-indigo-500/60 font-bold"
                            : "bg-zinc-900/50 text-zinc-400 border-zinc-800/80 hover:text-zinc-200 hover:bg-zinc-850"
                        }`}
                        title={item.title}
                      >
                        <span className={`w-5 h-5 rounded-md flex items-center justify-center text-[9px] font-mono font-bold shrink-0 ${
                          isSelected ? "bg-indigo-500 text-white" : "bg-zinc-800 text-zinc-500"
                        }`}>
                          {idx + 1}
                        </span>
                        <span className="truncate">{item.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Cue Card visual design */}
              <div className="bg-[#0d0d0d] border border-zinc-800 rounded-3xl p-6 md:p-8 shadow-xs text-left space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full uppercase tracking-wider">Candidate Task Card</span>
                    <button
                      onClick={() => {
                        setActiveTipTab("fluency");
                        setIsProTipsOpen(true);
                      }}
                      className="px-3 py-1.5 text-xs font-bold bg-amber-500/10 hover:bg-amber-500/25 text-amber-400 rounded-xl border border-amber-500/20 transition duration-150 flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
                      💡 Coach Pro-Tips
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleTogglePrepTimer}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition duration-200 cursor-pointer flex items-center gap-1 border ${
                        isPrepActive 
                          ? "bg-rose-500/10 text-rose-400 border-rose-500/30 animate-pulse" 
                          : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700 border-zinc-700"
                      }`}
                    >
                      <Clock className="h-3.5 w-3.5" />
                      {isPrepActive ? "Stop Prep" : "Start Prep Timer"}
                    </button>
                    <span className="text-xs font-mono font-bold text-zinc-300 bg-zinc-950 border border-zinc-900 px-2 py-1.5 rounded-md">
                      Prep: {formatTimerValue(prepTime)}
                    </span>
                  </div>
                </div>

                <div className="space-y-4 pt-2">
                  <h3 className="text-xl font-extrabold text-white tracking-tight leading-tight">
                    {cue.title}
                  </h3>
                  <p className="text-xs text-zinc-400 italic">You should say:</p>
                  <ul className="space-y-2 pl-4">
                    {cue.bulletPoints.map((bp, i) => (
                      <li key={i} className="text-sm md:text-base text-zinc-300 leading-normal flex items-start gap-2">
                        <ChevronRight className="h-4 w-4 text-indigo-400 mt-1 shrink-0" />
                        <span>{bp}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="pt-2">
                    <p className="text-[11px] text-zinc-500 font-normal leading-normal">
                      Note: You have 1 minute to prepare your notes, then you must speak continuously for 1 to 2 minutes.
                    </p>
                  </div>
                </div>
              </div>

              {/* Handwriting & Typed Scratchpad for Cue Card preparation */}
              <div className="bg-[#0d0d0d] border border-zinc-800 rounded-3xl p-5 text-left space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-850 pb-3">
                  <div>
                    <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                      <PenTool className="h-4 w-4 text-indigo-400" /> IELTS Preparation Notepad
                    </h4>
                    <p className="text-[10px] text-zinc-500 mt-0.5">Jot down keywords or scribble notes with your mouse / touchscreen</p>
                  </div>
                  
                  <div className="flex bg-zinc-950 border border-zinc-900 rounded-lg p-0.5 text-[10px] font-bold self-start sm:self-auto">
                    <button
                      onClick={() => setScratchpadMode("type")}
                      className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                        scratchpadMode === "type" ? "bg-zinc-800 text-white" : "text-zinc-500 hover:text-zinc-300"
                      }`}
                    >
                      Keyboard
                    </button>
                    <button
                      onClick={() => setScratchpadMode("draw")}
                      className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                        scratchpadMode === "draw" ? "bg-zinc-800 text-white" : "text-zinc-500 hover:text-zinc-300"
                      }`}
                    >
                      Handwriting
                    </button>
                  </div>
                </div>

                <style dangerouslySetInnerHTML={{__html: `
                  @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&display=swap');
                  .handwriting-font {
                    font-family: 'Caveat', cursive, sans-serif;
                    font-size: 1.25rem;
                    line-height: 1.5;
                  }
                  .lined-paper {
                    background-image: linear-gradient(#1c1917 1px, transparent 1px);
                    background-size: 100% 24px;
                  }
                `}} />

                {scratchpadMode === "type" ? (
                  <textarea
                    value={scratchpadText}
                    onChange={(e) => setScratchpadText(e.target.value)}
                    placeholder="Scribble notes here (e.g., Intro, Key ideas, Vocab words)..."
                    className="w-full h-[180px] p-4 bg-zinc-950 border border-zinc-800 rounded-2xl text-yellow-100/90 focus:outline-none focus:border-indigo-500/50 transition duration-150 handwriting-font lined-paper resize-none"
                  />
                ) : (
                  <div className="space-y-2">
                    <div className="relative w-full h-[180px] bg-zinc-950 border border-zinc-850 rounded-2xl overflow-hidden">
                      <canvas
                        ref={canvasRef}
                        width={600}
                        height={180}
                        onMouseDown={startDrawing}
                        onMouseMove={draw}
                        onMouseUp={stopDrawing}
                        onMouseLeave={stopDrawing}
                        onTouchStart={startDrawing}
                        onTouchMove={draw}
                        onTouchEnd={stopDrawing}
                        className="absolute inset-0 w-full h-full cursor-crosshair touch-none"
                      />
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-zinc-500">
                      <span>Use cursor/stylus to scribble. Notes clear automatically on topic change.</span>
                      <button
                        onClick={clearCanvas}
                        className="px-2.5 py-1 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 rounded-md text-zinc-300 font-semibold cursor-pointer transition"
                      >
                        Clear Handwriting
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Recorder Panel */}
          <div className="bg-[#0d0d0d] border border-zinc-800 rounded-3xl p-6 md:p-8 shadow-xs text-center space-y-5">
            <h3 className="text-sm font-bold text-zinc-400 tracking-wider uppercase">Audio Recorder</h3>
            
            <div className="py-4 space-y-2">
              <p className="text-xs font-bold text-indigo-400 uppercase tracking-widest animate-pulse">
                {recordingStatus}
              </p>
              <div className="text-4xl font-mono font-extrabold text-white tracking-tight">
                {formatTimerValue(recordTime)}
              </div>
            </div>

            {/* Recorder Wave Animation if recording */}
            <AnimatePresence>
              {isRecording && (
                <motion.div
                  initial={{ opacity: 0, scaleY: 0.5 }}
                  animate={{ opacity: 1, scaleY: 1 }}
                  exit={{ opacity: 0, scaleY: 0.5 }}
                  className="flex justify-center items-center gap-1.5 h-10 w-full"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((bar) => {
                    const duration = 0.5 + Math.random() * 0.5;
                    return (
                      <motion.div
                        key={bar}
                        animate={{ height: ["10%", "90%", "10%"] }}
                        transition={{ duration, repeat: Infinity, ease: "easeInOut" }}
                        className="w-1 bg-gradient-to-t from-indigo-500 to-indigo-600 rounded-full"
                      />
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Core Recording Actions */}
            <div className="flex justify-center items-center gap-4">
              {!isRecording ? (
                <button
                  onClick={startRecording}
                  className="w-16 h-16 rounded-full bg-rose-600 hover:bg-rose-750 hover:scale-105 active:scale-95 text-white flex items-center justify-center border-2 border-rose-500/55 shadow-lg shadow-rose-950/25 transition duration-150 cursor-pointer"
                  id="record-mic-start"
                  title="Start Recording"
                >
                  <Mic className="h-6 w-6 stroke-2" />
                </button>
              ) : (
                <button
                  onClick={stopRecording}
                  className="w-16 h-16 rounded-full bg-zinc-800 hover:bg-zinc-700 hover:scale-105 active:scale-95 text-white flex items-center justify-center border-2 border-zinc-700 shadow-lg transition duration-150 cursor-pointer"
                  id="record-mic-stop"
                  title="Stop Recording"
                >
                  <Square className="h-6 w-6 fill-white stroke-none" />
                </button>
              )}
            </div>

            {/* Display Captured Audio Controls */}
            {audioUrl && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="pt-5 border-t border-zinc-800/80 space-y-4 text-left"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Your Practice Attempt</span>
                  <div className="flex gap-1.5">
                    <button
                      onClick={downloadAudioFile}
                      className="p-2 bg-zinc-800 hover:bg-zinc-750 text-zinc-300 rounded-lg transition"
                      title="Download Audio"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                    <button
                      onClick={handleClearCurrent}
                      className="p-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg transition"
                      title="Clear Recording"
                    >
                      <Trash className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleTogglePlayback}
                      className="w-10 h-10 rounded-full bg-zinc-800 text-white flex items-center justify-center hover:bg-zinc-700 transition cursor-pointer shrink-0"
                    >
                      {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
                    </button>
                    <div>
                      <p className="text-xs font-bold text-zinc-200 leading-none">Voice-Recording.webm</p>
                      <p className="text-[10px] text-zinc-500 font-mono mt-1">Duration: {formatTimerValue(recordTime)}</p>
                    </div>
                  </div>

                  <div className="flex gap-2 items-center justify-end">
                    <button
                      onClick={handleClearCurrent}
                      className="px-3 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 font-bold text-xs rounded-xl transition cursor-pointer flex items-center gap-1 shrink-0"
                      title="Clear and Record Again"
                    >
                      <Trash className="h-3.5 w-3.5 text-rose-400" />
                      Re-record
                    </button>
                    <button
                      onClick={handleEvaluateSpeaking}
                      disabled={isEvaluating}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900 disabled:text-zinc-500 font-bold text-xs text-white rounded-xl shadow-lg shadow-indigo-950/20 flex items-center gap-1.5 transition cursor-pointer shrink-0"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Get AI Feedback
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Right column: AI Speaking Evaluation panel or history */}
        <div className="w-full lg:flex-1 min-w-0 space-y-6">
          {/* Active Evaluation loader */}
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
                  <h3 className="text-base font-bold text-white">IELTS Speaking Examiner is Listening...</h3>
                  <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                    Evaluating Fluency and Coherence, Vocabulary levels, Grammar depth, and Pronunciation quality.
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
                {/* Header */}
                <div className="bg-gradient-to-r from-zinc-950 to-indigo-950/40 p-6 border-b border-zinc-800 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">AI Speech Review</span>
                    <h3 className="text-base font-bold text-white mt-1">Official Speaking Assessment</h3>
                  </div>
                  <div className="text-center bg-indigo-600/10 px-4 py-2.5 rounded-2xl border border-indigo-500/20">
                    <span className="text-2xl font-extrabold text-indigo-400">{activeEvaluation.overallBand.toFixed(1)}</span>
                    <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider mt-0.5">Band Score</p>
                  </div>
                </div>

                <div className="p-6 space-y-5">
                  {/* Transcription */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-zinc-400 tracking-wider uppercase flex items-center gap-1.5">
                      <FileAudio className="h-4 w-4 text-zinc-500" /> Speech Transcription
                    </h4>
                    <p className="text-xs text-zinc-300 italic leading-relaxed bg-zinc-950 p-3 rounded-xl border border-zinc-900 max-h-[140px] overflow-y-auto font-sans">
                      "{activeEvaluation.transcription}"
                    </p>
                  </div>

                  {/* Criteria Scores */}
                  <div className="space-y-3 pt-2 border-t border-zinc-800/80">
                    <h4 className="text-xs font-bold text-zinc-400 tracking-wider uppercase">Speaking Criteria Breakdown</h4>
                    <div className="space-y-3 text-xs">
                      {[
                        { 
                          label: "Answer to the Question", 
                          score: activeEvaluation.criteriaScores.answerRelevance ?? activeEvaluation.overallBand,
                          feedback: activeEvaluation.answerRelevanceFeedback || "Your response was assessed for direct relevance and detailed coverage of the cue card questions.",
                          color: "bg-gradient-to-r from-emerald-500 to-emerald-600",
                          badge: "Key Focus"
                        },
                        { 
                          label: "Grammatical Range & Accuracy", 
                          score: activeEvaluation.criteriaScores.grammaticalRange,
                          feedback: activeEvaluation.grammaticalFeedback,
                          color: "bg-gradient-to-r from-purple-500 to-purple-600",
                          badge: "Key Focus"
                        },
                        { 
                          label: "Pronunciation", 
                          score: activeEvaluation.criteriaScores.pronunciation,
                          feedback: activeEvaluation.pronunciationFeedback,
                          color: "bg-gradient-to-r from-pink-500 to-pink-600",
                          badge: "Key Focus"
                        },
                        { 
                          label: "Fluency & Coherence", 
                          score: activeEvaluation.criteriaScores.fluencyCoherence,
                          feedback: activeEvaluation.fluencyFeedback,
                          color: "bg-gradient-to-r from-indigo-500 to-indigo-600"
                        },
                        { 
                          label: "Lexical Resource (Vocabulary)", 
                          score: activeEvaluation.criteriaScores.lexicalResource,
                          feedback: activeEvaluation.lexicalFeedback,
                          color: "bg-gradient-to-r from-violet-500 to-violet-600"
                        }
                      ].map(item => (
                        <div key={item.label} className="bg-zinc-950 border border-zinc-900 rounded-xl p-3 space-y-2 text-left">
                          <div className="flex justify-between items-center text-[11px] font-bold">
                            <div className="flex items-center gap-1.5">
                              <span className="text-zinc-200">{item.label}</span>
                              {item.badge && (
                                <span className="text-[9px] bg-indigo-500/20 text-indigo-400 px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider border border-indigo-500/10">
                                  {item.badge}
                                </span>
                              )}
                            </div>
                            <span className="text-indigo-400 font-mono">{(item.score ?? 6.0).toFixed(1)} / 9.0</span>
                          </div>
                          <div className="h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                            <div className={`h-full ${item.color} rounded-full`} style={{ width: `${((item.score ?? 6.0) / 9) * 100}%` }}></div>
                          </div>
                          {item.feedback && (
                            <p className="text-[11px] text-zinc-400 leading-relaxed pt-1.5 border-t border-zinc-900/40 font-normal">
                              {item.feedback}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* General feedback */}
                  <div className="space-y-2 pt-3 border-t border-zinc-800/80">
                    <h4 className="text-xs font-bold text-zinc-400 tracking-wider uppercase">Examiner Remarks</h4>
                    <p className="text-xs leading-relaxed text-zinc-300">{activeEvaluation.generalFeedback}</p>
                  </div>

                  {/* Strengths & Improvements */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-zinc-800/80">
                    <div className="space-y-2">
                      <h4 className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                        <CheckCircle className="h-3.5 w-3.5 shrink-0" /> Key Strengths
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
                      <h4 className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1">
                        <HelpCircle className="h-3.5 w-3.5 shrink-0" /> Tip for Band Up
                      </h4>
                      <ul className="text-xs space-y-1.5 text-zinc-300">
                        {activeEvaluation.improvements.map((im, idx) => (
                          <li key={idx} className="flex gap-1 items-start leading-relaxed">
                            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-indigo-400 mt-0.5" />
                            <span>{im}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Practice Loop Reset Button */}
                  <div className="pt-4 border-t border-zinc-800/80">
                    <button
                      onClick={handleClearCurrent}
                      className="w-full py-3 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700 text-zinc-200 font-bold text-xs rounded-xl shadow-md transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Mic className="h-4 w-4 text-indigo-400" />
                      Clear & Practice Again (Re-record)
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* History Panel */}
          <div className="bg-[#0d0d0d] border border-zinc-800 rounded-3xl p-6 shadow-xs text-left space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-white tracking-wide uppercase">Practice History</h3>
              <span className="text-xs bg-zinc-800 text-zinc-300 font-bold px-2.5 py-0.5 rounded-full">
                {savedRecordings.length} Recorded
              </span>
            </div>

            {savedRecordings.length === 0 ? (
              <div className="py-10 text-center space-y-2 text-zinc-500 border-2 border-dashed border-zinc-850 rounded-2xl">
                <Mic className="h-8 w-8 mx-auto stroke-1 text-zinc-600" />
                <p className="text-xs font-medium">No saved recordings yet</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1 scrollbar-thin">
                {savedRecordings.map(recording => (
                  <div
                    key={recording.id}
                    onClick={() => {
                      handleShowSavedEvaluation(recording);
                    }}
                    className="p-3.5 rounded-2xl border border-zinc-800 hover:border-indigo-500/20 hover:bg-indigo-500/5 transition duration-150 text-left cursor-pointer flex justify-between items-start gap-2.5"
                  >
                    <div className="space-y-1 flex-1 min-w-0">
                      <p className="text-xs font-bold text-zinc-200 truncate leading-normal">
                        {recording.cueCardTitle}
                      </p>
                      <div className="flex gap-2 items-center text-[10px] text-zinc-500">
                        <span>{recording.recordedAt}</span>
                        <span>•</span>
                        <span>{recording.duration}s</span>
                        {recording.evaluation && (
                          <>
                            <span>•</span>
                            <span className="font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-1 rounded-sm">
                              Band {recording.evaluation.overallBand.toFixed(1)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-1 shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePlaySavedRecording(recording);
                        }}
                        className="p-1 text-zinc-400 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition border border-zinc-850 hover:border-indigo-500/30"
                        title="Replay speech audio"
                      >
                        <Play className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={(e) => handleDeleteSavedRecording(recording.id, e)}
                        className="p-1 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition border border-zinc-850 hover:border-rose-500/30"
                        title="Delete record"
                      >
                        <Trash className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Custom Question Creator Modal */}
      <AnimatePresence>
        {isCustomModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCustomModalOpen(false)}
              className="absolute inset-0 bg-black"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-lg bg-[#0d0d0d] border border-zinc-800 rounded-3xl overflow-hidden shadow-2xl z-10 flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-zinc-850 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <PenTool className="h-5 w-5 text-indigo-400" />
                  <h3 className="text-base font-bold text-white">Create Custom Speaking Prompt</h3>
                </div>
                <button
                  onClick={() => setIsCustomModalOpen(false)}
                  className="p-1.5 hover:bg-zinc-900 rounded-lg text-zinc-400 hover:text-zinc-200 transition cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleAddCustomQuestionSubmit} className="p-6 space-y-4 overflow-y-auto flex-1 scrollbar-thin">
                {/* Selector */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">Speaking Section</label>
                  <div className="grid grid-cols-2 gap-2 p-1 bg-zinc-950 border border-zinc-900 rounded-xl text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setNewQuestionType("part1")}
                      className={`py-2 rounded-lg transition cursor-pointer ${
                        newQuestionType === "part1" ? "bg-indigo-600 text-white shadow-xs" : "text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      Part 1: Interview
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewQuestionType("part2")}
                      className={`py-2 rounded-lg transition cursor-pointer ${
                        newQuestionType === "part2" ? "bg-indigo-600 text-white shadow-xs" : "text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      Part 2: Cue Card
                    </button>
                  </div>
                </div>

                {newQuestionType === "part1" ? (
                  <div className="space-y-4">
                    {/* Topic */}
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">Topic / Category</label>
                      <input
                        type="text"
                        value={newPart1Topic}
                        onChange={(e) => setNewPart1Topic(e.target.value)}
                        placeholder="e.g. Artificial Intelligence, Sports, Music..."
                        className="w-full px-3.5 py-2.5 text-xs bg-zinc-950 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 transition"
                        maxLength={50}
                        required
                      />
                    </div>

                    {/* Question text */}
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">Your Question</label>
                      <textarea
                        value={newPart1Question}
                        onChange={(e) => setNewPart1Question(e.target.value)}
                        placeholder="e.g. Do you think robots will replace teachers in the future?"
                        className="w-full h-24 p-3.5 text-xs bg-zinc-950 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 transition resize-none"
                        maxLength={200}
                        required
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Cue Card Title */}
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">Cue Card Topic Title</label>
                      <input
                        type="text"
                        value={newCueTitle}
                        onChange={(e) => setNewCueTitle(e.target.value)}
                        placeholder="e.g. Describe an activity you enjoy doing outdoors..."
                        className="w-full px-3.5 py-2.5 text-xs bg-zinc-950 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 transition"
                        maxLength={80}
                        required
                      />
                    </div>

                    {/* Bullet Points */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <label className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">Bullet Point Prompts (You should say)</label>
                        <span className="text-[9px] text-zinc-500 font-mono">One per line</span>
                      </div>
                      <textarea
                        value={newCueBullets}
                        onChange={(e) => setNewCueBullets(e.target.value)}
                        placeholder="e.g.&#10;What the activity is&#10;Where you do it&#10;Who you do it with&#10;Explain why you enjoy it so much"
                        className="w-full h-32 p-3.5 text-xs bg-zinc-950 border border-zinc-800 rounded-xl text-white focus:outline-none focus:border-indigo-500 transition resize-none"
                      />
                      <p className="text-[9px] text-zinc-500 leading-normal">
                        *If left empty, four official standard IELTS cue-card bullet points will be auto-generated for you!
                      </p>
                    </div>
                  </div>
                )}

                {/* Footer Buttons */}
                <div className="pt-4 border-t border-zinc-850 flex items-center justify-end gap-3.5">
                  <button
                    type="button"
                    onClick={() => setIsCustomModalOpen(false)}
                    className="px-4 py-2 text-xs font-bold bg-zinc-900 border border-zinc-800 text-zinc-300 hover:bg-zinc-800 rounded-xl cursor-pointer transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl cursor-pointer transition shadow-sm animate-pulse-subtle"
                  >
                    Save & Start Practice
                  </button>
                </div>
              </form>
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
                      <p className="text-[10px] text-zinc-400 font-medium font-mono">IELTS Speaking Criteria</p>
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

                {proTipsTab === "speaking" ? (
                  <>
                    {/* Detected Topic Banner */}
                    <div className="px-5 py-3 bg-zinc-950 border-b border-zinc-900 text-left">
                      <span className="text-[9px] font-bold text-amber-400/80 uppercase tracking-widest block font-mono">Active Topic Guidance</span>
                      <h4 className="text-xs font-extrabold text-zinc-200 mt-0.5 truncate">{activeTips.topicName}</h4>
                    </div>

                    {/* Criteria Tabs */}
                    <div className="grid grid-cols-4 border-b border-zinc-900 bg-zinc-950/40 text-[10px] font-bold p-1">
                      {[
                        { id: "fluency", label: "Fluency", icon: <Award className="h-3.5 w-3.5 text-indigo-400" /> },
                        { id: "vocabulary", label: "Lexical", icon: <BookMarked className="h-3.5 w-3.5 text-emerald-400" /> },
                        { id: "grammar", label: "Grammar", icon: <PenTool className="h-3.5 w-3.5 text-purple-400" /> },
                        { id: "pronunciation", label: "Speech", icon: <Mic className="h-3.5 w-3.5 text-pink-400" /> }
                      ].map((tab) => {
                        const isActive = activeTipTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            onClick={() => setActiveTipTab(tab.id as any)}
                            className={`flex flex-col items-center gap-1 py-2 rounded-xl transition cursor-pointer ${
                              isActive 
                                ? "bg-zinc-900 text-white border border-zinc-800 shadow-sm" 
                                : "text-zinc-500 hover:text-zinc-300"
                            }`}
                          >
                            {tab.icon}
                            <span>{tab.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Content Panel */}
                    <div className="flex-1 overflow-y-auto p-5 space-y-5 scrollbar-thin text-left">
                      {activeTipTab === "fluency" && (
                        <div className="space-y-4 animate-fade-in">
                          {/* Tips list */}
                          <div className="space-y-3">
                            <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider font-mono">Fluency & Coherence Tips</h4>
                            <div className="space-y-2.5">
                              {activeTips.fluencyCoherence.tips.map((tip, i) => (
                                <div key={i} className="flex gap-2.5 text-xs text-zinc-300 leading-relaxed bg-zinc-950 p-3.5 rounded-2xl border border-zinc-900">
                                  <span className="text-amber-400 font-mono font-bold shrink-0">0{i+1}.</span>
                                  <span>{tip}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Transition Connectors with copy capability */}
                          <div className="space-y-3 pt-2">
                            <div className="flex justify-between items-center">
                              <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider font-mono">Useful Connectors</h4>
                              <span className="text-[9px] text-zinc-500 font-mono">Click a connector to copy</span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {activeTips.fluencyCoherence.connectors.map((conn) => {
                                const isCopied = copiedText === conn;
                                return (
                                  <button
                                    key={conn}
                                    onClick={() => handleCopyText(conn)}
                                    className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-all duration-150 flex items-center gap-1.5 cursor-pointer ${
                                      isCopied 
                                        ? "bg-emerald-600/10 text-emerald-400 border-emerald-500/30 font-bold" 
                                        : "bg-zinc-900/40 text-zinc-300 border-zinc-800/80 hover:bg-zinc-800/60 hover:text-white"
                                    }`}
                                  >
                                    {isCopied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-2.5 w-2.5 text-zinc-500" />}
                                    <span>{conn}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}

                      {activeTipTab === "vocabulary" && (
                        <div className="space-y-4 animate-fade-in">
                          <div className="space-y-3">
                            <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider font-mono">Lexical Resource Tips</h4>
                            <div className="space-y-2.5">
                              {activeTips.lexicalResource.tips.map((tip, i) => (
                                <div key={i} className="flex gap-2.5 text-xs text-zinc-300 leading-relaxed bg-zinc-950 p-3.5 rounded-2xl border border-zinc-900">
                                  <span className="text-indigo-400 font-mono font-bold shrink-0">0{i+1}.</span>
                                  <span>{tip}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Vocabulary Terms with definitions and copy capability */}
                          <div className="space-y-3 pt-2">
                            <div className="flex justify-between items-center">
                              <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider font-mono">Advanced Vocabulary Words</h4>
                              <span className="text-[9px] text-zinc-500 font-mono">Tap card to copy word</span>
                            </div>
                            <div className="space-y-2.5">
                              {activeTips.lexicalResource.vocabulary.map((vocab) => {
                                const isCopied = copiedText === vocab.word;
                                return (
                                  <div 
                                    key={vocab.word}
                                    onClick={() => handleCopyText(vocab.word)}
                                    className={`p-3.5 rounded-2xl border text-left cursor-pointer transition duration-150 space-y-1 ${
                                      isCopied
                                        ? "bg-emerald-600/10 border-emerald-500/30"
                                        : "bg-zinc-950 hover:bg-zinc-900 border-zinc-900"
                                    }`}
                                  >
                                    <div className="flex items-center justify-between text-xs font-bold">
                                      <span className="text-amber-300 font-mono">{vocab.word}</span>
                                      <span className="text-[9px] text-zinc-500 flex items-center gap-1 font-semibold font-mono">
                                        {isCopied ? (
                                          <span className="text-emerald-400 flex items-center gap-0.5"><Check className="h-2.5 w-2.5" /> Copied!</span>
                                        ) : (
                                          <><Copy className="h-2.5 w-2.5" /> Copy Word</>
                                        )}
                                      </span>
                                    </div>
                                    <p className="text-[11px] text-zinc-400 leading-relaxed font-sans">{vocab.definition}</p>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}

                      {activeTipTab === "grammar" && (
                        <div className="space-y-4 animate-fade-in">
                          <div className="space-y-3">
                            <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider font-mono">Grammatical Range Tips</h4>
                            <div className="space-y-2.5">
                              {activeTips.grammaticalRange.tips.map((tip, i) => (
                                <div key={i} className="flex gap-2.5 text-xs text-zinc-300 leading-relaxed bg-zinc-950 p-3.5 rounded-2xl border border-zinc-900">
                                  <span className="text-purple-400 font-mono font-bold shrink-0">0{i+1}.</span>
                                  <span>{tip}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Target structures with formulas */}
                          <div className="space-y-3 pt-2">
                            <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider font-mono">Target Structures & Formulas</h4>
                            <div className="space-y-2.5">
                              {activeTips.grammaticalRange.structures.map((struct, i) => (
                                <div key={i} className="p-3.5 bg-zinc-950 border border-zinc-900 rounded-2xl space-y-1.5">
                                  <span className="text-[9px] text-zinc-500 font-extrabold uppercase tracking-wider font-mono">Structure Formula #{i+1}</span>
                                  <p className="text-xs font-mono text-indigo-300 leading-relaxed">{struct}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {activeTipTab === "pronunciation" && (
                        <div className="space-y-4 animate-fade-in">
                          <div className="space-y-3">
                            <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider font-mono">Pronunciation & Stress Tips</h4>
                            <div className="space-y-2.5">
                              {activeTips.pronunciation.tips.map((tip, i) => (
                                <div key={i} className="flex gap-2.5 text-xs text-zinc-300 leading-relaxed bg-zinc-950 p-3.5 rounded-2xl border border-zinc-900">
                                  <span className="text-pink-400 font-mono font-bold shrink-0">0{i+1}.</span>
                                  <span>{tip}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Stress pronunciation vocabulary guide */}
                          <div className="space-y-3 pt-2">
                            <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider font-mono">Syllable Stress Guide</h4>
                            <div className="space-y-2">
                              {activeTips.pronunciation.words.map((wordGuide, i) => (
                                <div key={i} className="p-3.5 bg-zinc-950 border border-zinc-900 rounded-2xl flex items-center justify-between text-xs">
                                  <span className="text-zinc-300 font-bold font-sans">{wordGuide.split(" ")[0]}</span>
                                  <span className="font-mono text-pink-400 font-bold text-[11px]">{wordGuide.substring(wordGuide.indexOf("("))}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  (() => {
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
                  })()
                )}

                {/* Footer explaining weights */}
                <div className="p-4 border-t border-zinc-900 bg-zinc-950 text-[10px] text-zinc-500 leading-relaxed text-center space-y-1">
                  <p>⚖️ Each of these four areas contributes exactly 25% of your total speaking band score.</p>
                  <p className="font-semibold text-indigo-400">Aim for accuracy, range, and a natural, conversational tempo.</p>
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
