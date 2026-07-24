export type IELTSQuestionType =
  | 'multiple-choice'
  | 'true-false-not-given'
  | 'yes-no-not-given'
  | 'matching'
  | 'matching-headings'
  | 'matching-features'
  | 'matching-information'
  | 'plan-labeling'
  | 'map-labeling'
  | 'diagram-labeling'
  | 'form-filling'
  | 'table-completion'
  | 'note-completion'
  | 'summary-completion'
  | 'sentence-completion'
  | 'short-answer';

export interface Question {
  questionNumber: number;
  questionType: IELTSQuestionType | string;
  questionText: string;
  options?: string[]; // Options for Multiple Choice, Matching Headings, or selection list
  diagramUrl?: string; // Optional image / diagram / plan URL for labeling
  maxWords?: string; // e.g., "NO MORE THAN TWO WORDS AND/OR A NUMBER"
  inputPlaceholder?: string; // Placeholder hint for text completion input
  correctAnswer: string;
  explanation: string;
}

export interface ReadingMaterial {
  id?: string;
  title?: string;
  passageTitle?: string;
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

export type StandardIELTSQuestionType =
  | 'MULTIPLE_CHOICE_SINGLE'
  | 'MULTIPLE_CHOICE_MULTI'
  | 'MATCHING'
  | 'PLAN_MAP_DIAGRAM_LABELLING'
  | 'FORM_NOTE_TABLE_FLOWCHART_SUMMARY_COMPLETION'
  | 'SENTENCE_COMPLETION'
  | 'SHORT_ANSWER';

export interface StandardTestMetadata {
  section_number: number;
  topic: string;
  context_type: 'conversation' | 'monologue' | string;
  target_band: string;
}

export interface StandardAudioScript {
  speakers: string[];
  transcript: string;
}

export interface ListeningQuestion {
  id: string;
  questionNumber?: number;
  questionType?: IELTSQuestionType | StandardIELTSQuestionType | string;
  type?: StandardIELTSQuestionType | string;
  instruction?: string;
  prompt_text?: string;
  questionText: string;
  options?: string[];
  diagramUrl?: string;
  maxWords?: string;
  inputPlaceholder?: string;
  correctAnswer: string;
  correct_answer?: string;
  acceptableSynonyms?: string[];
  acceptable_synonyms?: string[];
  explanation: string;
}

export interface ListeningMaterial {
  id: string;
  title: string;
  audioUrl: string; // empty or a sample URL
  audioScript?: string;
  difficulty?: 'easy' | 'hard';
  part?: number;
  test_metadata?: StandardTestMetadata;
  audio_script?: StandardAudioScript;
  questions: ListeningQuestion[];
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
