import { useCallback, useEffect, useMemo, useState } from 'react';
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-quartz.css';
import { api } from '../api.js';
import { Spinner, inputCls, btnPrimary } from '../ui.jsx';
import TaskModal from './TaskModal.jsx';
import ProfilePage from './ProfilePage.jsx';

const PAGE_SIZE = 6;

const STATUS = {
  pending: { label: 'Pending', cls: 'bg-blue-100 text-blue-700' },
  in_progress: { label: 'In Progress', cls: 'bg-orange-100 text-orange-700' },
  completed: { label: 'Completed', cls: 'bg-green-100 text-green-700' },
};
const CAT = {
  Work: ['bg-blue-100 text-blue-700', 'border-l-blue-500'],
  Personal: ['bg-amber-100 text-amber-700', 'border-l-amber-400'],
  Urgent: ['bg-purple-100 text-purple-700', 'border-l-purple-500'],
  Learning: ['bg-green-100 text-green-700', 'border-l-green-500'],
};
const catStyle = (n) => CAT[n] || ['bg-slate-100 text-slate-700', 'border-l-slate-400'];
const fmt = (d) => (d ? new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'No due date');

// Shared effects: hover lift for mouse, press feedback for touch
const card = 'rounded-2xl bg-white shadow-md shadow-slate-200/70';
const lift = 'transition duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-300/60';
const press = 'transition duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400';

const P = {
  home: 'M3 12l9-9 9 9M5 10v10h5v-6h4v6h5V10', list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0', out: 'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9',
  search: 'M21 21l-4.3-4.3M11 18a7 7 0 100-14 7 7 0 000 14z', plus: 'M12 5v14M5 12h14',
  edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4 12.5-12.5z', trash: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6',
  cal: 'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4', grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  check: 'M5 13l4 4L19 7', clock: 'M12 7v5l3 2M12 21a9 9 0 100-18 9 9 0 000 18z', play: 'M8 5v14l11-7z', tasks: 'M4 6h16M4 12h16M4 18h10',
};
const Icon = ({ n, c = 'h-5 w-5' }) => (
  <svg className={c} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={P[n]} /></svg>
);

// Status pill is a <select>, so it doubles as the quick status-update action
const StatusPill = ({ task, onStatus, size = 'py-1' }) => (
  <select value={task.status} onChange={(e) => onStatus(task, e.target.value)}
    className={`cursor-pointer rounded-full px-3 text-xs font-medium outline-none transition hover:shadow-md focus-visible:ring-2 focus-visible:ring-orange-400 ${size} ${STATUS[task.status].cls}`}>
    {Object.entries(STATUS).map(([v, s]) => <option key={v} value={v}>{s.label}</option>)}
  </select>
);

const IconBtn = ({ n, onClick, cls, title, size = 'h-11 w-11 sm:h-9 sm:w-9' }) => (
  <button title={title} aria-label={title} onClick={onClick} className={`flex items-center justify-center rounded-lg hover:shadow-md ${press} ${size} ${cls}`}><Icon n={n} c="h-4 w-4" /></button>
);

const TaskCard = ({ t, onStatus, onEdit, onDelete }) => {
  const [tag, border] = catStyle(t.category?.name);
  return (
    <div className={`flex flex-col gap-3 border border-l-4 border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between ${card} ${lift} ${border}`}>
      <div className="min-w-0">
        <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${tag}`}>{t.category?.name}</span>
        <h3 className="mt-1 truncate font-semibold text-slate-900">{t.title}</h3>
        <p className="truncate text-sm text-slate-500">{t.description || 'No description'}</p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600"><Icon n="cal" c="h-4 w-4" />{fmt(t.due_date)}</p>
      </div>
      <div className="flex shrink-0 items-center justify-between gap-3 border-t pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
        <StatusPill task={t} onStatus={onStatus} size="py-2 sm:py-1" />
        <div className="flex gap-2 sm:border-l sm:pl-3">
          <IconBtn n="edit" title="Edit" onClick={() => onEdit(t)} cls="bg-blue-50 text-blue-600 hover:bg-blue-100" />
          <IconBtn n="trash" title="Delete" onClick={() => onDelete(t)} cls="bg-red-50 text-red-500 hover:bg-red-100" />
        </div>
      </div>
    </div>
  );
};

const Stat = ({ icon, color, value, label }) => (
  <div className={`group flex items-center gap-3 p-3 sm:gap-4 sm:p-4 ${card} ${lift}`}>
    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition group-hover:scale-110 sm:h-14 sm:w-14 ${color}`}><Icon n={icon} c="h-6 w-6" /></div>
    <div className="min-w-0"><p className="text-xl font-bold text-slate-900 sm:text-2xl">{value}</p><p className="truncate text-xs text-slate-500 sm:text-sm">{label}</p></div>
  </div>
);

export default function Dashboard({ onLogout }) {
  const [user, setUser] = useState(null);
  const [all, setAll] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ status: '', category_id: '' });
  const [search, setSearch] = useState('');
  const [view, setView] = useState('cards');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(null); // null | {} (new) | task (edit)
  const [screen, setScreen] = useState('dashboard'); // 'dashboard' | 'profile'

  const load = useCallback(async () => {
    setLoading(true); setError('');
    const qs = new URLSearchParams(Object.entries(filters).filter(([, v]) => v)).toString();
    try {
      const [everything, filtered] = await Promise.all([api('/tasks'), qs ? api(`/tasks?${qs}`) : null]);
      setAll(everything.data);
      setTasks((filtered || everything).data);
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }, [filters]);

  useEffect(() => {
    api('/me').then((r) => setUser(r.user)).catch(() => {});
    api('/categories').then((r) => setCategories(r.data)).catch((e) => setError(e.message));
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => setPage(1), [filters, search]);

  const onStatus = async (task, status) => {
    if (status === task.status) return;
    try { await api(`/tasks/${task.id}`, { method: 'PUT', body: { status } }); load(); } catch (e) { setError(e.message); }
  };
  const onDelete = async (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try { await api(`/tasks/${task.id}`, { method: 'DELETE' }); load(); } catch (e) { setError(e.message); }
  };

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? tasks.filter((t) => `${t.title} ${t.description || ''}`.toLowerCase().includes(q)) : tasks;
  }, [tasks, search]);
  const pages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const shown = visible.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const count = (s) => all.filter((t) => t.status === s).length;
  // Don't stay on an empty page after deleting its last task
  useEffect(() => { if (!loading && page > pages) setPage(pages); }, [loading, page, pages]);

  const columnDefs = useMemo(() => [
    { headerName: 'Title', field: 'title', flex: 1.2, minWidth: 160 },
    { headerName: 'Description', field: 'description', flex: 1.5, minWidth: 180,
      valueFormatter: (p) => (p.value ? (p.value.length > 50 ? p.value.slice(0, 50) + '…' : p.value) : '—') },
    { headerName: 'Category', width: 130, valueGetter: (p) => p.data.category?.name,
      cellRenderer: (p) => <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${catStyle(p.value)[0]}`}>{p.value}</span> },
    { headerName: 'Due Date', field: 'due_date', width: 130, valueFormatter: (p) => fmt(p.value) },
    { headerName: 'Status', field: 'status', width: 150, cellRenderer: (p) => <StatusPill task={p.data} onStatus={p.context.onStatus} /> },
    { headerName: 'Actions', width: 130, sortable: false,
      cellRenderer: (p) => (
        <div className="flex h-full items-center gap-2">
          <IconBtn n="edit" title="Edit" size="h-9 w-9" onClick={() => p.context.onEdit(p.data)} cls="bg-blue-50 text-blue-600 hover:bg-blue-100" />
          <IconBtn n="trash" title="Delete" size="h-9 w-9" onClick={() => p.context.onDelete(p.data)} cls="bg-red-50 text-red-500 hover:bg-red-100" />
        </div>) },
  ], []);

  const initials = (user?.name || 'U').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  const goDashboard = () => { setScreen('dashboard'); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const goTasks = () => { setScreen('dashboard'); setTimeout(() => document.getElementById('tasks')?.scrollIntoView({ behavior: 'smooth' }), 50); };
  const items = [
    ['home', 'Dashboard', goDashboard, screen === 'dashboard'],
    ['tasks', 'My Tasks', goTasks, false],
    ['user', 'Profile', () => setScreen('profile'), screen === 'profile'],
    ['out', 'Logout', onLogout, false],
  ];

  return (
    <div className="flex min-h-screen bg-[#f6f7fb]">
      {/* Tablet: icon sidebar. Desktop: full sidebar */}
      <aside className="sticky top-0 hidden h-screen w-20 shrink-0 flex-col justify-between bg-[#0f1a45] p-3 shadow-2xl shadow-slate-900/30 md:flex lg:w-60 lg:p-4">
        <div>
          <div className="mb-8 flex items-center justify-center gap-3 pt-2 lg:justify-start lg:px-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-white shadow-lg shadow-orange-500/40"><Icon n="check" /></div>
            <div className="hidden lg:block"><p className="text-lg font-bold leading-tight text-white">Task<span className="text-orange-400">Pro</span></p><p className="text-xs text-slate-400">Stay Organized</p></div>
          </div>
          <nav className="space-y-2">
            {items.map(([icon, label, onClick, active]) => (
              <button key={label} title={label} aria-label={label} onClick={onClick}
                className={`flex w-full items-center justify-center gap-3 rounded-lg px-3 py-3 text-sm font-medium lg:justify-start lg:px-4 lg:py-2.5 ${press} ${active ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30' : 'text-slate-300 hover:bg-white/10 hover:text-white lg:hover:translate-x-1'}`}>
                <Icon n={icon} /><span className="hidden lg:inline">{label}</span>
              </button>
            ))}
          </nav>
        </div>
        <p className="hidden px-2 pb-4 text-center text-sm text-slate-300 lg:block">Plan • Focus • Achieve<span className="mx-auto mt-2 block h-0.5 w-12 rounded bg-orange-500" /></p>
      </aside>

      {/* Mobile: bottom tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 bg-[#0f1a45] pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgba(15,26,69,0.25)] md:hidden">
        {items.map(([icon, label, onClick, active]) => (
          <button key={label} onClick={onClick} className={`flex min-h-[60px] flex-col items-center justify-center gap-1 text-xs font-medium ${press} ${active ? 'text-orange-400' : 'text-slate-300'}`}>
            <Icon n={icon} />{label}
          </button>
        ))}
      </nav>

      <main className="min-w-0 flex-1 p-3 pb-28 sm:p-5 sm:pb-28 md:pb-5 lg:p-8">
        <header className="mb-6 flex items-center justify-between gap-3">
          <div className="relative w-full max-w-md">
            <span className="absolute left-3 top-3 text-slate-400"><Icon n="search" /></span>
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tasks..."
              className="w-full rounded-xl border-0 bg-white py-3 pl-10 pr-3 text-base shadow-md shadow-slate-200/70 outline-none transition hover:shadow-lg focus:ring-2 focus:ring-orange-300 sm:text-sm" />
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setScreen('profile')} aria-label="Profile" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 hover:scale-105 ${press}`}>{initials}</button>
            <span className="hidden text-sm font-semibold text-slate-800 sm:block">{user?.name}</span>
          </div>
        </header>

        {screen === 'profile' ? <ProfilePage user={user} setUser={setUser} tasks={all} /> : (
        <>
        <div className="mb-6 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <h1 className="break-words text-2xl font-bold text-slate-900 sm:text-3xl">Hello, {user?.name || 'there'}! 👋</h1>
            <p className="mt-1 text-sm text-slate-500 sm:text-base">Here’s your task overview for today.</p>
          </div>
          <p className="hidden max-w-xs rounded-2xl bg-orange-50 px-6 py-4 text-center text-sm italic text-slate-700 shadow-md shadow-orange-100 xl:block">“A little progress each day adds up to big results.”</p>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <Stat icon="tasks" color="bg-blue-100 text-blue-600" value={all.length} label="Total Tasks" />
          <Stat icon="clock" color="bg-orange-100 text-orange-500" value={count('pending')} label="Pending" />
          <Stat icon="play" color="bg-purple-100 text-purple-600" value={count('in_progress')} label="In Progress" />
          <Stat icon="check" color="bg-green-100 text-green-600" value={count('completed')} label="Completed" />
        </div>

        <div className={`mb-6 grid gap-4 p-4 sm:grid-cols-2 xl:flex xl:items-end ${card}`}>
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-800">Filter by Category:</label>
            <select className={`${inputCls} w-full cursor-pointer transition hover:shadow-md xl:min-w-[200px]`} value={filters.category_id} onChange={(e) => setFilters({ ...filters, category_id: e.target.value })}>
              <option value="">All Categories</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-800">Filter by Status:</label>
            <select className={`${inputCls} w-full cursor-pointer transition hover:shadow-md xl:min-w-[200px]`} value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
              <option value="">All Status</option>
              {Object.entries(STATUS).map(([v, s]) => <option key={v} value={v}>{s.label}</option>)}
            </select>
          </div>
          <button className={`${btnPrimary} flex items-center justify-center gap-2 py-3 shadow-lg shadow-orange-500/30 hover:-translate-y-0.5 hover:shadow-xl sm:col-span-2 xl:ml-auto ${press}`} onClick={() => setModal({})}><Icon n="plus" c="h-4 w-4" />Add New Task</button>
        </div>

        {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 shadow-sm">{error}</p>}

        <section id="tasks" className={`scroll-mt-4 p-3 sm:p-4 ${card}`}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-3 text-lg font-bold text-slate-900 sm:text-xl"><span className="text-orange-500"><Icon n="list" c="h-6 w-6" /></span>My Tasks</h2>
            <div className="flex overflow-hidden rounded-lg bg-slate-100 shadow-inner">
              {[['cards', 'grid'], ['list', 'list']].map(([v, ic]) => (
                <button key={v} title={v === 'cards' ? 'Card view' : 'List view (AG Grid)'} onClick={() => setView(v)}
                  className={`px-4 py-3 sm:px-3 sm:py-2 ${press} ${view === v ? 'bg-[#0f1a45] text-white shadow-md' : 'text-slate-500 hover:bg-slate-200'}`}><Icon n={ic} /></button>
              ))}
            </div>
          </div>

          {loading ? <Spinner /> : visible.length === 0 ? (
            <p className="py-16 text-center text-slate-500">No tasks match the selected filters.</p>
          ) : view === 'cards' ? (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {shown.map((t) => <TaskCard key={t.id} t={t} onStatus={onStatus} onEdit={setModal} onDelete={onDelete} />)}
            </div>
          ) : (
            <div className="ag-theme-quartz w-full">
              <AgGridReact rowData={shown} columnDefs={columnDefs} domLayout="autoHeight" rowHeight={56}
                context={{ onStatus, onEdit: setModal, onDelete }} defaultColDef={{ sortable: true, resizable: true }}
                getRowId={(p) => String(p.data.id)} />
            </div>
          )}

          {!loading && visible.length > 0 && (
            <div className="mt-4 flex flex-col items-center gap-3 text-sm sm:flex-row sm:justify-between">
              <p className="font-medium text-slate-800">Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, visible.length)} of {visible.length} tasks</p>
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button disabled={page === 1} onClick={() => setPage(page - 1)} className={`h-10 w-10 rounded-lg bg-slate-100 hover:bg-slate-200 hover:shadow-md disabled:pointer-events-none disabled:opacity-40 ${press}`}>‹</button>
                {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                  <button key={n} onClick={() => setPage(n)} className={`h-10 w-10 rounded-lg hover:shadow-md ${press} ${n === page ? 'bg-[#0f1a45] text-white shadow-md' : 'bg-slate-100 hover:bg-slate-200'}`}>{n}</button>
                ))}
                <button disabled={page === pages} onClick={() => setPage(page + 1)} className={`h-10 w-10 rounded-lg bg-slate-100 hover:bg-slate-200 hover:shadow-md disabled:pointer-events-none disabled:opacity-40 ${press}`}>›</button>
              </div>
            </div>
          )}
        </section>
        </>
        )}
      </main>

      {modal && <TaskModal task={modal} categories={categories} onClose={() => setModal(null)} onSaved={() => { setModal(null); load(); }} />}
    </div>
  );
}