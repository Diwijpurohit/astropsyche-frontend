import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Search, Users, Phone, Mail, MapPin, Calendar, ChevronLeft, ChevronRight, X, Upload } from 'lucide-react';
import { format } from 'date-fns';
import api from '../lib/api';
import toast from 'react-hot-toast';

interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
  date_of_birth: string;
  time_of_birth: string;
  place_of_birth: string;
  notes: string;
  kundli_pdf: string;
  created_at: string;
}

interface ClientFormData {
  name: string;
  phone: string;
  email: string;
  date_of_birth: string;
  time_of_birth: string;
  place_of_birth: string;
  notes: string;
}

const emptyForm: ClientFormData = {
  name: '', phone: '', email: '', date_of_birth: '', time_of_birth: '', place_of_birth: '', notes: ''
};

export default function Clients() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [clients, setClients] = useState<Client[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<ClientFormData>(emptyForm);
  const [saving, setSaving] = useState(false);

  const LIMIT = 12;

  const fetchClients = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = { page: String(page), limit: String(LIMIT) };
      if (search) params.search = search;
      const res = await api.get('/clients', { params });
      setClients(res.data.clients || []);
      setTotal(res.data.total || 0);
    } catch {
      toast.error('Failed to load clients');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  useEffect(() => {
    const s = searchParams.get('search') || '';
    setSearch(s);
    setSearchInput(s);
    setPage(1);
  }, [searchParams]);

  const handleSearch = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      setSearch(searchInput);
      setPage(1);
      if (searchInput) setSearchParams({ search: searchInput });
      else setSearchParams({});
    }
  };

  const handleClearSearch = () => {
    setSearch('');
    setSearchInput('');
    setSearchParams({});
    setPage(1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Name is required'); return; }
    setSaving(true);
    try {
      await api.post('/clients', form);
      toast.success('Client added successfully!');
      setShowModal(false);
      setForm(emptyForm);
      setPage(1);
      fetchClients();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to add client');
    } finally {
      setSaving(false);
    }
  };

  const totalPages = Math.ceil(total / LIMIT);

  const formatDOB = (dob: string) => {
    if (!dob) return null;
    try { return format(new Date(dob), 'dd MMM yyyy'); } catch { return dob; }
  };

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-purple-100">Client Directory</h2>
          <p className="text-sm text-purple-500">{total} clients in your practice</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-medium rounded-lg transition-all shadow-lg hover:shadow-purple-500/25"
        >
          <Plus size={16} />
          Add Client
        </button>
      </div>

      {/* Search bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-purple-500 w-4 h-4" />
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          onKeyDown={handleSearch}
          placeholder="Search by name, email or phone... (Enter)"
          className="cosmic-input pl-9 pr-9"
        />
        {searchInput && (
          <button
            onClick={handleClearSearch}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-500 hover:text-purple-300"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Clients grid */}
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-2 border-purple-600/30 border-t-purple-500 rounded-full animate-spin" />
        </div>
      ) : clients.length === 0 ? (
        <div className="cosmic-card p-12 text-center">
          <Users size={40} className="text-purple-600 mx-auto mb-3" />
          <p className="text-purple-300 font-medium">
            {search ? 'No clients found matching your search' : 'No clients yet'}
          </p>
          <p className="text-purple-500 text-sm mt-1">
            {search ? 'Try a different search term' : 'Add your first client to get started'}
          </p>
          {!search && (
            <button
              onClick={() => setShowModal(true)}
              className="mt-4 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-sm rounded-lg transition-colors"
            >
              Add First Client
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {clients.map((client) => (
            <div
              key={client.id}
              onClick={() => navigate(`/clients/${client.id}`)}
              className="cosmic-card p-5 cursor-pointer hover:border-purple-600/50 hover:bg-purple-900/20 transition-all"
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                  {client.name[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-purple-100 truncate">{client.name}</h3>
                  {client.kundli_pdf && (
                    <span className="text-xs bg-yellow-900/40 text-yellow-400 border border-yellow-800/30 px-1.5 py-0.5 rounded">
                      Has Kundli
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-1.5 text-sm">
                {client.phone && (
                  <div className="flex items-center gap-2 text-purple-400">
                    <Phone size={13} className="flex-shrink-0" />
                    <span className="truncate">{client.phone}</span>
                  </div>
                )}
                {client.email && (
                  <div className="flex items-center gap-2 text-purple-400">
                    <Mail size={13} className="flex-shrink-0" />
                    <span className="truncate">{client.email}</span>
                  </div>
                )}
                {client.place_of_birth && (
                  <div className="flex items-center gap-2 text-purple-400">
                    <MapPin size={13} className="flex-shrink-0" />
                    <span className="truncate">{client.place_of_birth}</span>
                  </div>
                )}
                {client.date_of_birth && (
                  <div className="flex items-center gap-2 text-purple-400">
                    <Calendar size={13} className="flex-shrink-0" />
                    <span>{formatDOB(client.date_of_birth)}{client.time_of_birth ? ` at ${client.time_of_birth}` : ''}</span>
                  </div>
                )}
              </div>

              <div className="mt-3 pt-3 border-t border-purple-900/30 flex justify-between items-center">
                <span className="text-xs text-purple-600">
                  Added {format(new Date(client.created_at), 'MMM d, yyyy')}
                </span>
                <span className="text-xs text-purple-400 hover:text-purple-200 flex items-center gap-1">
                  View details →
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-2 rounded-lg border border-purple-800/50 text-purple-400 hover:text-purple-200 hover:border-purple-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-sm text-purple-400">
            Page {page} of {totalPages} ({total} clients)
          </span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="p-2 rounded-lg border border-purple-800/50 text-purple-400 hover:text-purple-200 hover:border-purple-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* Add Client Modal */}
      {showModal && (
        <div className="fixed inset-0 modal-backdrop z-50 flex items-center justify-center p-4">
          <div className="bg-[#1a1040] border border-purple-700/50 rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-purple-100 font-cinzel">Add New Client</h3>
              <button onClick={() => { setShowModal(false); setForm(emptyForm); }} className="text-purple-500 hover:text-purple-300">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-purple-300 mb-1">Full Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="cosmic-input"
                  placeholder="Client's full name"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">Phone</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                    className="cosmic-input"
                    placeholder="+91 98765 43210"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    className="cosmic-input"
                    placeholder="email@example.com"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">Date of Birth</label>
                  <input
                    type="date"
                    value={form.date_of_birth}
                    onChange={e => setForm({ ...form, date_of_birth: e.target.value })}
                    className="cosmic-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">Time of Birth</label>
                  <input
                    type="time"
                    value={form.time_of_birth}
                    onChange={e => setForm({ ...form, time_of_birth: e.target.value })}
                    className="cosmic-input"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-purple-300 mb-1">Place of Birth</label>
                <input
                  type="text"
                  value={form.place_of_birth}
                  onChange={e => setForm({ ...form, place_of_birth: e.target.value })}
                  className="cosmic-input"
                  placeholder="City, State, Country"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-purple-300 mb-1">Notes</label>
                <textarea
                  value={form.notes}
                  onChange={e => setForm({ ...form, notes: e.target.value })}
                  className="cosmic-input resize-none"
                  rows={3}
                  placeholder="Any additional notes about the client..."
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); setForm(emptyForm); }}
                  className="flex-1 py-2.5 border border-purple-700/50 text-purple-300 rounded-lg hover:bg-purple-900/20 transition-colors text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-500 hover:to-indigo-500 transition-all text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {saving ? (
                    <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</>
                  ) : 'Add Client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
