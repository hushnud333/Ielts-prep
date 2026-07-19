export interface Question {
  questionNumber: number;
  questionType: 'multiple-choice' | 'true-false-not-given';
  questionText: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

export interface ReadingMaterial {
  id?: string;
  title?: string;
  passageTitle: string;
  passageText: string;
  questions: Question[];
  difficulty?: 'easy' | 'hard';
  part?: number;
}

export interface SavedEssay {
  id: string;
  prompt: string;
  content: string;
  wordCount: number;
  savedAt: string;
  evaluation?: WritingEvaluation;
}

export interface WritingEvaluation {
  overallBand: number;
  criteriaScores: {
    taskAchievement: number;
    coherenceCohesion: number;
    lexicalResource: number;
    grammarAccuracy: number;
  };
  generalFeedback: string;
  strengths: string[];
  weaknesses: string[];
  grammarCorrections: {
    original: string;
    corrected: string;
    explanation: string;
  }[];
  vocabularySuggestions: {
    word: string;
    suggestions: string[];
    explanation: string;
  }[];
}

export interface SpeakingEvaluation {
  transcription: string;
  overallBand: number;
  criteriaScores: {
    fluencyCoherence: number;
    lexicalResource: number;
    grammaticalRange: number;
    pronunciation: number;
    answerRelevance?: number;
  };
  generalFeedback: string;
  strengths: string[];
  improvements: string[];
  fluencyFeedback?: string;
  lexicalFeedback?: string;
  grammaticalFeedback?: string;
  pronunciationFeedback?: string;
  answerRelevanceFeedback?: string;
}

export interface SavedRecording {
  id: string;
  cueCardTitle: string;
  audioUrl: string;
  audioBase64: string;
  recordedAt: string;
  duration: number; // in seconds
  evaluation?: SpeakingEvaluation;
}

export interface ListeningMaterial {
  id: string;
  title: string;
  audioUrl: string; // empty or a sample URL
  audioScript?: string;
  difficulty?: 'easy' | 'hard';
  part?: number;
  questions: {
    id: string;
    questionText: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
  }[];
}

export interface PerformanceAttempt {
  id: string;
  module: "reading" | "listening" | "writing" | "speaking";
  title: string;
  score: number; // e.g. score out of maxScore (e.g. 8) or band score
  maxScore: number; // e.g. 10 or 9
  bandScore: number; // Unified estimated band score 0 - 9
  timeSpent: number; // in seconds
  timestamp: string; // ISO date string
}
