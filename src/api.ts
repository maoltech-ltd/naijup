import axios from 'axios';

const api = axios.create({
  // Falls back to the live API so a build without NEXT_PUBLIC_BASE_URL still works.
  // For local development set NEXT_PUBLIC_BASE_URL=http://127.0.0.1:8000/api/ in .env.local.
  baseURL: process.env.NEXT_PUBLIC_BASE_URL || 'https://api.naijup.ng/api/',
  // baseURL: process.env.NEXT_PUBLIC_BASE_URL_DEV as string || 'http://127.0.0.1:8000/api/',
});

export default api;