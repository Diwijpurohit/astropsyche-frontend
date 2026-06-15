import React, { useEffect, useState, useCallback } from 'react';
import {
  Plus, X, Bell, CheckCircle, Clock, Trash2, Send,
  Star, Gem, Calendar, Flame
} from 'lucide-react';
import { format, isToday, isTomorrow, isPast, isThisWeek } from 'date-fns';
import api from '../lib/api';
import toast from 'react-hot-toast';

interface FollowUp {
  id: string; client_id: string; client_name: string; client_phone: string; client_email: string;
  type: string; title: string; description: string; due_date: string;
  status: string; notification_sent: number; created_at: string;
}
interface Client { id: string; name: string; }

const typeIcons: Record<string, React.ReactNode> = {
  transit: <Star size={14} className="text-yellow-400" fill="currentColor" />,
  annual: <Calendar size={14} className="text-blue-400" />,
  gemstone: <Gem size={14} className="text-purple-400" />,
  pooja: <Flame size={14} className="text-orange-400" />,
};

const typeLabels: Record<string, string> = {
  transit: 'Planetary Transit',
  annual: 'Annual Reading',
  gemstone: 'Gemstone Follow-up',
  pooja: 'Pooja Date',
};

const typeColors: Record<string, string> = {
  transit: 'bg-yellow-900/30 text-yellow-400 border-yellow-800/30',
  annual: 'bg-blue-900/30 text-blue-400 border-blue-800/30',
  gemstone: 'bg-purple-900/30 text-purple-400 border-purple-800/30',
  pooja: 'bg-orange-900/30 text-orange-400 border-orange-800/30',
};

const dateFilter = ['all', 'overdue', 'today', 'week'];

export default function FollowUps() {
  const [followups, setFollowups] = useState<FollowUp[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [dateFilterVal, setDateFilterVal] = useState('all');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    client_id: '', type: 'transit', title: '',
    description: '', due_date: format(new Date(), 'yyyy-MM-dd')
  });

  const fetchFollowUps = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (statusFilter) params.status = statusFilter;
      const res = await api.get('/followups', { params });
      setFollowups(res.data || []);
    } catch {
      toast.error('Failed to load follow-ups');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  const fetchClients = async () => {
    try {
      const res = await api.get('/clients?limit=100');
      setClients(res.data.clients || []);
    } catch {}
  };

  useEffect(() => { fetchFollowUps(); }, [fetchFollowUps]);
  useEffect(() => { fetchClients(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.client_id || !form.title || !form.due_date) {
      toast.error('Client, title and due date are required');
      return;
    }
    setSaving(true);
    try {
      await api.post('/followups', form);
      toast.success('Follow-up added!');
      setShowModal(false);
      resetForm();
      fetchFollowUps();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to add follow-up');
    } finally {
      setSaving(false);
    }
  };

  const handleMarkComplete = async (f: FollowUp) => {
    try {
      await api.put(`/followups/${f.id}`, { ...f, status: 'completed' });
      toast.success('Marked as completed!');
      fetchFollowUps();
    } catch {
      toast.error('Failed to update');
    }
  };

  const handleSendNotification = async (id: string) => {
    try {
      const res = await api.post(`/followups/${id}/send-notification`);
      toast.success(res.data.message);
      fetchFollowUps();
    } catch {
      toast.error('Failed to send notification');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this follow-up?')) return;
    try {
      await api.delete(`/followups/${id}`);
      toast.success('Deleted');
      fetchFollowUps();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const resetForm = () => setForm({
    client_id: '', type: 'transit', title: '',
    description: '', due_date: format(new Date(), 'yyyy-MM-dd')
  });

  const getDateLabel = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00');
    if (isToday(d)) return { label: 'Today', color: 'text-orange-400' };
    if (isTomorrow(d)) return { label: 'Tomorrow', color: 'text-yellow-400' };
    if (isPast(d)) return { label: 'Overdue', color: 'text-red-400' };
    if (isThisWeek(d)) return { label: format(d, 'EEEE'), color: 'text-green-400' };
    return { label: format(d, 'MMM d, yyyy'), color: 'text-purple-400' };
  };

  const filteredFollowups = followups.filter(f => {
    const d = new Date(f.due_date + 'T00:00:00');
    if (dateFilterVal === 'overdue') return isPast(d) && !isToday(d);
    if (dateFilterVal === 'today') return isToday(d);
    if (dateFilterVal === 'week') return isThisWeek(d);
    return true;
  });

  const overdueCount = followups.filter(f => isPast(new Date(f.due_date + 'T00:00:00')) && !isToday(new Date(f.due_date + 'T00:00:00'))).length;
  const todayCount = followups.filter(f => isToday(new Date(f.due_date + 'T00:00:00'))).length;
  const weekCount = followups.filter(f => isThisWeek(new Date(f.due_date + 'T00:00:00'))).length;

  return (
    <div className="space-y-5 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-purple-100">Follow-up Management</h2>
          <p className="text-sm text-purple-500">{followups.length} active follow-ups</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-medium rounded-lg transition-all"
        >
          <Plus size={16} />Add Follow-up
        </button>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Overdue', count: overdueCount, color: 'text-red-400', bg: 'bg-red-900/20 border-red-800/20', filter: 'overdue' },
          { label: 'Today', count: todayCount, color: 'text-orange-400', bg: 'bg-orange-900/20 border-orange-800/20', filter: 'today' },
          { label: 'This Week', count: weekCount, color: 'text-yellow-400', bg: 'bg-yellow-900/20 border-yellow-800/20', filter: 'week' },
          { label: 'Total', count: followups.length, color: 'text-purple-400', bg: 'bg-purple-900/20 border-purple-800/20', filter: 'all' },
        ].map(s => (
          <div
            key={s.filter}
            onClick={() => setDateFilterVal(s.filter)}
            className={`cosmic-card p-3 text-center cursor-pointer transition-all ${s.bg} ${dateFilterVal === s.filter ? 'ring-1 ring-purple-500/50' : ''}`}
          >
            <p className={`text-2xl font-bold ${s.color}`}>{s.count}</p>
            <p className="text-xs text-purple-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="flex gap-2">
          {[
            { label: 'Pending', value: 'pending' },
            { label: 'Completed', value: 'completed' },
            { label: 'All', value: '' },
          ].map(f => (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                statusFilter === f.value
                  ? 'bg-purple-700/50 text-purple-100 border-purple-600/50'
                  : 'text-purple-500 border-purple-800/40 hover:text-purple-300'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Follow-up cards */}
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-2 border-purple-600/30 border-t-purple-500 rounded-full animate-spin" />
        </div>
      ) : filteredFollowups.length === 0 ? (
        <div className="cosmic-card p-12 text-center">
          <Bell size={40} className="text-purple-600 mx-auto mb-3" />
          <p className="text-purple-300">No follow-ups found</p>
          {statusFilter === 'pending' && (
            <p className="text-purple-500 text-sm mt-1">All caught up! ✨</p>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredFollowups.map(f => {
            const dateInfo = getDateLabel(f.due_date);
            const isOverdue = isPast(new Date(f.due_date + 'T00:00:00')) && !isToday(new Date(f.due_date + 'T00:00:00'));
            return (
              <div
                key={f.id}
                className={`cosmic-card p-4 transition-all ${
                  f.status === 'completed' ? 'opacity-60' :
                  isOverdue ? 'border-red-800/40 bg-red-900/5' : ''
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                    f.status === 'completed' ? 'bg-green-900/40' :
                    isOverdue ? 'bg-red-900/40' :
                    isToday(new Date(f.due_date + 'T00:00:00')) ? 'bg-orange-900/40' :
                    'bg-purple-900/40'
                  }`}>
                    {f.status === 'completed' ? <CheckCircle size={18} className="text-green-400" /> : (typeIcons[f.type] || <Bell size={18} className="text-purple-400" />)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className={`font-medium ${f.status === 'completed' ? 'line-through text-purple-500' : 'text-purple-100'}`}>
                        {f.title}
                      </h3>
                      <span className={`text-xs badge border ${typeColors[f.type] || 'bg-gray-900/40 text-gray-400 border-gray-700'}`}>
                        {typeIcons[f.type]}
                        <span className="ml-1">{typeLabels[f.type] || f.type}</span>
                      </span>
                    </div>
                    <p className="text-sm text-purple-400">Client: {f.client_name}</p>
                    {f.description && <p className="text-xs text-purple-500 mt-1">{f.description}</p>}
                    {f.client_phone && <p className="text-xs text-purple-600 mt-0.5">{f.client_phone}</p>}
                  </div>

                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <div className="flex items-center gap-1.5">
                      <Clock size={12} className={dateInfo.color} />
                      <span className={`text-xs font-medium ${dateInfo.color}`}>{dateInfo.label}</span>
                    </div>
                    {f.status !== 'completed' && (
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => handleMarkComplete(f)}
                          className="flex items-center gap-1 px-2 py-1.5 text-xs bg-green-900/30 text-green-400 border border-green-800/30 rounded-lg hover:bg-green-900/50 transition-colors"
                        >
                          <CheckCircle size={11} />Done
                        </button>
                        <button
                          onClick={() => handleSendNotification(f.id)}
                          disabled={!!f.notification_sent}
                          className="flex items-center gap-1 px-2 py-1.5 text-xs bg-blue-900/30 text-blue-400 border border-blue-800/30 rounded-lg hover:bg-blue-900/50 transition-colors disabled:opacity-50"
                          title={f.notification_sent ? 'Notification sent' : 'Send notification'}
                        >
                          <Send size={11} />{f.notification_sent ? '✓' : 'Notify'}
                        </button>
                        <button
                          onClick={() => handleDelete(f.id)}
                          className="px-2 py-1.5 text-xs text-red-400 border border-red-800/30 rounded-lg hover:bg-red-900/20 transition-colors"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Follow-up Modal */}
      {showModal && (
        <div className="fixed inset-0 modal-backdrop z-50 flex items-center justify-center p-4">
          <div className="bg-[#1a1040] border border-purple-700/50 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-purple-100 font-cinzel">Add Follow-up</h3>
              <button onClick={() => { setShowModal(false); resetForm(); }} className="text-purple-500 hover:text-purple-300">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-purple-300 mb-1">Client *</label>
                <select value={form.client_id} onChange={e => setForm({ ...form, client_id: e.target.value })} className="cosmic-input" required>
                  <option value="">Select client...</option>
                  {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-purple-300 mb-1">Type</label>
                <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="cosmic-input">
                  <option value="transit">Planetary Transit</option>
                  <option value="annual">Annual Reading</option>
                  <option value="gemstone">Gemstone Follow-up</option>
                  <option value="pooja">Pooja Date</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-purple-300 mb-1">Title *</label>
                <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="cosmic-input" placeholder="e.g., Saturn Transit Follow-up" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-purple-300 mb-1">Due Date *</label>
                <input type="date" value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })} className="cosmic-input" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-purple-300 mb-1">Description</label>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="cosmic-input resize-none" rows={3} placeholder="Details about this follow-up..." />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowModal(false); resetForm(); }} className="flex-1 py-2.5 border border-purple-700/50 text-purple-300 rounded-lg hover:bg-purple-900/20 transition-colors text-sm">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2">
                  {saving ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Saving...</> : 'Add Follow-up'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
