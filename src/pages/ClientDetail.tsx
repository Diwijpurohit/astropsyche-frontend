import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Phone, Mail, MapPin, Calendar, Clock, Edit2, Save, X,
  FileText, CreditCard, Bell, Upload, CheckCircle, AlertCircle, Star
} from 'lucide-react';
import { format } from 'date-fns';
import api from '../lib/api';
import toast from 'react-hot-toast';

interface Client {
  id: string; name: string; phone: string; email: string;
  date_of_birth: string; time_of_birth: string; place_of_birth: string;
  notes: string; kundli_pdf: string; created_at: string;
}
interface Appointment { id: string; title: string; date: string; time: string; type: string; status: string; duration: number; }
interface Consultation { id: string; date: string; predictions: string; remedies: string; notes: string; ai_notes: string; }
interface Payment { id: string; amount: number; status: string; method: string; description: string; invoice_number: string; created_at: string; }
interface FollowUp { id: string; type: string; title: string; description: string; due_date: string; status: string; }

const tabs = ['Overview', 'Appointments', 'Consultations', 'Payments', 'Follow-ups'];

const statusColors: Record<string, string> = {
  scheduled: 'bg-blue-900/40 text-blue-400 border-blue-800/30',
  completed: 'bg-green-900/40 text-green-400 border-green-800/30',
  cancelled: 'bg-red-900/40 text-red-400 border-red-800/30',
  rescheduled: 'bg-yellow-900/40 text-yellow-400 border-yellow-800/30',
  paid: 'bg-green-900/40 text-green-400 border-green-800/30',
  pending: 'bg-yellow-900/40 text-yellow-400 border-yellow-800/30',
};

export default function ClientDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<{
    client: Client; appointments: Appointment[]; consultations: Consultation[];
    payments: Payment[]; followups: FollowUp[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Overview');
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Client>>({});
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/clients/${id}`);
      setData(res.data);
      setEditForm(res.data.client);
    } catch {
      toast.error('Client not found');
      navigate('/clients');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [id]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put(`/clients/${id}`, editForm);
      toast.success('Client updated!');
      setEditing(false);
      fetchData();
    } catch {
      toast.error('Failed to update client');
    } finally {
      setSaving(false);
    }
  };

  const handleKundliUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    const formData = new FormData();
    formData.append('kundli', e.target.files[0]);
    try {
      await api.post(`/clients/${id}/upload-kundli`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Kundli PDF uploaded!');
      fetchData();
    } catch {
      toast.error('Failed to upload');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-purple-600/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!data) return null;
  const { client, appointments, consultations, payments, followups } = data;

  const totalPaid = payments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
  const totalPending = payments.filter(p => p.status === 'pending').reduce((s, p) => s + p.amount, 0);

  return (
    <div className="space-y-5 fade-in">
      {/* Back */}
      <button
        onClick={() => navigate('/clients')}
        className="flex items-center gap-2 text-purple-400 hover:text-purple-200 transition-colors text-sm"
      >
        <ArrowLeft size={16} />
        Back to Clients
      </button>

      {/* Client header card */}
      <div className="cosmic-card p-6">
        <div className="flex flex-col sm:flex-row gap-5 items-start">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
            {client.name[0].toUpperCase()}
          </div>
          <div className="flex-1">
            {editing ? (
              <input
                type="text"
                value={editForm.name || ''}
                onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                className="cosmic-input text-xl font-bold mb-3"
              />
            ) : (
              <h2 className="text-2xl font-bold text-purple-100 font-cinzel">{client.name}</h2>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
              {editing ? (
                <>
                  <div className="flex items-center gap-2">
                    <Phone size={14} className="text-purple-500 flex-shrink-0" />
                    <input type="tel" value={editForm.phone || ''} onChange={e => setEditForm({ ...editForm, phone: e.target.value })} className="cosmic-input text-sm" placeholder="Phone" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail size={14} className="text-purple-500 flex-shrink-0" />
                    <input type="email" value={editForm.email || ''} onChange={e => setEditForm({ ...editForm, email: e.target.value })} className="cosmic-input text-sm" placeholder="Email" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar size={14} className="text-purple-500 flex-shrink-0" />
                    <input type="date" value={editForm.date_of_birth || ''} onChange={e => setEditForm({ ...editForm, date_of_birth: e.target.value })} className="cosmic-input text-sm" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={14} className="text-purple-500 flex-shrink-0" />
                    <input type="time" value={editForm.time_of_birth || ''} onChange={e => setEditForm({ ...editForm, time_of_birth: e.target.value })} className="cosmic-input text-sm" />
                  </div>
                  <div className="flex items-center gap-2 sm:col-span-2">
                    <MapPin size={14} className="text-purple-500 flex-shrink-0" />
                    <input type="text" value={editForm.place_of_birth || ''} onChange={e => setEditForm({ ...editForm, place_of_birth: e.target.value })} className="cosmic-input text-sm" placeholder="Place of birth" />
                  </div>
                  <div className="sm:col-span-2">
                    <textarea value={editForm.notes || ''} onChange={e => setEditForm({ ...editForm, notes: e.target.value })} className="cosmic-input resize-none text-sm" rows={2} placeholder="Notes" />
                  </div>
                </>
              ) : (
                <>
                  {client.phone && <div className="flex items-center gap-2 text-purple-400 text-sm"><Phone size={13} />{client.phone}</div>}
                  {client.email && <div className="flex items-center gap-2 text-purple-400 text-sm"><Mail size={13} />{client.email}</div>}
                  {client.date_of_birth && <div className="flex items-center gap-2 text-purple-400 text-sm"><Calendar size={13} />{format(new Date(client.date_of_birth), 'dd MMM yyyy')}{client.time_of_birth ? ` at ${client.time_of_birth}` : ''}</div>}
                  {client.place_of_birth && <div className="flex items-center gap-2 text-purple-400 text-sm"><MapPin size={13} />{client.place_of_birth}</div>}
                </>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2 flex-shrink-0">
            {editing ? (
              <>
                <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-500 text-white text-sm rounded-lg transition-colors">
                  <Save size={14} />{saving ? 'Saving...' : 'Save'}
                </button>
                <button onClick={() => { setEditing(false); setEditForm(client); }} className="flex items-center gap-2 px-4 py-2 border border-purple-700/50 text-purple-300 text-sm rounded-lg hover:bg-purple-900/20 transition-colors">
                  <X size={14} />Cancel
                </button>
              </>
            ) : (
              <>
                <button onClick={() => setEditing(true)} className="flex items-center gap-2 px-4 py-2 border border-purple-700/50 text-purple-300 text-sm rounded-lg hover:bg-purple-900/20 transition-colors">
                  <Edit2 size={14} />Edit
                </button>
                <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 px-4 py-2 border border-yellow-700/50 text-yellow-400 text-sm rounded-lg hover:bg-yellow-900/20 transition-colors">
                  <Upload size={14} />{client.kundli_pdf ? 'Re-upload Kundli' : 'Upload Kundli'}
                </button>
                <input ref={fileInputRef} type="file" accept=".pdf" className="hidden" onChange={handleKundliUpload} />
              </>
            )}
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 mt-5 pt-5 border-t border-purple-900/30">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-400">{appointments.length}</p>
            <p className="text-xs text-purple-500">Appointments</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-400">₹{totalPaid.toLocaleString('en-IN')}</p>
            <p className="text-xs text-purple-500">Total Paid</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-yellow-400">₹{totalPending.toLocaleString('en-IN')}</p>
            <p className="text-xs text-purple-500">Pending</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-[#120b2e] p-1 rounded-xl border border-purple-900/30 overflow-x-auto">
        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 min-w-max py-2 px-4 text-sm font-medium rounded-lg transition-all ${
              activeTab === tab
                ? 'bg-purple-700/50 text-purple-100 border border-purple-600/50'
                : 'text-purple-500 hover:text-purple-300 hover:bg-purple-900/20'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="fade-in">
        {activeTab === 'Overview' && (
          <div className="space-y-4">
            {client.kundli_pdf && (
              <div className="cosmic-card p-4 flex items-center gap-3">
                <Star size={18} className="text-yellow-400" fill="currentColor" />
                <div>
                  <p className="text-sm font-medium text-purple-200">Kundli PDF Uploaded</p>
                  <p className="text-xs text-purple-500">File stored securely</p>
                </div>
                <span className="ml-auto text-xs bg-yellow-900/40 text-yellow-400 border border-yellow-800/30 px-2 py-1 rounded">Available</span>
              </div>
            )}
            {client.notes && (
              <div className="cosmic-card p-4">
                <h4 className="text-sm font-medium text-purple-300 mb-2">Notes</h4>
                <p className="text-purple-400 text-sm leading-relaxed">{client.notes}</p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div className="cosmic-card p-4">
                <h4 className="text-xs text-purple-500 uppercase tracking-wide mb-2">Client Since</h4>
                <p className="text-purple-200 font-medium">{format(new Date(client.created_at), 'MMMM d, yyyy')}</p>
              </div>
              <div className="cosmic-card p-4">
                <h4 className="text-xs text-purple-500 uppercase tracking-wide mb-2">Total Sessions</h4>
                <p className="text-purple-200 font-medium">{consultations.length} consultations</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Appointments' && (
          <div className="space-y-3">
            {appointments.length === 0 ? (
              <div className="cosmic-card p-8 text-center text-purple-500">No appointments yet</div>
            ) : appointments.map(appt => (
              <div key={appt.id} className="cosmic-card p-4 flex items-center gap-4">
                <div className="text-center min-w-[60px]">
                  <p className="text-sm font-bold text-purple-200">{format(new Date(appt.date + 'T00:00:00'), 'MMM d')}</p>
                  <p className="text-xs text-purple-500">{appt.time}</p>
                </div>
                <div className="w-px h-10 bg-purple-800/40" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-purple-200">{appt.title}</p>
                  <p className="text-xs text-purple-500">{appt.duration} min · {appt.type}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full border badge ${statusColors[appt.status] || 'bg-gray-900/40 text-gray-400 border-gray-700'}`}>
                  {appt.status}
                </span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'Consultations' && (
          <div className="space-y-3">
            {consultations.length === 0 ? (
              <div className="cosmic-card p-8 text-center text-purple-500">No consultations recorded yet</div>
            ) : consultations.map(c => (
              <div key={c.id} className="cosmic-card p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-purple-200">{format(new Date(c.date), 'MMMM d, yyyy')}</span>
                  <span className="text-xs text-purple-500">Consultation Record</span>
                </div>
                {c.predictions && (
                  <div className="mb-3">
                    <p className="text-xs text-purple-500 uppercase tracking-wide mb-1">Predictions</p>
                    <p className="text-sm text-purple-300 leading-relaxed">{c.predictions}</p>
                  </div>
                )}
                {c.remedies && (
                  <div className="mb-3">
                    <p className="text-xs text-purple-500 uppercase tracking-wide mb-1">Remedies</p>
                    <p className="text-sm text-purple-300 leading-relaxed">{c.remedies}</p>
                  </div>
                )}
                {c.notes && (
                  <div>
                    <p className="text-xs text-purple-500 uppercase tracking-wide mb-1">Notes</p>
                    <p className="text-sm text-purple-400">{c.notes}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {activeTab === 'Payments' && (
          <div className="space-y-3">
            {payments.length === 0 ? (
              <div className="cosmic-card p-8 text-center text-purple-500">No payment records</div>
            ) : payments.map(p => (
              <div key={p.id} className="cosmic-card p-4 flex items-center gap-4">
                {p.status === 'paid'
                  ? <CheckCircle size={18} className="text-green-400 flex-shrink-0" />
                  : <AlertCircle size={18} className="text-yellow-400 flex-shrink-0" />}
                <div className="flex-1">
                  <p className="text-sm font-medium text-purple-200">{p.description || 'Consultation fee'}</p>
                  <p className="text-xs text-purple-500">{p.invoice_number} · {p.method || 'Method not set'}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-purple-200">₹{p.amount.toLocaleString('en-IN')}</p>
                  <span className={`text-xs badge border ${statusColors[p.status]}`}>{p.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'Follow-ups' && (
          <div className="space-y-3">
            {followups.length === 0 ? (
              <div className="cosmic-card p-8 text-center text-purple-500">No follow-ups scheduled</div>
            ) : followups.map(f => {
              const isOverdue = new Date(f.due_date) < new Date() && f.status === 'pending';
              return (
                <div key={f.id} className={`cosmic-card p-4 border ${isOverdue ? 'border-red-800/40' : ''}`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-purple-200">{f.title}</p>
                      <p className="text-xs text-purple-500 mt-0.5">{f.type} · Due: {format(new Date(f.due_date + 'T00:00:00'), 'MMM d, yyyy')}</p>
                      {f.description && <p className="text-xs text-purple-400 mt-1">{f.description}</p>}
                    </div>
                    <span className={`text-xs badge border ml-3 ${
                      f.status === 'completed' ? statusColors.completed :
                      isOverdue ? 'bg-red-900/40 text-red-400 border-red-800/30' :
                      'bg-yellow-900/40 text-yellow-400 border-yellow-800/30'
                    }`}>
                      {isOverdue ? 'Overdue' : f.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
