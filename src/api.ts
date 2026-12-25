import axios from 'axios';

const api = axios.create({
  // Falls back to the live API so a build without NEXT_PUBLIC_BASE_URL still works.
  // For local development set NEXT_PUBLIC_BASE_URL=http://127.0.0.1:8000/api/ in .env.local.
  baseURL: process.env.NEXT_PUBLIC_BASE_URL || 'https://api.naijup.ng/api/',
  // baseURL: process.env.NEXT_PUBLIC_BASE_URL_DEV as string || 'http://127.0.0.1:8000/api/',
});

// Browser calls carry a short-lived pass from /api/client-token. One request is
// shared by all callers and renewed a minute before it expires (by lifetime, not
// clock time, so a wrong device clock does not matter).
let pass: { value: Promise<string | null>; renewAt: number } | null = null;

const getPass = () => {
  if (!pass || performance.now() >= pass.renewAt) {
    const current = { value: Promise.resolve<string | null>(null), renewAt: Infinity };
    current.value = fetch('/api/client-token')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then(({ token, expires_in }) => {
        current.renewAt = performance.now() + (expires_in - 60) * 1000;
        return token as string | null;
      })
      .catch(() => {
        current.renewAt = performance.now() + 5000;
        return null;
      });
    pass = current;
  }
  return pass.value;
};

api.interceptors.request.use(async (config) => {
  if (typeof window !== 'undefined') {
    const token = await getPass();
    if (token) config.headers.set('X-NaijUp-Token', token);
  }
  return config;
});

export default api;
