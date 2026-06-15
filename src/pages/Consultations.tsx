import React, { useEffect, useState, useCallback } from 'react';
import { Plus, X, ChevronDown, ChevronUp, Sparkles, Trash2, FileText, Mic } from 'lucide-react';
import { format } from 'date-fns';
import api from '../lib/api';
import toast from 'react-hot-toast';

interface Consultation {
  id: string; client_id: string; client_name: string; date: string;
  predictions: string; remedies: string; notes: string; ai_notes: string;
  audio_file: string; created_at: string;
}
interface Client { id: string; name: string; }

export default function Consultations() {
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [transcribing, setTranscribing] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    client_id: '', date: format(new Date(), 'yyyy-MM-dd'),
    predictions: '', remedies: '', notes: '', ai_notes: ''
  });

  const fetchConsultations = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/consultations?limit=50');
      setConsultations(res.data || []);
    } catch {
      toast.error('Failed to load consultations');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchClients = async () => {
    try {
      const res = await api.get('/clients?limit=100');
      setClients(res.data.clients || []);
    } catch {}
  };

  useEffect(() => { fetchConsultations(); fetchClients(); }, [fetchConsultations]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.client_id) { toast.error('Please select a client'); return; }
    setSaving(true);
    try {
      await api.post('/consultations', form);
      toast.success('Consultation saved!');
      setShowModal(false);
      resetForm();
      fetchConsultations();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleTranscribe = async (id: string) => {
    setTranscribing(id);
    try {
      const res = await api.post(`/consultations/${id}/transcribe`);
      toast.success('AI transcription complete!');
      setConsultations(prev => prev.map(c =>
        c.id === id ? { ...c, ai_notes: res.data.transcription } : c
      ));
      setExpanded(prev => new Set([...prev, id]));
    } catch {
      toast.error('Transcription failed');
    } finally {
      setTranscribing(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this consultation?')) return;
    try {
      await api.delete(`/consultations/${id}`);
      toast.success('Deleted');
      fetchConsultations();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const toggleExpand = (id: string) => {
    setExpanded(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const resetForm = () => setForm({
    client_id: '', date: format(new Date(), 'yyyy-MM-dd'),
    predictions: '', remedies: '', notes: '', ai_notes: ''
  });

  return (
    <div className="space-y-5 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-purple-100">Consultation Notes</h2>
          <p className="text-sm text-purple-500">{consultations.length} consultation records</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-medium rounded-lg transition-all"
        >
          <Plus size={16} />New Consultation
        </button>
      </div>

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-2 border-purple-600/30 border-t-purple-500 rounded-full animate-spin" />
        </div>
      ) : consultations.length === 0 ? (
        <div className="cosmic-card p-12 text-center">
          <FileText size={40} className="text-purple-600 mx-auto mb-3" />
          <p className="text-purple-300">No consultations recorded yet</p>
          <button onClick={() => setShowModal(true)} className="mt-3 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-sm rounded-lg">
            Record First Consultation
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {consultations.map(c => {
            const isExpanded = expanded.has(c.id);
            return (
              <div key={c.id} className="cosmic-card overflow-hidden">
                {/* Header row */}
                <div
                  className="p-4 flex items-center gap-4 cursor-pointer hover:bg-purple-900/20 transition-colors"
                  onClick={() => toggleExpand(c.id)}
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                    {c.client_name?.[0]?.toUpperCase() || 'C'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-purple-100">{c.client_name}</h3>
                    <p className="text-sm text-purple-500">{format(new Date(c.date), 'MMMM d, yyyy')}</p>
                    {c.predictions && (
                      <p className="text-xs text-purple-400 truncate mt-0.5">{c.predictions}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {c.ai_notes && (
                      <span className="text-xs bg-purple-900/40 text-purple-300 border border-purple-700/30 px-2 py-0.5 rounded flex items-center gap-1">
                        <Sparkles size={10} />AI Notes
                      </span>
                    )}
                    {isExpanded ? <ChevronUp size={16} className="text-purple-500" /> : <ChevronDown size={16} className="text-purple-500" />}
                  </div>
                </div>

                {/* Expanded content */}
                {isExpanded && (
                  <div className="border-t border-purple-900/30 p-4 space-y-4">
                    {c.predictions && (
                      <div>
                        <h4 className="text-xs font-medium text-purple-400 uppercase tracking-wide mb-2">Predictions</h4>
                        <p className="text-sm text-purple-300 leading-relaxed bg-purple-900/20 rounded-lg p-3">{c.predictions}</p>
                      </div>
                    )}
                    {c.remedies && (
                      <div>
                        <h4 className="text-xs font-medium text-purple-400 uppercase tracking-wide mb-2">Remedies</h4>
                        <p className="text-sm text-purple-300 leading-relaxed bg-indigo-900/20 rounded-lg p-3">{c.remedies}</p>
                      </div>
                    )}
                    {c.notes && (
                      <div>
                        <h4 className="text-xs font-medium text-purple-400 uppercase tracking-wide mb-2">Personal Notes</h4>
                        <p className="text-sm text-purple-400 leading-relaxed">{c.notes}</p>
                      </div>
                    )}
                    {c.ai_notes && (
                      <div>
                        <h4 className="text-xs font-medium text-purple-400 uppercase tracking-wide mb-2 flex items-center gap-1">
                          <Sparkles size={12} />AI Transcription Notes
                        </h4>
                        <pre className="text-xs text-purple-300 bg-purple-950/50 border border-purple-800/30 rounded-lg p-3 whitespace-pre-wrap font-sans leading-relaxed">{c.ai_notes}</pre>
                      </div>
                    )}
                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleTranscribe(c.id); }}
                        disabled={transcribing === c.id}
                        className="flex items-center gap-2 px-3 py-2 text-xs bg-purple-900/40 text-purple-300 border border-purple-700/40 rounded-lg hover:bg-purple-900/60 transition-colors disabled:opacity-50"
                      >
                        {transcribing === c.id ? (
                          <><div className="w-3 h-3 border-2 border-purple-400/30 border-t-purple-300 rounded-full animate-spin" />Transcribing...</>
                        ) : (
                          <><Mic size={12} />{c.ai_notes ? 'Re-transcribe' : 'Simulate AI Transcription'}</>
                        )}
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(c.id); }}
                        className="flex items-center gap-2 px-3 py-2 text-xs text-red-400 border border-red-800/30 rounded-lg hover:bg-red-900/20 transition-colors ml-auto"
                      >
                        <Trash2 size={12} />Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* New Consultation Modal */}
      {showModal && (
        <div className="fixed inset-0 modal-backdrop z-50 flex items-center justify-center p-4">
          <div className="bg-[#1a1040] border border-purple-700/50 rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-purple-100 font-cinzel">New Consultation</h3>
              <button onClick={() => { setShowModal(false); resetForm(); }} className="text-purple-500 hover:text-purple-300">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">Client *</label>
                  <select value={form.client_id} onChange={e => setForm({ ...form, client_id: e.target.value })} className="cosmic-input" required>
                    <option value="">Select client...</option>
                    {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">Date *</label>
                  <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="cosmic-input" required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-purple-300 mb-1">Predictions & Planetary Analysis</label>
                <textarea
                  value={form.predictions}
                  onChange={e => setForm({ ...form, predictions: e.target.value })}
                  className="cosmic-input resize-none"
                  rows={4}
                  placeholder="Saturn in 7th house... Jupiter transiting... Rahu-Ketu axis..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-purple-300 mb-1">Remedies Suggested</label>
                <textarea
                  value={form.remedies}
                  onChange={e => setForm({ ...form, remedies: e.target.value })}
                  className="cosmic-input resize-none"
                  rows={4}
                  placeholder="Wear Blue Sapphire... Donate on Saturdays... Chant mantra..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-purple-300 mb-1">Personal Notes</label>
                <textarea
                  value={form.notes}
                  onChange={e => setForm({ ...form, notes: e.target.value })}
                  className="cosmic-input resize-none"
                  rows={3}
                  placeholder="Private notes about the session..."
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setShowModal(false); resetForm(); }} className="flex-1 py-2.5 border border-purple-700/50 text-purple-300 rounded-lg hover:bg-purple-900/20 transition-colors text-sm">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-500 hover:to-indigo-500 transition-all text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2">
                  {saving ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Saving...</> : 'Save Consultation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
