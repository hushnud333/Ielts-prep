import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BookOpen, 
  Headphones, 
  Sparkles, 
  Plus, 
  Search, 
  Brain, 
  Trash2, 
  Check, 
  X, 
  Volume2, 
  RefreshCw, 
  SlidersHorizontal, 
  Bookmark, 
  HelpCircle, 
  Lightbulb, 
  Trophy, 
  TrendingUp, 
  Calendar, 
  Flame,
  ArrowRight,
  Sparkle
} from "lucide-react";

export interface VocabularyWord {
  id: string;
  word: string;
  partOfSpeech: string;
  phonetic: string;
  definition: string;
  exampleSentence: string;
  synonyms: string[];
  sourceModule: 'reading' | 'listening' | 'custom';
  savedAt: string;
  box: number; // Leitner system: 1 to 5
  nextPracticeAt: string; // ISO string
}

export interface QuizQuestion {
  word: string;
  questionText: string;
  type: 'definition' | 'word' | 'sentence';
  options: string[];
  correctAnswer: string;
  explanation: string;
}

const PRESEEDED_WORDS: Omit<VocabularyWord, 'id' | 'savedAt' | 'nextPracticeAt'>[] = [
  {
    word: "Mitigate",
    partOfSpeech: "Verb",
    phonetic: "/ˈmɪt.ɪ.ɡeɪt/",
    definition: "To make something bad or severe less intense, harmful, or painful.",
    exampleSentence: "Governments should implement sustainable urban planning to mitigate the negative effects of rapid climate change.",
    synonyms: ["Alleviate", "Assuage", "Moderate", "Lessen"],
    sourceModule: "reading",
    box: 1
  },
  {
    word: "Ubiquitous",
    partOfSpeech: "Adjective",
    phonetic: "/juːˈbɪk.wɪ.təs/",
    definition: "Present, appearing, or found everywhere.",
    exampleSentence: "In today's globalized world, smart mobile devices have become completely ubiquitous in modern schools.",
    synonyms: ["Pervasive", "Omnipresent", "Widespread", "Universal"],
    sourceModule: "reading",
    box: 1
  },
  {
    word: "Pragmatic",
    partOfSpeech: "Adjective",
    phonetic: "/præɡˈmæt.ɪk/",
    definition: "Solving problems in a sensible way that suits the conditions that really exist now, rather than obeying theories.",
    exampleSentence: "Taking mock examinations is a highly pragmatic method to prepare for the rigorous timing constraints of the real IELTS test.",
    synonyms: ["Practical", "Realistic", "Sensible", "Down-to-earth"],
    sourceModule: "custom",
    box: 1
  },
  {
    word: "Substantiate",
    partOfSpeech: "Verb",
    phonetic: "/səbˈstæn.ʃi.eɪt/",
    definition: "To provide evidence to support or prove the truth of something.",
    exampleSentence: "In the IELTS Writing task, candidates must substantiate their arguments with clear reasons and relevant personal experiences.",
    synonyms: ["Corroborate", "Validate", "Verify", "Prove"],
    sourceModule: "custom",
    box: 1
  },
  {
    word: "Delineate",
    partOfSpeech: "Verb",
    phonetic: "/dɪˈlɪn.i.eɪt/",
    definition: "To describe or portray something precisely, or to mark the outline of an area.",
    exampleSentence: "The introduction paragraph of an academic essay should clearly delineate the scope of the discussion.",
    synonyms: ["Outline", "Depict", "Define", "Describe"],
    sourceModule: "reading",
    box: 1
  },
  {
    word: "Anomalous",
    partOfSpeech: "Adjective",
    phonetic: "/əˈnɒm.ə.ləs/",
    definition: "Different from what is usual, standard, or expected.",
    exampleSentence: "The survey showed anomalous research results, forcing researchers to run the experiments once again.",
    synonyms: ["Atypical", "Abnormal", "Peculiar", "Inconsistent"],
    sourceModule: "listening",
    box: 1
  },
  {
    word: "Adversary",
    partOfSpeech: "Noun",
    phonetic: "/ˈæd.və.sər.i/",
    definition: "An opponent, enemy, or competitor in a contest, conflict, or dispute.",
    exampleSentence: "He defeated his academic adversary in the debate by presenting logical counter-arguments.",
    synonyms: ["Opponent", "Rival", "Antagonist", "Competitor"],
    sourceModule: "listening",
    box: 1
  },
  {
    word: "Cognitive",
    partOfSpeech: "Adjective",
    phonetic: "/ˈkɒɡ.nɪ.tɪv/",
    definition: "Relating to intellectual activity, mental processes of comprehension, memory, and reasoning.",
    exampleSentence: "Bilingual upbringing is shown to boost children's cognitive flexibility and problem-solving capacities.",
    synonyms: ["Mental", "Intellectual", "Brain-related", "Rational"],
    sourceModule: "reading",
    box: 1
  }
];

export default function VocabularyBank() {
  const [words, setWords] = useState<VocabularyWord[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<'dictionary' | 'practice' | 'quiz'>('dictionary');
  
  // Filter and Search states
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [sourceFilter, setSourceFilter] = useState<'all' | 'reading' | 'listening' | 'custom'>('all');
  const [boxFilter, setBoxFilter] = useState<'all' | '1' | '2' | '3' | '4' | '5'>('all');

  // Input states for adding/editing
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  
  const [newWord, setNewWord] = useState<string>("");
  const [newPartOfSpeech, setNewPartOfSpeech] = useState<string>("Noun");
  const [newPhonetic, setNewPhonetic] = useState<string>("");
  const [newDefinition, setNewDefinition] = useState<string>("");
  const [newExample, setNewExample] = useState<string>("");
  const [newSynonyms, setNewSynonyms] = useState<string>("");
  const [newSource, setNewSource] = useState<'reading' | 'listening' | 'custom'>('custom');

  // Practice session states
  const [practiceDeck, setPracticeDeck] = useState<VocabularyWord[]>([]);
  const [currentPracticeIndex, setCurrentPracticeIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [showExplanation, setShowExplanation] = useState<boolean>(false);
  const [sessionCompleted, setSessionCompleted] = useState<boolean>(false);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [autoPronounce, setAutoPronounce] = useState<boolean>(true);

  // Web Speech API Text-to-Speech Pronunciation
  const handleSpeak = (text: string, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation(); // Prevent card flipping when clicking the audio button
    }
    if (!text) return;
    
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      
      const voices = window.speechSynthesis.getVoices();
      const englishVoice = voices.find(v => v.lang === "en-US" && v.name.includes("Google")) ||
                           voices.find(v => v.lang === "en-US") ||
                           voices.find(v => v.lang.startsWith("en"));
      if (englishVoice) {
        utterance.voice = englishVoice;
      }
      utterance.rate = 0.85; // Natural learner pace
      window.speechSynthesis.speak(utterance);
    } else {
      console.warn("Speech synthesis is not supported in this browser.");
    }
  };

  // Auto-pronounce when a new card is loaded or flipped
  useEffect(() => {
    if (activeSubTab === 'practice' && practiceDeck.length > 0 && !sessionCompleted && autoPronounce) {
      const currentWord = practiceDeck[currentPracticeIndex]?.word;
      if (currentWord) {
        const timer = setTimeout(() => {
          handleSpeak(currentWord);
        }, 500);
        return () => clearTimeout(timer);
      }
    }
  }, [currentPracticeIndex, practiceDeck, sessionCompleted, autoPronounce, activeSubTab]);

  // Quiz states
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuizIndex, setCurrentQuizIndex] = useState<number>(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [quizStarted, setQuizStarted] = useState<boolean>(false);
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);

  // Generate Daily Quiz
  const handleGenerateQuiz = () => {
    if (words.length === 0) return;

    // Build target pool of words (pad with pre-seeded words if user has < 5)
    let targetPool = [...words];
    const fallbacks = PRESEEDED_WORDS.map((w, idx) => ({
      ...w,
      id: `fallback-${idx}-${Date.now()}`,
      savedAt: new Date().toISOString(),
      nextPracticeAt: new Date().toISOString()
    })) as VocabularyWord[];

    if (targetPool.length < 5) {
      for (const f of fallbacks) {
        if (!targetPool.some(w => w.word.toLowerCase() === f.word.toLowerCase())) {
          targetPool.push(f);
          if (targetPool.length >= 5) break;
        }
      }
    }

    // Shuffle and pick exactly 5 words for questions
    const selectedWords = [...targetPool].sort(() => Math.random() - 0.5).slice(0, 5);

    // Distractor pool = user words + fallbacks
    const distractorPool = [...words, ...fallbacks];

    const generated: QuizQuestion[] = selectedWords.map((item) => {
      // Choose question type: 'definition' or 'word'. If sentence exists, 'sentence'
      const availableTypes: ('definition' | 'word' | 'sentence')[] = ['definition', 'word'];
      const hasSentence = item.exampleSentence && item.exampleSentence.toLowerCase().includes(item.word.toLowerCase());
      if (hasSentence) {
        availableTypes.push('sentence');
      }

      const chosenType = availableTypes[Math.floor(Math.random() * availableTypes.length)];
      let questionText = "";
      let correctAnswer = "";
      let explanation = `"${item.word}" (${item.partOfSpeech}) is defined as: ${item.definition}`;
      if (item.exampleSentence) {
        explanation += ` Example: "${item.exampleSentence}"`;
      }

      let distractors: string[] = [];

      if (chosenType === 'definition') {
        questionText = `What is the correct definition of the academic word "${item.word}"?`;
        correctAnswer = item.definition;

        // Get unique definitions
        const otherDefs = Array.from(new Set(
          distractorPool
            .filter(d => d.word.toLowerCase() !== item.word.toLowerCase() && d.definition)
            .map(d => d.definition)
        )).sort(() => Math.random() - 0.5);

        distractors = otherDefs.slice(0, 3);
        while (distractors.length < 3) {
          distractors.push("To deliberately make an action or process simpler, smoother, or easier to complete.");
        }
      } else if (chosenType === 'word') {
        questionText = `Which academic IELTS vocabulary word matches this definition:\n\n"${item.definition}"?`;
        correctAnswer = item.word;

        // Get unique words
        const otherWords = Array.from(new Set(
          distractorPool
            .filter(d => d.word.toLowerCase() !== item.word.toLowerCase())
            .map(d => d.word)
        )).sort(() => Math.random() - 0.5);

        distractors = otherWords.slice(0, 3);
        while (distractors.length < 3) {
          distractors.push("Ameliorate");
        }
      } else {
        // Sentence completion
        const regex = new RegExp(`\\b${item.word}\\b`, 'gi');
        const sentenceWithBlank = item.exampleSentence.replace(regex, "_______");
        questionText = `Complete this IELTS practice sentence with the most appropriate word:\n\n"${sentenceWithBlank}"`;
        correctAnswer = item.word;

        // Get unique words
        const otherWords = Array.from(new Set(
          distractorPool
            .filter(d => d.word.toLowerCase() !== item.word.toLowerCase())
            .map(d => d.word)
        )).sort(() => Math.random() - 0.5);

        distractors = otherWords.slice(0, 3);
        while (distractors.length < 3) {
          distractors.push("Evaluate");
        }
      }

      const options = [correctAnswer, ...distractors].sort(() => Math.random() - 0.5);

      return {
        word: item.word,
        questionText,
        type: chosenType,
        options,
        correctAnswer,
        explanation
      };
    });

    setQuizQuestions(generated);
    setCurrentQuizIndex(0);
    setQuizAnswers({});
    setQuizStarted(true);
    setQuizSubmitted(false);
  };

  const startQuizSession = () => {
    setActiveSubTab('quiz');
    if (words.length > 0) {
      handleGenerateQuiz();
    } else {
      setQuizStarted(false);
      setQuizSubmitted(false);
    }
  };

  // Load words from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("ielts-vocab-bank");
    if (saved) {
      try {
        setWords(JSON.parse(saved));
      } catch (e) {
        console.error("Error parsing saved vocabulary bank:", e);
      }
    }
  }, []);

  // Sync back to localStorage
  const saveToStorage = (updatedWords: VocabularyWord[]) => {
    setWords(updatedWords);
    localStorage.setItem("ielts-vocab-bank", JSON.stringify(updatedWords));
    // Dispatch custom event to notify Reading/Listening modules
    window.dispatchEvent(new Event("vocab-updated"));
  };

  // Pre-seed mock data helper
  const handlePreseedBank = () => {
    const now = new Date();
    const seeded: VocabularyWord[] = PRESEEDED_WORDS.map((w, idx) => ({
      ...w,
      id: `seeded-${idx}-${Date.now()}`,
      savedAt: now.toISOString(),
      nextPracticeAt: now.toISOString() // Due immediately
    }));
    saveToStorage(seeded);
  };

  // Clear word database
  const handleClearAll = () => {
    if (confirm("Are you sure you want to clear your entire Vocabulary Bank? This action cannot be undone.")) {
      saveToStorage([]);
    }
  };

  // Look up word definitions via server Gemini API
  const handleAiLookup = async () => {
    if (!newWord.trim()) {
      alert("Please type a word first to perform AI lookup.");
      return;
    }
    setIsAiLoading(true);
    try {
      const res = await fetch("/api/ielts/lookup-word", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ word: newWord.trim() })
      });
      if (!res.ok) throw new Error("Could not fetch word definitions from AI.");
      const data = await res.json();
      
      setNewWord(data.word || newWord);
      setNewPartOfSpeech(data.partOfSpeech || "Noun");
      setNewPhonetic(data.phonetic || "");
      setNewDefinition(data.definition || "");
      setNewExample(data.exampleSentence || "");
      setNewSynonyms(data.synonyms ? data.synonyms.join(", ") : "");
    } catch (err: any) {
      alert("AI Lookup failed: " + err.message + ". You can still type the definition manually.");
    } finally {
      setIsAiLoading(false);
    }
  };

  // Add word manually or after AI loading
  const handleSaveWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim() || !newDefinition.trim()) {
      alert("Word and definition are required.");
      return;
    }

    const duplicates = words.filter(w => w.word.toLowerCase().trim() === newWord.toLowerCase().trim());
    if (duplicates.length > 0) {
      if (!confirm(`"${newWord}" is already in your Vocabulary Bank. Do you want to add another entry?`)) {
        return;
      }
    }

    const wordItem: VocabularyWord = {
      id: `word-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      word: newWord.trim(),
      partOfSpeech: newPartOfSpeech,
      phonetic: newPhonetic.trim(),
      definition: newDefinition.trim(),
      exampleSentence: newExample.trim(),
      synonyms: newSynonyms.split(",").map(s => s.trim()).filter(s => s.length > 0),
      sourceModule: newSource,
      savedAt: new Date().toISOString(),
      box: 1,
      nextPracticeAt: new Date().toISOString() // Due immediately
    };

    const updated = [wordItem, ...words];
    saveToStorage(updated);
    
    // Reset form
    setNewWord("");
    setNewPartOfSpeech("Noun");
    setNewPhonetic("");
    setNewDefinition("");
    setNewExample("");
    setNewSynonyms("");
    setIsAdding(false);
  };

  const handleDeleteWord = (id: string) => {
    const updated = words.filter(w => w.id !== id);
    saveToStorage(updated);
  };

  // Spaced Repetition (Leitner System Intervals)
  // Box 1: 1 day
  // Box 2: 2 days
  // Box 3: 4 days
  // Box 4: 7 days
  // Box 5: 14 days (Mastered!)
  const getIntervalDays = (box: number) => {
    switch (box) {
      case 1: return 1;
      case 2: return 2;
      case 3: return 4;
      case 4: return 7;
      case 5: return 14;
      default: return 1;
    }
  };

  // Determine if a word is due for practice right now
  const isWordDue = (wordItem: VocabularyWord) => {
    const now = new Date();
    const nextPractice = new Date(wordItem.nextPracticeAt);
    return now >= nextPractice;
  };

  const dueWords = words.filter(isWordDue);

  // Initialize Practice Mode session
  const startPracticeSession = () => {
    if (dueWords.length === 0) {
      // If no words are due, practice all words up to 10
      if (words.length === 0) {
        alert("Your Vocabulary Bank is empty! Add some words first or click the 'Pre-seed with IELTS Academic Words' button below.");
        return;
      }
      setPracticeDeck([...words].sort(() => Math.random() - 0.5).slice(0, 10));
    } else {
      setPracticeDeck([...dueWords].sort(() => Math.random() - 0.5));
    }
    setCurrentPracticeIndex(0);
    setIsFlipped(false);
    setShowExplanation(false);
    setSessionCompleted(false);
    setCorrectCount(0);
    setActiveSubTab('practice');
  };

  // Submit spaced repetition feedback (Right / Wrong)
  const handlePracticeVote = (gotItRight: boolean) => {
    const wordItem = practiceDeck[currentPracticeIndex];
    let newBox = wordItem.box;

    if (gotItRight) {
      // Promote box, capped at 5
      newBox = Math.min(5, wordItem.box + 1);
      setCorrectCount(prev => prev + 1);
    } else {
      // Demote back to Box 1
      newBox = 1;
    }

    const intervalDays = getIntervalDays(newBox);
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + intervalDays);

    // Update word status in main database
    const updatedWords = words.map(w => {
      if (w.id === wordItem.id) {
        return {
          ...w,
          box: newBox,
          nextPracticeAt: nextDate.toISOString()
        };
      }
      return w;
    });

    saveToStorage(updatedWords);

    // Advance deck
    if (currentPracticeIndex + 1 < practiceDeck.length) {
      setIsFlipped(false);
      setShowExplanation(false);
      setTimeout(() => {
        setCurrentPracticeIndex(prev => prev + 1);
      }, 300);
    } else {
      setSessionCompleted(true);
    }
  };

  // Filtered List
  const filteredWords = words.filter(w => {
    const matchesSearch = w.word.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          w.definition.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          w.exampleSentence.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          w.synonyms.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesSource = sourceFilter === 'all' || w.sourceModule === sourceFilter;
    const matchesBox = boxFilter === 'all' || w.box.toString() === boxFilter;
    return matchesSearch && matchesSource && matchesBox;
  });

  // Mastered words (reached Box 5)
  const masteredWords = words.filter(w => w.box === 5);

  return (
    <div className="space-y-6 text-left" id="vocab-bank-container">
      {/* Title block */}
      <div className="bg-[#0d0d0d] border border-zinc-800 rounded-2xl p-4 md:p-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <Brain className="h-6 w-6 text-indigo-400" />
          <div>
            <h2 className="text-lg font-bold text-white leading-snug">IELTS Vocabulary Bank</h2>
            <p className="text-xs text-zinc-400">Leitner System Spaced Repetition Practice</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
          <button
            onClick={() => setActiveSubTab('dictionary')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer border ${
              activeSubTab === 'dictionary'
                ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-950/20"
                : "bg-zinc-900 text-zinc-400 hover:text-zinc-200 border-zinc-800"
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            My Dictionary
          </button>
          
          <button
            onClick={startPracticeSession}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer border ${
              activeSubTab === 'practice'
                ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-950/20"
                : "bg-emerald-600/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-600/20"
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            Practice Mode ({dueWords.length > 0 ? `${dueWords.length} due` : "Practice All"})
          </button>

          <button
            onClick={startQuizSession}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer border ${
              activeSubTab === 'quiz'
                ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-950/20"
                : "bg-amber-600/10 border border-amber-500/20 text-amber-400 hover:bg-amber-600/20"
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5" />
            Daily Quiz
          </button>

          {words.length > 0 && (
            <button
              onClick={handleClearAll}
              className="p-2 bg-zinc-900 hover:bg-rose-950/20 border border-zinc-800 hover:border-rose-900/40 rounded-xl text-zinc-500 hover:text-rose-400 transition cursor-pointer"
              title="Clear entire bank"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Stats Dashboard Card */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-zinc-900/30 border border-zinc-800/60 rounded-2xl p-4 flex items-center gap-3">
          <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-indigo-400 shrink-0">
            <Bookmark className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Saved Words</p>
            <p className="text-xl font-black text-white mt-0.5">{words.length}</p>
          </div>
        </div>

        <div className="bg-zinc-900/30 border border-zinc-800/60 rounded-2xl p-4 flex items-center gap-3">
          <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 shrink-0">
            <Flame className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Due For Review</p>
            <p className="text-xl font-black text-rose-400 mt-0.5">{dueWords.length}</p>
          </div>
        </div>

        <div className="bg-zinc-900/30 border border-zinc-800/60 rounded-2xl p-4 flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 shrink-0">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Mastered (Box 5)</p>
            <p className="text-xl font-black text-emerald-400 mt-0.5">{masteredWords.length}</p>
          </div>
        </div>

        <div className="bg-zinc-900/30 border border-zinc-800/60 rounded-2xl p-4 flex items-center gap-3">
          <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400 shrink-0">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Average Level</p>
            <p className="text-xl font-black text-white mt-0.5">
              {words.length > 0 
                ? `Box ${(words.reduce((acc, w) => acc + w.box, 0) / words.length).toFixed(1)}` 
                : "No data"}
            </p>
          </div>
        </div>
      </div>

      {/* Main View Workspace */}
      <AnimatePresence mode="wait">
        {activeSubTab === 'dictionary' && (
          <motion.div
            key="dictionary-view"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            {/* Search and Filters panel */}
            <div className="bg-[#0d0d0d] border border-zinc-800/80 rounded-2xl p-4 flex flex-col md:flex-row gap-3 items-center justify-between">
              {/* Search input */}
              <div className="relative w-full md:w-96">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                <input
                  type="text"
                  placeholder="Search word, definition, or synonyms..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 pl-10 pr-4 py-2 rounded-xl text-xs text-zinc-200 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/30 font-medium"
                />
              </div>

              {/* Filters list */}
              <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-start md:justify-end">
                <div className="flex items-center gap-1.5 bg-zinc-950 border border-zinc-800 rounded-xl px-2 py-1 shrink-0">
                  <SlidersHorizontal className="h-3 w-3 text-zinc-500" />
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Filters</span>
                </div>

                <select
                  value={sourceFilter}
                  onChange={(e) => setSourceFilter(e.target.value as any)}
                  className="bg-zinc-950 border border-zinc-800 px-3 py-1.5 rounded-xl text-xs text-zinc-300 font-semibold focus:outline-hidden cursor-pointer"
                >
                  <option value="all">All Sources</option>
                  <option value="reading">Reading Module</option>
                  <option value="listening">Listening Module</option>
                  <option value="custom">Custom Added</option>
                </select>

                <select
                  value={boxFilter}
                  onChange={(e) => setBoxFilter(e.target.value as any)}
                  className="bg-zinc-950 border border-zinc-800 px-3 py-1.5 rounded-xl text-xs text-zinc-300 font-semibold focus:outline-hidden cursor-pointer"
                >
                  <option value="all">All Leitner Boxes</option>
                  <option value="1">Box 1 (New / Daily)</option>
                  <option value="2">Box 2 (Every 2 days)</option>
                  <option value="3">Box 3 (Every 4 days)</option>
                  <option value="4">Box 4 (Every 7 days)</option>
                  <option value="5">Box 5 (Mastered)</option>
                </select>

                <button
                  onClick={() => setIsAdding(!isAdding)}
                  className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 border border-indigo-500 font-bold text-xs text-white rounded-xl shadow-lg shadow-indigo-950/20 flex items-center gap-1 transition cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Word
                </button>
              </div>
            </div>

            {/* Quick Word Adding Panel */}
            <AnimatePresence>
              {isAdding && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <form onSubmit={handleSaveWord} className="bg-[#0e0e0e] border border-indigo-500/20 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="h-4 w-4 text-indigo-400" />
                        <h3 className="text-xs font-bold text-white uppercase tracking-wider">Add Difficult Word to Dictionary</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsAdding(false)}
                        className="p-1 hover:bg-zinc-800 rounded-lg text-zinc-500 hover:text-white transition cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                      {/* Left Block: Word input and AI Assist */}
                      <div className="md:col-span-4 space-y-3.5">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">English Word / Phrase</label>
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              value={newWord}
                              onChange={(e) => setNewWord(e.target.value)}
                              placeholder="e.g. Alleviate"
                              className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white font-medium focus:outline-hidden focus:border-indigo-500"
                              required
                            />
                            <button
                              type="button"
                              onClick={handleAiLookup}
                              disabled={isAiLoading || !newWord.trim()}
                              className="px-3 bg-indigo-950 hover:bg-indigo-900 text-indigo-300 disabled:opacity-40 border border-indigo-800/40 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer shrink-0"
                              title="Fetch perfect IELTS definition via Gemini"
                            >
                              {isAiLoading ? (
                                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Sparkle className="h-3.5 w-3.5" />
                              )}
                              AI Definition
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Part of Speech</label>
                            <select
                              value={newPartOfSpeech}
                              onChange={(e) => setNewPartOfSpeech(e.target.value)}
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-300 font-semibold focus:outline-hidden focus:border-indigo-500"
                            >
                              <option value="Noun">Noun</option>
                              <option value="Verb">Verb</option>
                              <option value="Adjective">Adjective</option>
                              <option value="Adverb">Adverb</option>
                              <option value="Phrase">Phrase</option>
                              <option value="Preposition">Preposition</option>
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Source</label>
                            <select
                              value={newSource}
                              onChange={(e) => setNewSource(e.target.value as any)}
                              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-300 font-semibold focus:outline-hidden focus:border-indigo-500"
                            >
                              <option value="custom">Custom Added</option>
                              <option value="reading">Reading Practice</option>
                              <option value="listening">Listening Practice</option>
                            </select>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Phonetic Spelling</label>
                          <input
                            type="text"
                            value={newPhonetic}
                            onChange={(e) => setNewPhonetic(e.target.value)}
                            placeholder="e.g. /əˈliː.vi.eɪt/"
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-hidden focus:border-indigo-500"
                          />
                        </div>
                      </div>

                      {/* Right Block: Content definitions and details */}
                      <div className="md:col-span-8 space-y-3.5">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Clear Definition / Meaning</label>
                          <textarea
                            value={newDefinition}
                            onChange={(e) => setNewDefinition(e.target.value)}
                            placeholder="Explain what the word means. Keep it clear and detailed."
                            rows={2}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white font-normal focus:outline-hidden focus:border-indigo-500"
                            required
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">High-scoring IELTS Example Sentence</label>
                          <textarea
                            value={newExample}
                            onChange={(e) => setNewExample(e.target.value)}
                            placeholder="e.g. Modern medicine helps to alleviate patient suffering after surgery."
                            rows={2}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white font-normal focus:outline-hidden focus:border-indigo-500"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Synonyms (Comma-separated)</label>
                          <input
                            type="text"
                            value={newSynonyms}
                            onChange={(e) => setNewSynonyms(e.target.value)}
                            placeholder="e.g. soothe, reduce, ease, relieve"
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white font-normal focus:outline-hidden focus:border-indigo-500"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2 border-t border-zinc-900">
                      <button
                        type="button"
                        onClick={() => setIsAdding(false)}
                        className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-xl text-xs font-semibold transition cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition cursor-pointer shadow-md flex items-center gap-1"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Save Word
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Dictionary Word Grid/List */}
            {filteredWords.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" id="dictionary-grid">
                {filteredWords.map((wordItem) => (
                  <div
                    key={wordItem.id}
                    className="bg-[#0c0c0c] border border-zinc-800/80 rounded-2xl p-5 hover:border-indigo-500/30 hover:bg-zinc-900/10 transition-all duration-150 relative group flex flex-col justify-between"
                  >
                    {/* Header line with metadata */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`text-[9px] px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
                            wordItem.sourceModule === 'reading' 
                              ? "bg-indigo-950/80 text-indigo-400 border border-indigo-800/20" 
                              : wordItem.sourceModule === 'listening'
                              ? "bg-sky-950/80 text-sky-400 border border-sky-800/20"
                              : "bg-zinc-900/80 text-zinc-400 border border-zinc-800"
                          }`}>
                            {wordItem.sourceModule}
                          </span>

                          <span className="text-[9px] font-bold bg-zinc-900 text-zinc-500 border border-zinc-800 px-1.5 py-0.5 rounded">
                            Box {wordItem.box}
                          </span>
                        </div>

                        <button
                          onClick={() => handleDeleteWord(wordItem.id)}
                          className="opacity-0 group-hover:opacity-100 p-1 hover:bg-rose-950/20 rounded-lg text-zinc-600 hover:text-rose-400 transition cursor-pointer"
                          title="Delete word"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Word Title & Part of Speech */}
                      <div className="text-left flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-baseline gap-2">
                            <h3 className="text-base font-black text-white select-all">{wordItem.word}</h3>
                            <span className="text-[10px] text-zinc-500 italic font-medium">{wordItem.partOfSpeech}</span>
                          </div>
                          {wordItem.phonetic && (
                            <p className="text-[10.5px] text-zinc-500 font-mono mt-0.5">{wordItem.phonetic}</p>
                          )}
                        </div>
                        <button
                          onClick={() => handleSpeak(wordItem.word)}
                          className="p-1.5 bg-zinc-900 hover:bg-indigo-600 border border-zinc-800 hover:border-indigo-500 text-zinc-400 hover:text-white rounded-xl transition duration-150 cursor-pointer flex items-center justify-center shrink-0"
                          title="Listen to pronunciation"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Definition */}
                      <p className="text-xs text-zinc-300 leading-relaxed text-left font-normal border-t border-zinc-900 pt-2.5">
                        {wordItem.definition}
                      </p>

                      {/* IELTS Example Sentence */}
                      {wordItem.exampleSentence && (
                        <div className="bg-zinc-950/50 rounded-xl p-3 border border-zinc-900 text-left">
                          <p className="text-[10px] font-bold text-indigo-400/80 uppercase tracking-wide leading-none flex items-center gap-1 mb-1.5">
                            <Lightbulb className="h-3 w-3 shrink-0" />
                            Example Sentence
                          </p>
                          <p className="text-xs text-zinc-400 italic font-normal leading-relaxed">
                            "{wordItem.exampleSentence}"
                          </p>
                        </div>
                      )}

                      {/* Synonyms list */}
                      {wordItem.synonyms && wordItem.synonyms.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span className="text-[10px] font-bold text-zinc-500">IELTS Synonyms:</span>
                          {wordItem.synonyms.map((syn, idx) => (
                            <span 
                              key={idx} 
                              className="text-[10px] bg-zinc-900 text-zinc-400 px-1.5 py-0.5 rounded-md font-medium border border-zinc-800/40 hover:text-indigo-400 transition cursor-help"
                              title={`Paraphrase clue for "${wordItem.word}"`}
                            >
                              {syn}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Footer next due check */}
                    <div className="text-[9.5px] text-zinc-500 mt-4 pt-2.5 border-t border-zinc-900 flex justify-between items-center">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-zinc-600" />
                        <span>Next due: {new Date(wordItem.nextPracticeAt).toLocaleDateString()}</span>
                      </div>
                      
                      {isWordDue(wordItem) && (
                        <span className="text-[9px] font-bold text-rose-400 bg-rose-950/40 px-1.5 py-0.5 rounded uppercase tracking-wider animate-pulse">
                          Due Review
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-zinc-900/30 border border-zinc-800/80 rounded-3xl p-12 text-center max-w-lg mx-auto space-y-5" id="dictionary-empty">
                <div className="w-14 h-14 bg-zinc-900 border border-zinc-800 text-zinc-500 rounded-full flex items-center justify-center mx-auto">
                  <Bookmark className="h-6 w-6 text-zinc-400" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-white">Your Vocabulary Bank is empty</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Improve your IELTS Band Score by logging difficult words. You can add them manually, use AI lookup, or double-click vocabulary in Reading and Listening modules.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-2">
                  <button
                    onClick={handlePreseedBank}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 border border-indigo-500 text-white text-xs font-bold rounded-xl shadow-md transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Pre-seed with IELTS Academic Words
                  </button>
                  <button
                    onClick={() => setIsAdding(true)}
                    className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-bold rounded-xl transition cursor-pointer flex items-center justify-center gap-1"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add First Word
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {activeSubTab === 'practice' && (
          <motion.div
            key="practice-view"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="max-w-2xl mx-auto space-y-6"
          >
            {/* Practice mode instruction */}
            <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-4 flex gap-3 text-xs leading-relaxed text-zinc-400">
              <Brain className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-white block">Leitner System Spaced Repetition Practice</span>
                To master academic IELTS vocabulary, we schedule review cycles. If you get a card correct, it moves up a Box and stays saved longer. If you get it wrong, it goes back to Box 1 to reinforce memory.
              </div>
            </div>

            {/* Interactive Flashcard deck workspace */}
            {practiceDeck.length > 0 && !sessionCompleted ? (
              <div className="space-y-5" id="practice-card-workspace">
                {/* Session progress bar and configuration */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-zinc-300">Practice Session Progress</span>
                      <span className="text-[10px] bg-zinc-850 text-zinc-400 font-bold px-1.5 py-0.5 rounded border border-zinc-800">
                        Box {practiceDeck[currentPracticeIndex].box}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-500">
                      Card {currentPracticeIndex + 1} of {practiceDeck.length} • Click anywhere on card to flip
                    </p>
                  </div>
                  
                  {/* Auto-pronounce toggle */}
                  <div className="flex items-center gap-2.5 bg-zinc-950 border border-zinc-850 px-3 py-1.5 rounded-xl shrink-0">
                    <Volume2 className="h-3.5 w-3.5 text-indigo-400" />
                    <span className="text-[11px] font-bold text-zinc-400">Auto-Pronounce</span>
                    <label className="relative inline-flex items-center cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        checked={autoPronounce} 
                        onChange={(e) => setAutoPronounce(e.target.checked)} 
                        className="sr-only peer" 
                      />
                      <div className="w-8 h-4.5 bg-zinc-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2.5px] after:left-[2.5px] after:bg-zinc-400 after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-indigo-600 peer-checked:after:bg-white"></div>
                    </label>
                  </div>
                </div>

                <div className="h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                    style={{ width: `${((currentPracticeIndex) / practiceDeck.length) * 100}%` }}
                  ></div>
                </div>

                {/* The Flashcard Body with 3D physical-like flip animation */}
                <div 
                  className="w-full relative h-[360px] md:h-[320px]" 
                  style={{ perspective: "1000px" }}
                >
                  <motion.div
                    className="w-full h-full relative"
                    style={{ transformStyle: "preserve-3d" }}
                    animate={{ rotateY: isFlipped ? 180 : 0 }}
                    transition={{ duration: 0.5, ease: "easeInOut" }}
                  >
                    {/* CARD FRONT - Recall difficult word */}
                    <div
                      onClick={() => setIsFlipped(true)}
                      className="absolute inset-0 w-full h-full bg-[#0c0c0f] border-2 border-zinc-800/80 rounded-3xl p-6 md:p-8 shadow-2xl flex flex-col justify-between cursor-pointer hover:border-zinc-700/80 transition-all duration-150"
                      style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] bg-indigo-950/60 text-indigo-400 border border-indigo-900/30 font-extrabold uppercase px-2.5 py-1 rounded-md tracking-wider">
                          Recall Definition
                        </span>
                        
                        <button
                          onClick={(e) => handleSpeak(practiceDeck[currentPracticeIndex].word, e)}
                          className="p-2 bg-zinc-900 hover:bg-indigo-600 border border-zinc-800 hover:border-indigo-500 text-zinc-400 hover:text-white rounded-xl transition duration-150"
                          title="Speak pronunciation"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="text-center space-y-3 my-auto">
                        <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight leading-none select-all">
                          {practiceDeck[currentPracticeIndex].word}
                        </h2>
                        <div className="flex items-center justify-center gap-2">
                          <span className="text-xs text-zinc-400 italic bg-zinc-900/60 border border-zinc-850 px-2 py-0.5 rounded font-medium">
                            {practiceDeck[currentPracticeIndex].partOfSpeech}
                          </span>
                          {practiceDeck[currentPracticeIndex].phonetic && (
                            <span className="text-xs text-zinc-500 font-mono">
                              {practiceDeck[currentPracticeIndex].phonetic}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col items-center gap-2">
                        <p className="text-[10px] text-zinc-500 font-semibold select-none">
                          Click card or use button below to reveal definition
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsFlipped(true);
                          }}
                          className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 border border-indigo-500 font-bold text-xs text-white rounded-xl shadow-lg transition flex items-center gap-1.5 cursor-pointer"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          Flip / Show Definition
                        </button>
                      </div>
                    </div>

                    {/* CARD BACK - Show definition, context, synonyms */}
                    <div
                      onClick={() => setIsFlipped(false)}
                      className="absolute inset-0 w-full h-full bg-[#0d0d12] border-2 border-zinc-800/80 rounded-3xl p-6 md:p-8 shadow-2xl flex flex-col justify-between cursor-pointer overflow-y-auto scrollbar-none"
                      style={{ 
                        backfaceVisibility: "hidden", 
                        WebkitBackfaceVisibility: "hidden",
                        transform: "rotateY(180deg)" 
                      }}
                    >
                      <div className="flex items-center justify-between border-b border-zinc-900 pb-2.5">
                        <span className="text-[10px] bg-emerald-950/40 text-emerald-400 border border-emerald-900/30 font-extrabold uppercase px-2.5 py-1 rounded-md tracking-wider">
                          Definition Revealed
                        </span>
                        
                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => handleSpeak(practiceDeck[currentPracticeIndex].word, e)}
                            className="p-1.5 bg-zinc-900 hover:bg-indigo-600 border border-zinc-850 hover:border-indigo-500 text-zinc-400 hover:text-white rounded-lg transition"
                            title="Listen pronunciation"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                          
                          <span className="text-xs font-mono font-bold text-indigo-400">
                            {practiceDeck[currentPracticeIndex].word}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-4 my-auto py-2">
                        <div className="text-left">
                          <p className="text-sm md:text-base font-bold text-zinc-200 leading-relaxed">
                            {practiceDeck[currentPracticeIndex].definition}
                          </p>
                        </div>

                        {practiceDeck[currentPracticeIndex].exampleSentence && (
                          <div className="bg-zinc-900/60 rounded-xl p-3 border border-zinc-850 text-left">
                            <span className="text-[9px] font-bold text-indigo-400 block mb-1">IELTS CONTEXT:</span>
                            <p className="text-xs text-zinc-300 italic leading-relaxed">
                              "{practiceDeck[currentPracticeIndex].exampleSentence}"
                            </p>
                          </div>
                        )}

                        {practiceDeck[currentPracticeIndex].synonyms && practiceDeck[currentPracticeIndex].synonyms.length > 0 && (
                          <div className="space-y-1.5 text-left">
                            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider block">Synonyms for Paraphrasing</span>
                            <div className="flex flex-wrap gap-1.5">
                              {practiceDeck[currentPracticeIndex].synonyms.map((syn, i) => (
                                <span key={i} className="text-[10px] bg-zinc-900 border border-zinc-850 px-2 py-0.5 rounded text-zinc-400 font-medium">
                                  {syn}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="text-center pt-2 select-none">
                        <p className="text-[10px] text-zinc-500 font-semibold">
                          Click anywhere on card to flip back
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </div>

                {/* Scoring actions when card is flipped */}
                {isFlipped && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid grid-cols-2 gap-3 pt-2"
                  >
                    <button
                      onClick={() => handlePracticeVote(false)}
                      className="py-3 bg-rose-950/20 hover:bg-rose-950/40 text-rose-300 border border-rose-800/40 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <X className="h-4 w-4 shrink-0" />
                      Forgot / Wrong (Box 1)
                    </button>

                    <button
                      onClick={() => handlePracticeVote(true)}
                      className="py-3 bg-emerald-950/20 hover:bg-emerald-950/40 text-emerald-300 border border-emerald-800/40 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <Check className="h-4 w-4 shrink-0" />
                      Got It Right! (Promote)
                    </button>
                  </motion.div>
                )}
              </div>
            ) : sessionCompleted ? (
              /* Practice completion state */
              <div className="bg-zinc-950 border border-zinc-800/80 rounded-3xl p-8 text-center space-y-6 shadow-xl" id="practice-session-completed">
                <div className="w-16 h-16 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-full flex items-center justify-center mx-auto">
                  <Trophy className="h-8 w-8 text-amber-500" />
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-lg font-black text-white tracking-tight">Practice Session Completed!</h3>
                  <p className="text-xs text-zinc-400 max-w-md mx-auto leading-relaxed">
                    You reviewed {practiceDeck.length} academic vocabulary words today. Regularly revising ensures strong performance on IELTS lexical resource indicators.
                  </p>
                </div>

                <div className="bg-zinc-900/30 border border-zinc-800/60 rounded-2xl p-4 max-w-sm mx-auto flex items-center justify-around text-xs">
                  <div>
                    <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Vocabulary Studied</p>
                    <p className="text-lg font-black text-white mt-1">{practiceDeck.length}</p>
                  </div>
                  <div className="h-8 w-px bg-zinc-850"></div>
                  <div>
                    <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Accuracy</p>
                    <p className="text-lg font-black text-emerald-400 mt-1">{Math.round((correctCount / practiceDeck.length) * 100)}%</p>
                  </div>
                </div>

                <div className="flex gap-2.5 justify-center pt-2">
                  <button
                    onClick={() => setActiveSubTab('dictionary')}
                    className="px-5 py-2.5 bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 text-zinc-300 text-xs font-bold rounded-xl transition cursor-pointer flex items-center gap-1.5"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Back to Dictionary
                  </button>
                  <button
                    onClick={startPracticeSession}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 border border-indigo-500 text-white text-xs font-bold rounded-xl transition cursor-pointer flex items-center gap-1.5"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Practice Again
                  </button>
                </div>
              </div>
            ) : (
              /* No words available to practice */
              <div className="bg-zinc-950 border border-zinc-800/80 rounded-3xl p-12 text-center max-w-lg mx-auto space-y-5" id="practice-empty">
                <div className="w-14 h-14 bg-zinc-900 border border-zinc-800 text-zinc-500 rounded-full flex items-center justify-center mx-auto">
                  <Flame className="h-6 w-6 text-zinc-400" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-white font-display">No Vocabulary Saved Yet</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    You need to have words saved in your dictionary to start spaced repetition.
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    onClick={handlePreseedBank}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 border border-indigo-500 text-white text-xs font-bold rounded-xl shadow-md transition cursor-pointer flex items-center gap-1.5 mx-auto"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Pre-seed with 10 IELTS Words
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}

        {activeSubTab === 'quiz' && (
          <motion.div
            key="quiz-view"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="max-w-2xl mx-auto space-y-6"
          >
            {/* Quiz mode instruction */}
            <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-4 flex gap-3 text-xs leading-relaxed text-zinc-400">
              <HelpCircle className="h-5 w-5 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-white block">Daily Vocabulary Challenge</span>
                Test your knowledge of academic IELTS vocabulary with a 5-question multiple-choice quiz automatically generated from your custom word database.
              </div>
            </div>

            {/* If dictionary has 0 words, prompt to seed */}
            {words.length === 0 ? (
              <div className="bg-zinc-950 border border-zinc-800/80 rounded-3xl p-12 text-center max-w-lg mx-auto space-y-5" id="quiz-empty">
                <div className="w-14 h-14 bg-zinc-900 border border-zinc-800 text-zinc-500 rounded-full flex items-center justify-center mx-auto">
                  <HelpCircle className="h-6 w-6 text-zinc-400" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-white font-display">No Vocabulary Saved Yet</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    You need to have words saved in your dictionary to generate a customized vocabulary quiz.
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    onClick={handlePreseedBank}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 border border-indigo-500 text-white text-xs font-bold rounded-xl shadow-md transition cursor-pointer flex items-center gap-1.5 mx-auto"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Pre-seed with 10 IELTS Words
                  </button>
                </div>
              </div>
            ) : !quizStarted ? (
              /* Quiz Welcome Screen */
              <div className="bg-zinc-950 border border-zinc-800/80 rounded-3xl p-8 text-center space-y-6 shadow-xl" id="quiz-welcome">
                <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-full flex items-center justify-center mx-auto">
                  <Sparkles className="h-8 w-8" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-black text-white tracking-tight">Your Custom Daily Challenge</h3>
                  <p className="text-xs text-zinc-400 max-w-md mx-auto leading-relaxed">
                    We've gathered {Math.min(words.length, 5)} word{Math.min(words.length, 5) > 1 ? 's' : ''} from your personal library to generate a custom-tailored 5-question test.
                  </p>
                </div>

                <div className="bg-zinc-900/30 border border-zinc-800/60 rounded-2xl p-4 max-w-sm mx-auto flex items-center justify-around text-xs">
                  <div>
                    <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Total Questions</p>
                    <p className="text-lg font-black text-white mt-1">5 Items</p>
                  </div>
                  <div className="h-8 w-px bg-zinc-850"></div>
                  <div>
                    <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Quiz Format</p>
                    <p className="text-lg font-black text-white mt-1">Multiple Choice</p>
                  </div>
                </div>

                <div className="flex gap-2.5 justify-center pt-2">
                  <button
                    onClick={handleGenerateQuiz}
                    className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 border border-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg transition cursor-pointer flex items-center gap-1.5"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                    Start Daily Challenge
                  </button>
                </div>
              </div>
            ) : !quizSubmitted ? (
              /* Quiz Question Session */
              <div className="space-y-5" id="quiz-session-workspace">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-zinc-400">Question {currentQuizIndex + 1} of 5</span>
                  <span className="font-mono text-indigo-400 font-bold uppercase tracking-wider bg-indigo-950/40 px-2 py-0.5 rounded">
                    {quizQuestions[currentQuizIndex]?.type} MATCH
                  </span>
                </div>
                <div className="h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                    style={{ width: `${((currentQuizIndex) / 5) * 100}%` }}
                  ></div>
                </div>

                <div className="bg-zinc-950 border border-zinc-800/80 rounded-3xl p-6 md:p-8 shadow-xl text-left space-y-6">
                  <h3 className="text-base md:text-lg font-bold text-zinc-100 whitespace-pre-wrap leading-relaxed">
                    {quizQuestions[currentQuizIndex]?.questionText}
                  </h3>

                  <div className="space-y-3">
                    {quizQuestions[currentQuizIndex]?.options.map((option, idx) => {
                      const isSelected = quizAnswers[currentQuizIndex] === option;
                      return (
                        <button
                          key={idx}
                          onClick={() => {
                            setQuizAnswers(prev => ({ ...prev, [currentQuizIndex]: option }));
                          }}
                          className={`w-full p-4 text-xs font-bold text-left rounded-xl border transition-all duration-150 flex items-center gap-3 cursor-pointer ${
                            isSelected
                              ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-950/20"
                              : "bg-zinc-900/60 text-zinc-400 border-zinc-850 hover:text-zinc-200 hover:bg-zinc-850"
                          }`}
                        >
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold shrink-0 ${
                            isSelected ? "bg-indigo-700 text-white" : "bg-zinc-800 text-zinc-500"
                          }`}>
                            {String.fromCharCode(65 + idx)}
                          </div>
                          <span className="font-medium leading-relaxed">{option}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t border-zinc-900">
                    <button
                      onClick={() => setCurrentQuizIndex(prev => Math.max(0, prev - 1))}
                      disabled={currentQuizIndex === 0}
                      className="px-4 py-2 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 disabled:opacity-30 disabled:pointer-events-none rounded-xl text-xs font-semibold text-zinc-400 hover:text-zinc-200 transition cursor-pointer"
                    >
                      Previous
                    </button>

                    {currentQuizIndex < 4 ? (
                      <button
                        onClick={() => setCurrentQuizIndex(prev => prev + 1)}
                        disabled={!quizAnswers[currentQuizIndex]}
                        className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 border border-indigo-500 disabled:opacity-40 disabled:pointer-events-none text-white rounded-xl text-xs font-bold transition cursor-pointer shadow-md"
                      >
                        Next Question
                      </button>
                    ) : (
                      <button
                        onClick={() => setQuizSubmitted(true)}
                        disabled={Object.keys(quizAnswers).length < 5}
                        className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 border border-emerald-500 disabled:opacity-40 disabled:pointer-events-none text-white rounded-xl text-xs font-bold transition cursor-pointer shadow-md"
                      >
                        Finish & Score Quiz
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              /* Quiz Results State */
              <div className="space-y-6" id="quiz-results-container">
                {(() => {
                  let correct = 0;
                  quizQuestions.forEach((q, idx) => {
                    if (quizAnswers[idx] === q.correctAnswer) correct++;
                  });

                  return (
                    <>
                      <div className="bg-zinc-950 border border-zinc-800/80 rounded-3xl p-8 text-center space-y-5 shadow-xl">
                        <div className="w-16 h-16 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-full flex items-center justify-center mx-auto">
                          <Trophy className="h-8 w-8 text-amber-500" />
                        </div>
                        
                        <div className="space-y-2">
                          <h3 className="text-xl font-black text-white tracking-tight">Challenge Completed!</h3>
                          <p className="text-xs text-zinc-400 max-w-md mx-auto leading-relaxed">
                            {correct === 5 ? "Perfect Score! Band 9.0 Vocabulary Master! 🏆" :
                             correct >= 3 ? "Great job! Your IELTS lexical resource is growing! 🌟" :
                             "Good effort! Keep reviewing your dictionary to build strong recall. 📚"}
                          </p>
                        </div>

                        <div className="bg-zinc-900/30 border border-zinc-800/60 rounded-2xl p-4 max-w-sm mx-auto flex items-center justify-around text-xs">
                          <div>
                            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Your Score</p>
                            <p className="text-xl font-black text-white mt-1">{correct} / 5</p>
                          </div>
                          <div className="h-8 w-px bg-zinc-850"></div>
                          <div>
                            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Accuracy</p>
                            <p className="text-xl font-black text-emerald-400 mt-1">{Math.round((correct / 5) * 100)}%</p>
                          </div>
                        </div>

                        <div className="flex gap-2.5 justify-center pt-2">
                          <button
                            onClick={() => setActiveSubTab('dictionary')}
                            className="px-5 py-2.5 bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 text-zinc-300 text-xs font-bold rounded-xl transition cursor-pointer flex items-center gap-1.5"
                          >
                            <BookOpen className="h-3.5 w-3.5" />
                            Back to Dictionary
                          </button>
                          <button
                            onClick={handleGenerateQuiz}
                            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 border border-indigo-500 text-white text-xs font-bold rounded-xl transition cursor-pointer flex items-center gap-1.5"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            Take Another Quiz
                          </button>
                        </div>
                      </div>

                      {/* Review details */}
                      <div className="space-y-4 text-left">
                        <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider pl-1">Review Your Answers</h4>
                        
                        {quizQuestions.map((q, idx) => {
                          const isCorrect = quizAnswers[idx] === q.correctAnswer;
                          return (
                            <div key={idx} className="bg-[#0b0b0b] border border-zinc-850 rounded-2xl p-5 space-y-3">
                              <div className="flex justify-between items-start gap-3">
                                <span className="text-[10px] font-bold text-zinc-500 uppercase font-mono">Question {idx + 1}</span>
                                <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider shrink-0 ${
                                  isCorrect ? "bg-emerald-950/60 text-emerald-400 border border-emerald-900/30" : "bg-rose-950/60 text-rose-400 border border-rose-900/30"
                                }`}>
                                  {isCorrect ? "Correct" : "Incorrect"}
                                </span>
                              </div>

                              <p className="text-sm font-bold text-zinc-200">{q.questionText}</p>

                              <div className="grid grid-cols-1 gap-2 pt-1 text-xs">
                                <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-900">
                                  <p className="text-[9px] text-zinc-500 uppercase font-bold">Your Answer</p>
                                  <p className={`font-semibold mt-0.5 ${isCorrect ? "text-emerald-400" : "text-rose-400"}`}>{quizAnswers[idx]}</p>
                                </div>
                                {!isCorrect && (
                                  <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-900">
                                    <p className="text-[9px] text-zinc-500 uppercase font-bold">Correct Answer</p>
                                    <p className="text-emerald-400 font-semibold mt-0.5">{q.correctAnswer}</p>
                                  </div>
                                )}
                              </div>

                              <div className="text-[11px] text-zinc-400 leading-relaxed bg-indigo-950/15 border border-indigo-900/20 p-3 rounded-xl mt-1">
                                <span className="font-bold text-indigo-400">Lexical Context:</span> {q.explanation}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
