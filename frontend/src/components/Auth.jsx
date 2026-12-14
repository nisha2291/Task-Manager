import { useState } from 'react';
import { api } from '../api.js';
import { FieldError } from '../ui.jsx';

const P = {
  mail: 'M3 5h18v14H3zM3 7l9 7 9-7', lock: 'M6 11h12v9H6zM8 11V8a4 4 0 118 0v3', user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z', slash: 'M3 3l18 18',
  arrow: 'M5 12h14M13 6l6 6-6 6', check: 'M5 13l4 4L19 7',
};
const Icon = ({ n, c = 'h-5 w-5' }) => (
  <svg className={c} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={P[n]} /></svg>
);

const Logo = ({ size = 'lg' }) => (
  <div className="flex items-center gap-3">
    <div className={`flex items-center justify-center rounded-2xl bg-orange-500 text-white ${size === 'lg' ? 'h-14 w-14' : 'h-10 w-10'}`}><Icon n="check" c={size === 'lg' ? 'h-8 w-8' : 'h-6 w-6'} /></div>
    <span className={`font-bold ${size === 'lg' ? 'text-4xl text-white' : 'text-2xl text-[#0f1a45]'}`}>Task<span className="text-orange-500">Pro</span></span>
  </div>
);

const Illustration = () => (
  <svg viewBox="0 0 280 210" className="w-full max-w-xs" fill="none">
    <ellipse cx="140" cy="190" rx="110" ry="10" fill="#0a1236" opacity=".5" />
    <rect x="60" y="30" width="130" height="150" rx="12" fill="#3b5bdb" transform="rotate(-6 125 105)" />
    <rect x="70" y="42" width="110" height="130" rx="8" fill="#f1f4ff" transform="rotate(-6 125 105)" />
    <rect x="95" y="18" width="50" height="22" rx="8" fill="#ff8a1f" transform="rotate(-6 120 29)" />
    {[70, 104, 138].map((y, i) => (
      <g key={y} transform="rotate(-6 125 105)">
        <rect x="82" y={y} width="20" height="20" rx="5" fill="#3b5bdb" />
        <path d={`M86 ${y + 10}l4 4 7-8`} stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="112" y={y + 3} width={60 - i * 8} height="5" rx="2.5" fill="#c5cdf5" />
        <rect x="112" y={y + 13} width={44 - i * 4} height="5" rx="2.5" fill="#dde2fa" />
      </g>
    ))}
    <circle cx="190" cy="140" r="38" fill="#ff8a1f" />
    <circle cx="190" cy="140" r="30" fill="#fff" />
    <path d="M190 120v21h14" stroke="#0f1a45" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="182" y="96" width="16" height="8" rx="3" fill="#ff8a1f" />
    <path d="M40 160c-14-20-8-44 12-52 6 22-2 42-12 52zM50 165c6-22 24-34 40-32-2 18-20 32-40 32z" fill="#ff8a1f" />
    <path d="M30 168h36l-4 22H34z" fill="#8a9be0" />
  </svg>
);

function Field({ icon, error, right, ...props }) {
  return (
    <div>
      <div className={`flex items-center gap-3 rounded-xl border bg-white px-4 py-3.5 transition focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-100 ${error?.length ? 'border-red-400' : 'border-slate-300'}`}>
        <span className="text-[#0f1a45]"><Icon n={icon} /></span>
        <input {...props} className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400" />
        {right}
      </div>
      <FieldError errors={error} />
    </div>
  );
}

export default function Auth({ onSuccess }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isLogin = mode === 'login';
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true); setErrors({}); setMessage('');
    try {
      const body = isLogin ? { email: form.email, password: form.password } : form;
      const res = await api(`/${mode}`, { method: 'POST', body });
      localStorage.setItem('token', res.token);
      onSuccess();
    } catch (err) {
      setErrors(err.errors || {});
      setMessage(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = () => { setMode(isLogin ? 'register' : 'login'); setErrors({}); setMessage(''); };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f1f4ff] p-4">
      {/* decorative background shapes */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-200/60" />
      <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-orange-200" />
      <div className="pointer-events-none absolute -bottom-40 -right-24 h-96 w-96 rounded-full bg-blue-200/70" />
      <div className="pointer-events-none absolute -bottom-10 -left-16 h-40 w-40 rounded-full border-[28px] border-orange-200" />
      <div className="pointer-events-none absolute left-10 top-12 hidden h-24 w-28 opacity-60 md:block"
        style={{ backgroundImage: 'radial-gradient(#93a8f4 2.5px, transparent 2.5px)', backgroundSize: '22px 22px' }} />

      <div className="relative z-10 flex w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-blue-200/60">
        {/* left brand panel */}
        <div className="hidden w-[45%] flex-col items-center justify-between bg-[#0f1a45] p-8 text-center text-white md:flex">
          <div className="mt-4 flex flex-col items-center gap-2">
            <Logo />
            <p className="text-sm text-slate-200">Organize <span className="mx-1">•</span> Plan <span className="mx-1">•</span> Achieve</p>
          </div>
          <Illustration />
          <div className="mb-2">
            <p className="text-sm italic text-slate-100">“A little progress<br />each day adds up to big results.”</p>
            <span className="mx-auto mt-3 block h-0.5 w-16 rounded bg-orange-500" />
          </div>
        </div>

        {/* right form */}
        <form onSubmit={submit} className="flex flex-1 flex-col justify-center gap-4 p-8 sm:p-12">
          <div className="md:hidden"><Logo size="sm" /></div>
          <div>
            <h1 className="text-4xl font-bold text-[#0f1a45]">{isLogin ? 'Sign in' : 'Create account'}</h1>
            <p className="mt-2 text-slate-500">{isLogin ? 'Welcome back! Please login to your account.' : 'Join TaskPro and start organizing your tasks.'}</p>
          </div>

          {message && !Object.keys(errors).length && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{message}</p>}

          {!isLogin && <Field icon="user" placeholder="Full name" value={form.name} onChange={set('name')} error={errors.name} />}
          <Field icon="mail" type="email" placeholder="Email address" value={form.email} onChange={set('email')} error={errors.email} autoComplete="email" />
          <Field icon="lock" type={show ? 'text' : 'password'} placeholder="Password" value={form.password} onChange={set('password')} error={errors.password}
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            right={<button type="button" onClick={() => setShow(!show)} aria-label="Toggle password visibility" className="text-slate-500 hover:text-slate-800">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={P.eye} />{!show && <path d={P.slash} />}</svg></button>} />

          <button disabled={submitting}
            className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 py-3.5 text-lg font-semibold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60">
            {submitting ? 'Please wait...' : <>{isLogin ? 'Login' : 'Register'}<Icon n="arrow" /></>}
          </button>

          <div className="flex items-center gap-4 text-xs text-slate-500"><span className="h-px flex-1 bg-slate-200" />OR<span className="h-px flex-1 bg-slate-200" /></div>

          <p className="text-center text-sm text-slate-800">
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
            <button type="button" onClick={switchMode} className="font-semibold text-orange-500 hover:underline">{isLogin ? 'Register' : 'Login'}</button>
          </p>
        </form>
      </div>
    </div>
  );
}