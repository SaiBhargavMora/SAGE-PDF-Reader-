
export type AppView = 'HOME' | 'DISCOVER' | 'SAVED' | 'PROCESSING' | 'READER' | 'LOGIN';

export interface Book {
  id: string;
  title: string;
  type: 'PDF' | 'WEB' | 'IMAGE';
  coverUrl: string;
  pages: string[];
}

export interface Bookmark {
  id: string;
  bookId: string;
  bookTitle: string;
  pageIndex: number;
  note: string;
  timestamp: number;
  x?: number; // X coordinate as percentage of page width
  y?: number; // Y coordinate as percentage of page height
}

export interface ToastMessage {
  id: number;
  message: string;
}
