import { useEffect, useState } from 'react';
import { api, getToken } from './api.js';
import Auth from './components/Auth.jsx';
import Dashboard from './components/Dashboard.jsx';

export default function App() {
  const [authed, setAuthed] = useState(!!getToken());

  useEffect(() => {
    const onUnauth = () => setAuthed(false);
    window.addEventListener('unauthenticated', onUnauth);
    return () => window.removeEventListener('unauthenticated', onUnauth);
  }, []);

  const logout = async () => {
    try { await api('/logout', { method: 'POST' }); } catch {}
    localStorage.removeItem('token');
    setAuthed(false);
  };

  return authed ? <Dashboard onLogout={logout} /> : <Auth onSuccess={() => setAuthed(true)} />;
}
