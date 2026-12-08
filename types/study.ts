export interface Flashcard {
  front: string;
  back: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface StudyPack {
  title: string;
  summary: string[];
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
}
