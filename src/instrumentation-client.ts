import { answerFromPages } from '@/lib/whole';

// This runs before the app starts, so every move between pages goes through it.
if (process.env.NODE_ENV === 'production') answerFromPages();
