import { useState } from 'react';
import { api } from '../api.js';
import { FieldError, inputCls, btnPrimary } from '../ui.jsx';

const labelCls = 'mb-1 block text-sm font-semibold text-slate-800';

export default function TaskModal({ task, categories, onClose, onSaved }) {
  const editing = !!task?.id;
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    category_id: task?.category_id || '',
    status: task?.status || 'pending',
    due_date: task?.due_date || '',
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true); setErrors({}); setMessage('');
    const body = { ...form, description: form.description || null, due_date: form.due_date || null };
    try {
      await api(editing ? `/tasks/${task.id}` : '/tasks', { method: editing ? 'PUT' : 'POST', body });
      onSaved();
    } catch (err) {
      setErrors(err.errors || {});
      setMessage(err.message);
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f1a45]/50 p-4 backdrop-blur-sm">
      <form onSubmit={submit} className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-orange-500">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={editing ? 'M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4 12.5-12.5z' : 'M12 5v14M5 12h14'} />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-slate-900">{editing ? 'Edit Task' : 'Add New Task'}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg px-2 py-1 text-2xl leading-none text-slate-400 hover:bg-slate-100">×</button>
        </div>

        {message && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{message}</p>}

        <div>
          <label className={labelCls}>Title <span className="text-red-500">*</span></label>
          <input className={inputCls} placeholder="e.g. Finish API documentation" value={form.title} onChange={set('title')} />
          <FieldError errors={errors.title} />
        </div>

        <div>
          <label className={labelCls}>Description</label>
          <textarea rows={3} className={inputCls} placeholder="Add some details (optional)" value={form.description} onChange={set('description')} />
          <FieldError errors={errors.description} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Category <span className="text-red-500">*</span></label>
            <select className={inputCls} value={form.category_id} onChange={set('category_id')}>
              <option value="">Select category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <FieldError errors={errors.category_id} />
          </div>
          <div>
            <label className={labelCls}>Status <span className="text-red-500">*</span></label>
            <select className={inputCls} value={form.status} onChange={set('status')}>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
            <FieldError errors={errors.status} />
          </div>
        </div>

        <div>
          <label className={labelCls}>Due date</label>
          <input type="date" className={inputCls} value={form.due_date} onChange={set('due_date')} />
          <FieldError errors={errors.due_date} />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button>
          <button className={btnPrimary} disabled={submitting}>{submitting ? 'Saving...' : editing ? 'Save Changes' : 'Create Task'}</button>
        </div>
      </form>
    </div>
  );
}
