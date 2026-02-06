
import { Book } from './types';

export const COLORS = {
  primary: '#2E7D32',
  secondary: '#81C784',
  background: '#FAFAFA',
  card: '#FFFFFF',
};

export const MOCK_BOOKS: Book[] = [
  {
    id: '1',
    title: 'Neon Genesis',
    type: 'WEB',
    coverUrl: 'https://picsum.photos/seed/sage1/400/600',
    pages: [
      'https://picsum.photos/seed/page1/800/1200',
      'https://picsum.photos/seed/page2/800/1200',
      'https://picsum.photos/seed/page3/800/1200',
      'https://picsum.photos/seed/page4/800/1200',
      'https://picsum.photos/seed/page5/800/1200',
    ]
  },
  {
    id: '2',
    title: 'Academic Journal Vol 4',
    type: 'PDF',
    coverUrl: 'https://picsum.photos/seed/sage2/400/600',
    pages: ['https://picsum.photos/seed/page11/800/1200', 'https://picsum.photos/seed/page12/800/1200']
  },
  {
    id: '3',
    title: 'Urban Sketches',
    type: 'IMAGE',
    coverUrl: 'https://picsum.photos/seed/sage3/400/600',
    pages: ['https://picsum.photos/seed/page21/800/1200']
  },
  {
    id: '4',
    title: 'Modern Architecture',
    type: 'PDF',
    coverUrl: 'https://picsum.photos/seed/sage4/400/600',
    pages: ['https://picsum.photos/seed/page31/800/1200']
  }
];

export const SMART_CRAFTED_BOOK: Book = {
  id: 'smart-1',
  title: 'Crafted Comic Experience',
  type: 'WEB',
  coverUrl: 'https://picsum.photos/seed/crafted/400/600',
  pages: [
    'https://picsum.photos/seed/smart1/800/1200',
    'https://picsum.photos/seed/smart2/800/1200',
    'https://picsum.photos/seed/smart3/800/1200',
    'https://picsum.photos/seed/smart4/800/1200',
    'https://picsum.photos/seed/smart5/800/1200',
    'https://picsum.photos/seed/smart6/800/1200',
    'https://picsum.photos/seed/smart7/800/1200',
    'https://picsum.photos/seed/smart8/800/1200',
    'https://picsum.photos/seed/smart9/800/1200',
    'https://picsum.photos/seed/smart10/800/1200',
  ]
};
