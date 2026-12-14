import { useState } from 'react';
import { api } from '../api.js';
import { FieldError, inputCls, btnPrimary } from '../ui.jsx';

const P = {
  mail: 'M3 5h18v14H3zM3 7l9 7 9-7', cal: 'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4', edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4 12.5-12.5z',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0', pin: 'M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11zM12 12a2 2 0 100-4 2 2 0 000 4z',
  cap: 'M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5', heart: 'M12 21s-8-5.3-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 5.7-8 11-8 11z',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z', bell: 'M6 8a6 6 0 1112 0c0 7 3 8 3 8H3s3-1 3-8M10 21h4',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', trash: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6', chev: 'M9 6l6 6-6 6',
  check: 'M5 13l4 4L19 7', plus: 'M12 5v14M5 12h14', login: 'M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3',
  chart: 'M4 20V10M10 20V4M16 20v-8M22 20H2', gear: 'M4 6h16M4 12h16M4 18h16M8 4v4M16 10v4M10 16v4',
  tasks: 'M4 6h16M4 12h16M4 18h10', clock: 'M12 7v5l3 2M12 21a9 9 0 100-18 9 9 0 000 18z', play: 'M8 5v14l11-7z',
};
const Icon = ({ n, c = 'h-5 w-5' }) => (
  <svg className={c} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={P[n]} /></svg>
);

const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'} ago`;
const ago = (d) => {
  const s = (Date.now() - new Date(d)) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return plural(Math.floor(s / 60), 'minute');
  if (s < 86400) return plural(Math.floor(s / 3600), 'hour');
  return plural(Math.floor(s / 86400), 'day');
};
const joined = (d) => (d ? new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '—');
const labelCls = 'mb-1 block text-sm font-semibold text-slate-800';

// Shared effects: shadow on cards, press feedback for touch
const card = 'rounded-2xl bg-white shadow-md shadow-slate-200/70 transition duration-200 hover:shadow-xl hover:shadow-slate-300/60';
const press = 'transition duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400';
const cancelCls = `min-h-[44px] rounded-lg border border-slate-300 px-5 py-2 text-sm hover:bg-slate-50 hover:shadow-md ${press}`;
const primary = `${btnPrimary} min-h-[44px] hover:shadow-lg hover:shadow-orange-500/30 ${press}`;
const actions = 'flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end';
const rowBtn = `group flex min-h-[52px] w-full items-center justify-between rounded-lg px-2 py-3 text-left hover:shadow-md ${press}`;

const Card = ({ icon, title, action, children }) => (
  <section className={`min-w-0 p-4 sm:p-5 ${card}`}>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h2 className="flex items-center gap-3 text-lg font-bold text-slate-900 sm:text-xl"><span className="text-orange-500"><Icon n={icon} c="h-6 w-6" /></span>{title}</h2>
      {action}
    </div>
    {children}
  </section>
);

const Stat = ({ icon, color, value, label }) => (
  <div className={`group flex items-center gap-3 p-3 hover:-translate-y-1 sm:gap-4 sm:p-4 ${card}`}>
    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition group-hover:scale-110 sm:h-14 sm:w-14 ${color}`}><Icon n={icon} c="h-6 w-6" /></div>
    <div className="min-w-0"><p className="text-xl font-bold text-slate-900 sm:text-2xl">{value}</p><p className="truncate text-xs text-slate-500 sm:text-sm">{label}</p></div>
  </div>
);

// Bottom sheet on mobile, centered dialog on larger screens
const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#0f1a45]/50 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
    <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-2xl sm:p-6" onClick={(e) => e.stopPropagation()}>
      <h2 className="mb-4 text-xl font-bold text-slate-900">{title}</h2>
      {children}
    </div>
  </div>
);

function PasswordForm({ onClose }) {
  const [f, setF] = useState({ current_password: '', password: '', password_confirmation: '' });
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErrors({}); setMsg('');
    try { await api('/profile/password', { method: 'PUT', body: f }); setDone(true); }
    catch (err) { setErrors(err.errors || {}); setMsg(err.message); }
    finally { setBusy(false); }
  };

  if (done) return (<><p className="text-sm text-green-700">Password changed successfully.</p><button className={`${primary} mt-4 w-full`} onClick={onClose}>Close</button></>);
  return (
    <form onSubmit={submit} className="space-y-3">
      {msg && !Object.keys(errors).length && <p className="text-sm text-red-600">{msg}</p>}
      {[['current_password', 'Current password'], ['password', 'New password'], ['password_confirmation', 'Confirm new password']].map(([k, l]) => (
        <div key={k}>
          <label className={labelCls}>{l}</label>
          <input type="password" className={`${inputCls} w-full`} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
          <FieldError errors={errors[k]} />
        </div>
      ))}
      <div className={actions}>
        <button type="button" onClick={onClose} className={cancelCls}>Cancel</button>
        <button className={primary} disabled={busy}>{busy ? 'Saving...' : 'Change Password'}</button>
      </div>
    </form>
  );
}

function DeleteForm({ onClose }) {
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErrors({});
    try {
      await api('/profile', { method: 'DELETE', body: { password } });
      localStorage.removeItem('token');
      window.dispatchEvent(new Event('unauthenticated'));
    } catch (err) { setErrors(err.errors || { password: [err.message] }); setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <p className="text-sm text-slate-600">This permanently deletes your account. Enter your password to confirm.</p>
      <div>
        <input type="password" className={`${inputCls} w-full`} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <FieldError errors={errors.password} />
      </div>
      <div className={actions}>
        <button type="button" onClick={onClose} className={cancelCls}>Cancel</button>
        <button className={`min-h-[44px] rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 hover:shadow-lg hover:shadow-red-500/30 disabled:opacity-50 ${press}`} disabled={busy}>{busy ? 'Deleting...' : 'Delete Account'}</button>
      </div>
    </form>
  );
}

export default function ProfilePage({ user, setUser, tasks }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [dialog, setDialog] = useState(null); // 'password' | 'delete'
  const [notif, setNotif] = useState(() => { try { return localStorage.getItem('notif') !== 'off'; } catch { return true; } });

  if (!user) return null;
  const initials = (user.name || 'U').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const count = (s) => tasks.filter((t) => t.status === s).length;

  const startEdit = () => {
    setForm({ name: user.name || '', email: user.email || '', tagline: user.tagline || '', education: user.education || '', location: user.location || '', interests: (user.interests || []).join(', ') });
    setErrors({}); setMsg(''); setNotice(''); setEditing(true);
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault(); setBusy(true); setErrors({}); setMsg('');
    const body = { ...form, interests: form.interests.split(',').map((s) => s.trim()).filter(Boolean) };
    try {
      const res = await api('/profile', { method: 'PUT', body });
      setUser(res.user); setEditing(false); setNotice('Profile updated successfully.');
    } catch (err) { setErrors(err.errors || {}); setMsg(err.message); }
    finally { setBusy(false); }
  };

  const toggleNotif = () => { const v = !notif; setNotif(v); try { localStorage.setItem('notif', v ? 'on' : 'off'); } catch {} };

  const activity = [...tasks].sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at)).slice(0, 4).map((t) => {
    const type = t.status === 'completed' ? 'done' : t.created_at === t.updated_at ? 'new' : 'edit';
    return { type, time: t.updated_at, text: type === 'done' ? `Task “${t.title}” completed` : type === 'new' ? `New task “${t.title}” created` : `Task “${t.title}” updated` };
  });
  if (user.created_at) activity.push({ type: 'login', time: user.created_at, text: 'Account created' });
  const actStyle = { done: ['check', 'bg-green-100 text-green-600'], new: ['plus', 'bg-blue-100 text-blue-600'], edit: ['edit', 'bg-orange-100 text-orange-500'], login: ['login', 'bg-purple-100 text-purple-600'] };

  const rows = [['user', 'Name', user.name], ['mail', 'Email', user.email], ['cal', 'Member Since', joined(user.created_at)], ['cap', 'Education', user.education || '—'], ['pin', 'Location', user.location || '—']];
  const interestsErr = Object.entries(errors).find(([k]) => k.startsWith('interests'))?.[1];

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col items-center gap-4 rounded-2xl bg-gradient-to-r from-orange-100 via-orange-50 to-blue-100 p-5 text-center shadow-lg shadow-slate-200/80 sm:flex-row sm:gap-6 sm:p-6 sm:text-left">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-blue-600 text-3xl font-bold text-white shadow-xl shadow-blue-600/30 ring-4 ring-white transition hover:scale-105 sm:h-28 sm:w-28 sm:text-4xl">{initials}</div>
        <div className="min-w-0 max-w-full">
          <h1 className="flex items-center justify-center gap-2 text-2xl font-bold text-slate-900 sm:justify-start sm:text-3xl"><span className="min-w-0 break-words">{user.name}</span>
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-500 text-white"><Icon n="check" c="h-4 w-4" /></span></h1>
          <p className="mt-1 flex items-center justify-center gap-2 text-base text-slate-800 sm:justify-start sm:text-lg">{user.tagline || 'Add a tagline in Edit Profile'}{user.tagline && <Icon n="heart" c="h-5 w-5 shrink-0" />}</p>
          <div className="mt-3 flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm text-slate-700 sm:justify-start">
            <span className="flex min-w-0 items-center gap-2 break-all"><Icon n="mail" c="h-4 w-4 shrink-0" />{user.email}</span>
            <span className="flex items-center gap-2"><Icon n="cal" c="h-4 w-4" />Joined: {joined(user.created_at)}</span>
          </div>
        </div>
        <p className="ml-auto hidden max-w-xs text-center italic text-slate-700 xl:block">“A little progress each day adds up to big results.”</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Stat icon="tasks" color="bg-blue-100 text-blue-600" value={tasks.length} label="Total Tasks" />
        <Stat icon="clock" color="bg-orange-100 text-orange-500" value={count('pending')} label="Pending" />
        <Stat icon="play" color="bg-purple-100 text-purple-600" value={count('in_progress')} label="In Progress" />
        <Stat icon="check" color="bg-green-100 text-green-600" value={count('completed')} label="Completed" />
      </div>

      <div className="grid gap-4 sm:gap-6 xl:grid-cols-2">
        <Card icon="user" title="About Me" action={!editing && (
          <button onClick={startEdit} className={`flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium shadow-sm hover:-translate-y-0.5 hover:bg-slate-50 hover:shadow-md ${press}`}><Icon n="edit" c="h-4 w-4" />Edit Profile</button>)}>
          {notice && <p className="mb-3 rounded-lg bg-green-50 p-3 text-sm text-green-700">{notice}</p>}
          {editing ? (
            <form onSubmit={save} className="space-y-3">
              {msg && !Object.keys(errors).length && <p className="text-sm text-red-600">{msg}</p>}
              {[['name', 'Name'], ['email', 'Email'], ['tagline', 'Tagline'], ['education', 'Education'], ['location', 'Location']].map(([k, l]) => (
                <div key={k}><label className={labelCls}>{l}</label><input className={`${inputCls} w-full`} value={form[k]} onChange={set(k)} /><FieldError errors={errors[k]} /></div>
              ))}
              <div><label className={labelCls}>Interests (comma separated)</label><input className={`${inputCls} w-full`} value={form.interests} onChange={set('interests')} placeholder="Studying, Technology" /><FieldError errors={interestsErr} /></div>
              <div className={actions}>
                <button type="button" onClick={() => setEditing(false)} className={cancelCls}>Cancel</button>
                <button className={primary} disabled={busy}>{busy ? 'Saving...' : 'Save Changes'}</button>
              </div>
            </form>
          ) : (
            <>
              <dl className="space-y-1">
                {rows.map(([ic, l, v]) => (
                  <div key={l} className="flex items-start gap-3 rounded-lg p-2 text-slate-800 transition hover:bg-slate-50 hover:shadow-sm">
                    <span className="shrink-0 text-slate-500"><Icon n={ic} /></span>
                    <div className="flex min-w-0 flex-1 flex-col sm:flex-row sm:gap-3"><dt className="shrink-0 text-sm text-slate-500 sm:w-36 sm:text-base">{l}</dt><dd className="min-w-0 break-words font-medium">{v}</dd></div>
                  </div>
                ))}
              </dl>
              <hr className="my-5" />
              <h3 className="mb-3 flex items-center gap-2 font-bold text-slate-900"><span className="text-red-500"><Icon n="heart" c="h-5 w-5" /></span>My Interests</h3>
              <div className="flex flex-wrap gap-2">
                {user.interests?.length ? user.interests.map((i) => <span key={i} className="rounded-full bg-blue-50 px-4 py-1.5 text-sm text-blue-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-100 hover:shadow-md">{i}</span>) : <p className="text-sm text-slate-500">No interests added yet.</p>}
              </div>
              <p className="mt-5 flex items-center gap-3 rounded-xl bg-orange-50 p-4 italic text-slate-800 shadow-sm"><span className="shrink-0 text-orange-500"><Icon n="star" c="h-6 w-6" /></span>Keep going! You’re doing great! 😊</p>
            </>
          )}
        </Card>

        <div className="min-w-0 space-y-4 sm:space-y-6">
          <Card icon="chart" title="My Activity">
            <ul className="space-y-1">
              {activity.map((a, i) => (
                <li key={i} className="flex items-start gap-3 rounded-lg p-2 transition hover:bg-slate-50 hover:shadow-sm">
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full shadow-sm ${actStyle[a.type][1]}`}><Icon n={actStyle[a.type][0]} c="h-4 w-4" /></span>
                  <div className="min-w-0"><p className="break-words text-slate-900">{a.text}</p><p className="text-sm text-slate-500">{ago(a.time)}</p></div>
                </li>
              ))}
              {!activity.length && <p className="text-sm text-slate-500">No activity yet.</p>}
            </ul>
          </Card>

          <Card icon="gear" title="Account Settings">
            <div className="divide-y">
              <div className="flex min-h-[52px] items-center justify-between gap-3 px-2 py-3">
                <span className="flex items-center gap-3"><Icon n="bell" c="h-5 w-5 shrink-0 text-slate-600" />Notification Preferences</span>
                <button type="button" role="switch" aria-checked={notif} aria-label="Notifications" onClick={toggleNotif} className={`flex h-11 shrink-0 items-center rounded-full ${press}`}>
                  <span className={`block h-6 w-11 rounded-full p-0.5 shadow-inner transition hover:shadow-md ${notif ? 'bg-orange-500' : 'bg-slate-300'}`}>
                    <span className={`block h-5 w-5 rounded-full bg-white shadow transition ${notif ? 'translate-x-5' : ''}`} />
                  </span>
                </button>
              </div>
              <button onClick={() => setDialog('password')} className={`${rowBtn} hover:bg-orange-50 hover:text-orange-600`}>
                <span className="flex items-center gap-3"><Icon n="shield" c="h-5 w-5 text-slate-600" />Change Password</span><Icon n="chev" c="h-4 w-4 transition group-hover:translate-x-1" /></button>
              <button onClick={() => setDialog('delete')} className={`${rowBtn} text-red-600 hover:bg-red-50`}>
                <span className="flex items-center gap-3"><Icon n="trash" c="h-5 w-5" />Delete Account</span><Icon n="chev" c="h-4 w-4 transition group-hover:translate-x-1" /></button>
            </div>
          </Card>
        </div>
      </div>

      {dialog === 'password' && <Modal title="Change Password" onClose={() => setDialog(null)}><PasswordForm onClose={() => setDialog(null)} /></Modal>}
      {dialog === 'delete' && <Modal title="Delete Account" onClose={() => setDialog(null)}><DeleteForm onClose={() => setDialog(null)} /></Modal>}
    </div>
  );
}