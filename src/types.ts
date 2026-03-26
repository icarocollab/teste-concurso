export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  subject: string;
}

export interface QuizState {
  currentQuestionIndex: number;
  answers: Record<number, number>;
  isFinished: boolean;
  score: number;
}

export interface UserStats {
  totalQuestions: number;
  correctAnswers: number;
  subjectsPerformance: Record<string, { total: number; correct: number }>;
}
