 import { Choice, Question, Quiz } from "@prisma/client";

export type QuizWithQuestions = Quiz & {
  questions: (Question & { choices: Choice[] })[];
};

export type CreateQuizInput = {
  title: string;
  questions: {
    text: string;
    choices: { text: string; isCorrect: boolean }[];
  }[];
};

export type AttemptAnswerInput = {
  questionId: string;
  choiceId: string;
};

