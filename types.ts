export enum AppStage {
  UPLOAD = 'UPLOAD',
  ANALYZING = 'ANALYZING',
  CONFIG = 'CONFIG',
  GENERATING_QUIZ = 'GENERATING_QUIZ',
  QUIZ = 'QUIZ',
  EVALUATING = 'EVALUATING',
  RESULTS = 'RESULTS',
}

export enum Difficulty {
  EASY = 'Easy',
  MEDIUM = 'Medium',
  HARD = 'Hard',
}

export enum QuestionType {
  MULTIPLE_CHOICE = 'multiple_choice',
  TRUE_FALSE = 'true_false',
  SHORT_ANSWER = 'short_answer',
  FILL_IN_THE_BLANK = 'fill_in_the_blank',
}

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  question: string;
  options?: string[]; // For MC
  correctAnswer?: string; // Hidden from user until review, used for lightweight checking or LLM ref
}

export interface UserAnswer {
  questionId: string;
  answer: string;
}

export interface QuestionEvaluation {
  questionId: string;
  isCorrect: boolean;
  score: number; // 0-100
  feedback: string;
  explanation: string;
}

export interface QuizResult {
  evaluations: QuestionEvaluation[];
  overallScore: number;
  weakAreas: string[];
  strongAreas: string[];
  summary: string;
}

export interface KnowledgeBase {
  summary: string;
  topics: string[];
  language: string;
  rawTextContext: string; // The accumulated text from images
}

export interface UploadedFile {
  id: string;
  data: string; // Base64
  mimeType: string;
}
