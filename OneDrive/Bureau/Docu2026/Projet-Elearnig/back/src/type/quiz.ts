export interface ChoiceInput {
  text: string;
  isCorrect: boolean;
}

export interface QuestionInput {
  text: string;
  type?: 'QCM' | 'DISSERTATION';
  duration?: number;
  choices: ChoiceInput[];
}

export interface QuizInput {
  title: string;
  description?: string;
  coursId?: string;
  duration?: number;
  questions: QuestionInput[];
}

export interface AttemptAnswerInput {
  questionId: string;
  choiceId?: string;
  textResponse?: string;
}

export interface AttemptInput {
  quizId: string;
  userId?: string;
  answers: AttemptAnswerInput[];
  abandoned?: boolean; // Pour marquer une tentative comme abandonnée
}
