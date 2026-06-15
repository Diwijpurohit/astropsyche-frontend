import React, { useEffect, useState, useCallback } from 'react';
import {
  Calendar, List, Plus, X, Send, Clock, MapPin, Monitor,
  ChevronLeft, ChevronRight, Trash2, CheckCircle
} from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isToday } from 'date-fns';
import api from '../lib/api';
import toast from 'react-hot-toast';

interface Appointment {
  id: string; client_id: string; client_name: string; client_phone: string; client_email: string;
  title: string; date: string; time: string; duration: number; type: string; status: string;
  notes: string; reminder_sent: number;
}
interface Client { id: string; name: string; }

const statusColors: Record<string, string> = {
  scheduled: 'bg-blue-900/40 text-blue-400 border-blue-800/30',
  completed: 'bg-green-900/40 text-green-400 border-green-800/30',
  cancelled: 'bg-red-900/40 text-red-400 border-red-800/30',
  rescheduled: 'bg-yellow-900/40 text-yellow-400 border-yellow-800/30',
};

export default function Appointments() {
  const [view, setView] = useState<'calendar' | 'list'>('list');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [form, setForm] = useState({
    client_id: '', title: '', date: format(new Date(), 'yyyy-MM-dd'),
    time: '10:00', duration: 60, type: 'online', notes: ''
  });
  const [saving, setSaving] = useState(false);

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const month = String(currentDate.getMonth() + 1);
      const year = String(currentDate.getFullYear());
      const params: Record<string, string> = { month, year };
      if (statusFilter) params.status = statusFilter;
      const res = await api.get('/appointments', { params });
      setAppointments(res.data || []);
    } catch {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  }, [currentDate, statusFilter]);

  const fetchClients = async () => {
    try {
      const res = await api.get('/clients?limit=100');
      setClients(res.data.clients || []);
    } catch {}
  };

  useEffect(() => { fetchAppointments(); }, [fetchAppointments]);
  useEffect(() => { fetchClients(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.client_id) { toast.error('Please select a client'); return; }
    setSaving(true);
    try {
      await api.post('/appointments', form);
      toast.success('Appointment booked!');
      setShowModal(false);
      resetForm();
      fetchAppointments();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to book appointment');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    const appt = appointments.find(a => a.id === id);
    if (!appt) return;
    try {
      await api.put(`/appointments/${id}`, { ...appt, status });
      toast.success('Status updated');
      fetchAppointments();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleSendReminder = async (id: string) => {
    try {
      const res = await api.post(`/appointments/${id}/send-reminder`);
      toast.success(res.data.message);
      fetchAppointments();
    } catch {
      toast.error('Failed to send reminder');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this appointment?')) return;
    try {
      await api.delete(`/appointments/${id}`);
      toast.success('Appointment deleted');
      fetchAppointments();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const resetForm = () => setForm({
    client_id: '', title: '', date: format(new Date(), 'yyyy-MM-dd'),
    time: '10:00', duration: 60, type: 'online', notes: ''
  });

  // Calendar helpers
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calDays = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startOffset = getDay(monthStart);

  const apptsByDate = appointments.reduce((acc, appt) => {
    if (!acc[appt.date]) acc[appt.date] = [];
    acc[appt.date].push(appt);
    return acc;
  }, {} as Record<string, Appointment[]>);

  return (
    <div className="space-y-5 fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-purple-100">Appointments</h2>
          <p className="text-sm text-purple-500">{appointments.length} appointments this month</p>
        </div>
        <div className="flex items-center gap-3">
          {/* View toggle */}
          <div className="flex bg-[#1e1040] border border-purple-800/40 rounded-lg p-1">
            <button
              onClick={() => setView('list')}
              className={`px-3 py-1.5 rounded text-sm flex items-center gap-1.5 transition-colors ${view === 'list' ? 'bg-purple-700/50 text-purple-100' : 'text-purple-500 hover:text-purple-300'}`}
            >
              <List size={14} />List
            </button>
            <button
              onClick={() => setView('calendar')}
              className={`px-3 py-1.5 rounded text-sm flex items-center gap-1.5 transition-colors ${view === 'calendar' ? 'bg-purple-700/50 text-purple-100' : 'text-purple-500 hover:text-purple-300'}`}
            >
              <Calendar size={14} />Calendar
            </button>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-medium rounded-lg transition-all"
          >
            <Plus size={16} />Book Appointment
          </button>
        </div>
      </div>

      {/* Month navigation */}
      <div className="flex items-center gap-4">
        <button onClick={() => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() - 1, 1))} className="p-2 text-purple-400 hover:text-purple-200 border border-purple-800/40 rounded-lg transition-colors">
          <ChevronLeft size={16} />
        </button>
        <span className="text-purple-200 font-medium min-w-[160px] text-center font-cinzel">
          {format(currentDate, 'MMMM yyyy')}
        </span>
        <button onClick={() => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() + 1, 1))} className="p-2 text-purple-400 hover:text-purple-200 border border-purple-800/40 rounded-lg transition-colors">
          <ChevronRight size={16} />
        </button>
        <div className="flex gap-2 ml-auto flex-wrap">
          {['', 'scheduled', 'completed', 'cancelled'].map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 text-xs rounded-lg border transition-colors ${
                statusFilter === s
                  ? 'bg-purple-700/50 text-purple-100 border-purple-600/50'
                  : 'text-purple-500 border-purple-800/40 hover:text-purple-300 hover:border-purple-700/50'
              }`}
            >
              {s ? s.charAt(0).toUpperCase() + s.slice(1) : 'All'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-2 border-purple-600/30 border-t-purple-500 rounded-full animate-spin" />
        </div>
      ) : view === 'calendar' ? (
        /* Calendar view */
        <div className="cosmic-card p-4">
          <div className="grid grid-cols-7 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
              <div key={d} className="text-center text-xs font-medium text-purple-500 py-2">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: startOffset }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {calDays.map(day => {
              const dateStr = format(day, 'yyyy-MM-dd');
              const dayAppts = apptsByDate[dateStr] || [];
              const today = isToday(day);
              return (
                <div
                  key={dateStr}
                  className={`min-h-[80px] rounded-lg p-1.5 border transition-colors ${
                    today ? 'bg-purple-900/40 border-purple-600/50' : 'bg-purple-900/10 border-purple-900/20 hover:bg-purple-900/20'
                  }`}
                >
                  <p className={`text-xs font-medium mb-1 ${today ? 'text-purple-200' : 'text-purple-500'}`}>
                    {format(day, 'd')}
                  </p>
                  {dayAppts.slice(0, 3).map(appt => (
                    <div key={appt.id} className={`text-[10px] px-1 py-0.5 rounded mb-0.5 truncate ${
                      appt.status === 'completed' ? 'bg-green-900/60 text-green-300' :
                      appt.status === 'cancelled' ? 'bg-red-900/60 text-red-300' :
                      'bg-blue-900/60 text-blue-300'
                    }`}>
                      {appt.time} {appt.client_name.split(' ')[0]}
                    </div>
                  ))}
                  {dayAppts.length > 3 && (
                    <p className="text-[10px] text-purple-600">+{dayAppts.length - 3} more</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* List view */
        <div className="space-y-3">
          {appointments.length === 0 ? (
            <div className="cosmic-card p-12 text-center">
              <Calendar size={40} className="text-purple-600 mx-auto mb-3" />
              <p className="text-purple-300">No appointments this month</p>
              <button onClick={() => setShowModal(true)} className="mt-3 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-sm rounded-lg transition-colors">
                Book First Appointment
              </button>
            </div>
          ) : appointments.map(appt => (
            <div key={appt.id} className="cosmic-card p-4 flex flex-col sm:flex-row gap-4">
              <div className="sm:text-center sm:min-w-[80px]">
                <p className="text-base font-bold text-purple-200">{format(new Date(appt.date + 'T00:00:00'), 'MMM d')}</p>
                <p className="text-sm text-purple-400">{appt.time}</p>
                <p className="text-xs text-purple-600">{appt.duration}min</p>
              </div>
              <div className="hidden sm:block w-px bg-purple-800/30" />
              <div className="flex-1">
                <div className="flex flex-wrap items-start gap-2 mb-1">
                  <h3 className="font-medium text-purple-100">{appt.client_name}</h3>
                  <span className={`text-xs badge border ${statusColors[appt.status] || 'bg-gray-900/40 text-gray-400 border-gray-700'}`}>
                    {appt.status}
                  </span>
                  <span className={`text-xs badge ${appt.type === 'online' ? 'bg-cyan-900/30 text-cyan-400' : 'bg-orange-900/30 text-orange-400'} flex items-center gap-1`}>
                    {appt.type === 'online' ? <Monitor size={10} /> : <MapPin size={10} />}
                    {appt.type}
                  </span>
                </div>
                <p className="text-sm text-purple-400">{appt.title}</p>
                {appt.notes && <p className="text-xs text-purple-500 mt-1">{appt.notes}</p>}
                {appt.client_phone && <p className="text-xs text-purple-600 mt-0.5">{appt.client_phone}</p>}
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                {appt.status === 'scheduled' && (
                  <>
                    <button
                      onClick={() => handleStatusChange(appt.id, 'completed')}
                      className="flex items-center gap-1 px-2.5 py-1.5 text-xs bg-green-900/30 text-green-400 border border-green-800/30 rounded-lg hover:bg-green-900/50 transition-colors"
                    >
                      <CheckCircle size={12} />Complete
                    </button>
                    <button
                      onClick={() => handleSendReminder(appt.id)}
                      disabled={!!appt.reminder_sent}
                      className="flex items-center gap-1 px-2.5 py-1.5 text-xs bg-blue-900/30 text-blue-400 border border-blue-800/30 rounded-lg hover:bg-blue-900/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      title={appt.reminder_sent ? 'Reminder already sent' : 'Send reminder'}
                    >
                      <Send size={12} />{appt.reminder_sent ? 'Sent' : 'Remind'}
                    </button>
                  </>
                )}
                <button
                  onClick={() => handleDelete(appt.id)}
                  className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-red-400 border border-red-800/30 rounded-lg hover:bg-red-900/20 transition-colors"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Book Appointment Modal */}
      {showModal && (
        <div className="fixed inset-0 modal-backdrop z-50 flex items-center justify-center p-4">
          <div className="bg-[#1a1040] border border-purple-700/50 rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-purple-100 font-cinzel">Book Appointment</h3>
              <button onClick={() => { setShowModal(false); resetForm(); }} className="text-purple-500 hover:text-purple-300">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-purple-300 mb-1">Client *</label>
                <select
                  value={form.client_id}
                  onChange={e => setForm({ ...form, client_id: e.target.value })}
                  className="cosmic-input"
                  required
                >
                  <option value="">Select a client...</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-purple-300 mb-1">Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  className="cosmic-input"
                  placeholder="e.g., Annual Kundli Reading"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">Date *</label>
                  <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="cosmic-input" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">Time *</label>
                  <input type="time" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} className="cosmic-input" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">Duration (min)</label>
                  <select value={form.duration} onChange={e => setForm({ ...form, duration: Number(e.target.value) })} className="cosmic-input">
                    <option value={30}>30 minutes</option>
                    <option value={45}>45 minutes</option>
                    <option value={60}>60 minutes</option>
                    <option value={90}>90 minutes</option>
                    <option value={120}>2 hours</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">Type</label>
                  <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="cosmic-input">
                    <option value="online">Online</option>
                    <option value="in-person">In-Person</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-purple-300 mb-1">Notes</label>
                <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className="cosmic-input resize-none" rows={3} placeholder="Any special requirements..." />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowModal(false); resetForm(); }} className="flex-1 py-2.5 border border-purple-700/50 text-purple-300 rounded-lg hover:bg-purple-900/20 transition-colors text-sm">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-500 hover:to-indigo-500 transition-all text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2">
                  {saving ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Booking...</> : 'Book Appointment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
