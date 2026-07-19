import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Mic, Square, Play, Pause, Trash, Download, Sparkles, AlertCircle, CheckCircle, ChevronRight, Clock, HelpCircle, FileAudio, BookOpen, UserCheck, MapPin, Sparkle, ListTodo } from "lucide-react";
import { SAMPLE_SPEAKING_CUES, SAMPLE_SPEAKING_PART1 } from "../data";
import { SavedRecording, SpeakingEvaluation } from "../types";
import { saveAttempt } from "../lib/performance";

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

  // Timing states for speaking preparation and response
  const [prepTime, setPrepTime] = useState<number>(60);
  const [isPrepActive, setIsPrepActive] = useState<boolean>(false);
  const prepTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Audio elements for playback
  const audioPlaybackRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Sync saved recordings on mount
  useEffect(() => {
    const raw = localStorage.getItem("ielts_saved_recordings");
    if (raw) {
      try {
        setSavedRecordings(JSON.parse(raw));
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
    const idx = Math.floor(Math.random() * SAMPLE_SPEAKING_CUES.length);
    setSelectedCueIndex(idx);
    handleClearCurrent();
    stopAllTimers();
    setPrepTime(60);
    setIsPrepActive(false);
  };

  const handleSelectCue = (idx: number) => {
    setSelectedCueIndex(idx);
    handleClearCurrent();
    stopAllTimers();
    setPrepTime(60);
    setIsPrepActive(false);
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
    const topicIdx = Math.floor(Math.random() * SAMPLE_SPEAKING_PART1.length);
    const topic = SAMPLE_SPEAKING_PART1[topicIdx];
    const qIdx = Math.floor(Math.random() * topic.questions.length);
    setSelectedTopicIndex(topicIdx);
    setSelectedQuestionIndex(qIdx);
    handleClearCurrent();
    stopAllTimers();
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
            alert("Preparation time is up! Click record to start speaking.");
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
      alert(
        "Microphone Access Blocked! Please ensure that you have granted microphone permissions in your browser. " +
        "Additionally, check if the parent window is blocking frame permissions."
      );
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
      alert("Please record an answer first.");
      return;
    }

    if (recordTime < 3) {
      alert("Your recording is too short (less than 3 seconds). Please speak clearly for at least 3 to 5 seconds before submitting for AI evaluation.");
      return;
    }

    setIsEvaluating(true);
    setActiveEvaluation(null);

    let promptText = "";
    let practiceTitle = "";

    if (speakingPart === "part1") {
      const activeTopic = SAMPLE_SPEAKING_PART1[selectedTopicIndex];
      const activeQuestion = activeTopic.questions[selectedQuestionIndex];
      practiceTitle = `Part 1: ${activeTopic.topic} - ${activeQuestion}`;
      promptText = `IELTS Speaking Part 1 Topic: "${activeTopic.topic}"\nQuestion: "${activeQuestion}"\nInstructions: This is Part 1, where candidates are asked short personal questions on familiar topics. Give clear feedback on how they structured their answer, pronunciation, vocabulary range, and grammar.`;
    } else {
      const cue = SAMPLE_SPEAKING_CUES[selectedCueIndex];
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
          promptText: promptText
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

    } catch (err: any) {
      alert("AI Speaking Evaluation Error: " + err.message);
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
    alert(`Replaying your response for: "${recording.cueCardTitle}"`);
  };

  const handleShowSavedEvaluation = (recording: SavedRecording) => {
    if (recording.evaluation) {
      setActiveEvaluation(recording.evaluation);
      // Synchronize index to match
      const matchedIdx = SAMPLE_SPEAKING_CUES.findIndex(cue => cue.title === recording.cueCardTitle);
      if (matchedIdx >= 0) {
        setSelectedCueIndex(matchedIdx);
        setSpeakingPart("part2");
      } else {
        // Try to match Part 1 questions
        for (let tIdx = 0; tIdx < SAMPLE_SPEAKING_PART1.length; tIdx++) {
          const t = SAMPLE_SPEAKING_PART1[tIdx];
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

  const handleDeleteSavedRecording = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Delete this recording?")) {
      const filtered = savedRecordings.filter(item => item.id !== id);
      saveToLocalStorage(filtered);
    }
  };

  const downloadAudioFile = () => {
    if (!audioUrl) return;
    const link = document.createElement("a");
    link.href = audioUrl;
    link.download = `IELTS-Speaking-Practice-${Date.now()}.webm`;
    link.click();
  };

  const cue = SAMPLE_SPEAKING_CUES[selectedCueIndex];
  const activeTopic = SAMPLE_SPEAKING_PART1[selectedTopicIndex];
  const activeQuestion = activeTopic.questions[selectedQuestionIndex];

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
                  {SAMPLE_SPEAKING_PART1.map((item, idx) => (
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
                <span className="text-xs font-semibold text-zinc-400 whitespace-nowrap">Cue Card (Max {SAMPLE_SPEAKING_CUES.length}):</span>
                <select
                  value={selectedCueIndex}
                  onChange={(e) => handleSelectCue(Number(e.target.value))}
                  className="px-3 py-2 text-xs font-medium bg-zinc-900 border border-zinc-800 text-zinc-200 rounded-xl focus:outline-none focus:border-indigo-500 transition duration-150 cursor-pointer min-w-[240px]"
                >
                  {SAMPLE_SPEAKING_CUES.map((item, idx) => (
                    <option key={idx} value={idx}>
                      Question {idx + 1} of {SAMPLE_SPEAKING_CUES.length}: {item.title}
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

      {/* Speaking Modules Tabs (Part 1 vs Part 2) */}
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

      <div className="flex flex-col lg:flex-row gap-6 w-full">
        {/* Left column: Cue card prompt / Part 1 prompt + recorder controls */}
        <div className="w-full lg:w-[55%] shrink-0 min-w-0 space-y-6">
          {speakingPart === "part1" ? (
            <div className="space-y-6">
              {/* Part 1 Topic Selector Quick Pills */}
              <div className="bg-[#0d0d0d] border border-zinc-800 rounded-2xl p-4 text-left">
                <h4 className="text-xs font-bold text-zinc-400 mb-3 uppercase tracking-wider">Select Interview Topic</h4>
                <div className="flex flex-wrap gap-2">
                  {SAMPLE_SPEAKING_PART1.map((item, idx) => (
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
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full uppercase tracking-wider">IELTS Speaking Part 1</span>
                  <span className="text-xs font-mono font-medium text-zinc-400">
                    Topic: {activeTopic.topic}
                  </span>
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
                  {SAMPLE_SPEAKING_CUES.map((item, idx) => {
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
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full uppercase tracking-wider">Candidate Task Card</span>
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
                        },
                        { 
                          label: "Grammatical Range & Accuracy", 
                          score: activeEvaluation.criteriaScores.grammaticalRange,
                          feedback: activeEvaluation.grammaticalFeedback,
                          color: "bg-gradient-to-r from-purple-500 to-purple-600"
                        },
                        { 
                          label: "Pronunciation", 
                          score: activeEvaluation.criteriaScores.pronunciation,
                          feedback: activeEvaluation.pronunciationFeedback,
                          color: "bg-gradient-to-r from-pink-500 to-pink-600"
                        }
                      ].map(item => (
                        <div key={item.label} className="bg-zinc-950 border border-zinc-900 rounded-xl p-3 space-y-2 text-left">
                          <div className="flex justify-between items-center text-[11px] font-bold">
                            <span className="text-zinc-200">{item.label}</span>
                            <span className="text-indigo-400 font-mono">{item.score.toFixed(1)} / 9.0</span>
                          </div>
                          <div className="h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                            <div className={`h-full ${item.color} rounded-full`} style={{ width: `${(item.score / 9) * 100}%` }}></div>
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
    </div>
  );
}
