import React, { useEffect, useState, useCallback } from 'react';
import {
  Plus, X, CheckCircle, AlertCircle, CreditCard, TrendingUp,
  FileText, Trash2, Receipt, IndianRupee
} from 'lucide-react';
import { format } from 'date-fns';
import api from '../lib/api';
import toast from 'react-hot-toast';

interface Payment {
  id: string; client_id: string; client_name: string; amount: number;
  status: string; method: string; description: string; invoice_number: string;
  created_at: string; consultation_id: string;
}
interface Client { id: string; name: string; }
interface Summary { total_paid: number; total_pending: number; total_invoices: number; this_month: number; }

export default function Payments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [summary, setSummary] = useState<Summary>({ total_paid: 0, total_pending: 0, total_invoices: 0, this_month: 0 });
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showInvoice, setShowInvoice] = useState<Payment | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    client_id: '', amount: '', status: 'pending',
    method: '', description: ''
  });

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (statusFilter) params.status = statusFilter;
      const [paymentsRes, summaryRes] = await Promise.all([
        api.get('/payments', { params }),
        api.get('/payments/summary'),
      ]);
      setPayments(paymentsRes.data || []);
      setSummary(summaryRes.data || { total_paid: 0, total_pending: 0, total_invoices: 0, this_month: 0 });
    } catch {
      toast.error('Failed to load payments');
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

  useEffect(() => { fetchPayments(); }, [fetchPayments]);
  useEffect(() => { fetchClients(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.client_id || !form.amount) { toast.error('Client and amount are required'); return; }
    setSaving(true);
    try {
      await api.post('/payments', { ...form, amount: parseFloat(form.amount) });
      toast.success('Payment recorded!');
      setShowModal(false);
      setForm({ client_id: '', amount: '', status: 'pending', method: '', description: '' });
      fetchPayments();
    } catch {
      toast.error('Failed to save payment');
    } finally {
      setSaving(false);
    }
  };

  const markAsPaid = async (payment: Payment) => {
    try {
      await api.put(`/payments/${payment.id}`, {
        ...payment,
        status: 'paid',
        method: payment.method || 'UPI'
      });
      toast.success('Marked as paid!');
      fetchPayments();
    } catch {
      toast.error('Failed to update');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this payment record?')) return;
    try {
      await api.delete(`/payments/${id}`);
      toast.success('Deleted');
      fetchPayments();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const fmt = (n: number) => `₹${(n || 0).toLocaleString('en-IN')}`;

  return (
    <div className="space-y-5 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-purple-100">Payment Tracking</h2>
          <p className="text-sm text-purple-500">{summary.total_invoices} total invoices</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-medium rounded-lg transition-all"
        >
          <Plus size={16} />Add Payment
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="cosmic-card p-4 bg-green-900/10 border-green-800/20">
          <p className="text-xs text-purple-500 uppercase tracking-wide mb-1">Total Collected</p>
          <p className="text-xl font-bold text-green-400">{fmt(summary.total_paid)}</p>
          <p className="text-xs text-purple-600 mt-1 flex items-center gap-1"><CheckCircle size={11} />Paid invoices</p>
        </div>
        <div className="cosmic-card p-4 bg-yellow-900/10 border-yellow-800/20">
          <p className="text-xs text-purple-500 uppercase tracking-wide mb-1">Pending Amount</p>
          <p className="text-xl font-bold text-yellow-400">{fmt(summary.total_pending)}</p>
          <p className="text-xs text-purple-600 mt-1 flex items-center gap-1"><AlertCircle size={11} />Awaiting payment</p>
        </div>
        <div className="cosmic-card p-4 bg-blue-900/10 border-blue-800/20">
          <p className="text-xs text-purple-500 uppercase tracking-wide mb-1">This Month</p>
          <p className="text-xl font-bold text-blue-400">{fmt(summary.this_month)}</p>
          <p className="text-xs text-purple-600 mt-1 flex items-center gap-1"><TrendingUp size={11} />Collected</p>
        </div>
        <div className="cosmic-card p-4 bg-purple-900/10 border-purple-800/20">
          <p className="text-xs text-purple-500 uppercase tracking-wide mb-1">Collection Rate</p>
          <p className="text-xl font-bold text-purple-400">
            {summary.total_paid + summary.total_pending > 0
              ? Math.round((summary.total_paid / (summary.total_paid + summary.total_pending)) * 100) + '%'
              : '0%'}
          </p>
          <p className="text-xs text-purple-600 mt-1">Paid vs total</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {[
          { label: 'All', value: '' },
          { label: 'Paid', value: 'paid' },
          { label: 'Pending', value: 'pending' },
        ].map(f => (
          <button
            key={f.value}
            onClick={() => setStatusFilter(f.value)}
            className={`px-4 py-2 text-sm rounded-lg border transition-colors ${
              statusFilter === f.value
                ? 'bg-purple-700/50 text-purple-100 border-purple-600/50'
                : 'text-purple-500 border-purple-800/40 hover:text-purple-300 hover:border-purple-700/50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Payments table */}
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-8 h-8 border-2 border-purple-600/30 border-t-purple-500 rounded-full animate-spin" />
        </div>
      ) : payments.length === 0 ? (
        <div className="cosmic-card p-12 text-center">
          <CreditCard size={40} className="text-purple-600 mx-auto mb-3" />
          <p className="text-purple-300">No payment records found</p>
        </div>
      ) : (
        <div className="cosmic-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-purple-900/30">
                  <th className="text-left p-4 text-xs font-medium text-purple-500 uppercase tracking-wide">Client</th>
                  <th className="text-left p-4 text-xs font-medium text-purple-500 uppercase tracking-wide">Description</th>
                  <th className="text-left p-4 text-xs font-medium text-purple-500 uppercase tracking-wide">Invoice</th>
                  <th className="text-left p-4 text-xs font-medium text-purple-500 uppercase tracking-wide">Date</th>
                  <th className="text-right p-4 text-xs font-medium text-purple-500 uppercase tracking-wide">Amount</th>
                  <th className="text-center p-4 text-xs font-medium text-purple-500 uppercase tracking-wide">Status</th>
                  <th className="text-center p-4 text-xs font-medium text-purple-500 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody>
                {payments.map(p => (
                  <tr key={p.id} className="border-b border-purple-900/20 hover:bg-purple-900/10 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {p.client_name?.[0]?.toUpperCase()}
                        </div>
                        <span className="text-sm text-purple-200">{p.client_name}</span>
                      </div>
                    </td>
                    <td className="p-4 text-sm text-purple-400">{p.description || '—'}</td>
                    <td className="p-4 text-xs text-purple-500 font-mono">{p.invoice_number}</td>
                    <td className="p-4 text-sm text-purple-400">{format(new Date(p.created_at), 'MMM d, yyyy')}</td>
                    <td className="p-4 text-right">
                      <span className="text-sm font-bold text-purple-200">₹{p.amount.toLocaleString('en-IN')}</span>
                    </td>
                    <td className="p-4 text-center">
                      <span className={`text-xs badge border ${
                        p.status === 'paid'
                          ? 'bg-green-900/40 text-green-400 border-green-800/30'
                          : 'bg-yellow-900/40 text-yellow-400 border-yellow-800/30'
                      }`}>
                        {p.status === 'paid' ? <CheckCircle size={10} className="inline mr-1" /> : <AlertCircle size={10} className="inline mr-1" />}
                        {p.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2">
                        {p.status === 'pending' && (
                          <button
                            onClick={() => markAsPaid(p)}
                            className="text-xs px-2.5 py-1.5 bg-green-900/30 text-green-400 border border-green-800/30 rounded-lg hover:bg-green-900/50 transition-colors flex items-center gap-1"
                          >
                            <CheckCircle size={11} />Paid
                          </button>
                        )}
                        <button
                          onClick={() => setShowInvoice(p)}
                          className="text-xs px-2.5 py-1.5 bg-blue-900/30 text-blue-400 border border-blue-800/30 rounded-lg hover:bg-blue-900/50 transition-colors flex items-center gap-1"
                        >
                          <Receipt size={11} />Invoice
                        </button>
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="text-xs px-2 py-1.5 text-red-400 border border-red-800/30 rounded-lg hover:bg-red-900/20 transition-colors"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Payment Modal */}
      {showModal && (
        <div className="fixed inset-0 modal-backdrop z-50 flex items-center justify-center p-4">
          <div className="bg-[#1a1040] border border-purple-700/50 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-purple-100 font-cinzel">Add Payment</h3>
              <button onClick={() => setShowModal(false)} className="text-purple-500 hover:text-purple-300"><X size={20} /></button>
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
                <label className="block text-sm font-medium text-purple-300 mb-1">Amount (₹) *</label>
                <input type="number" min="0" step="0.01" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} className="cosmic-input" placeholder="2500" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-purple-300 mb-1">Description</label>
                <input type="text" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="cosmic-input" placeholder="Annual Kundli Reading" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">Status</label>
                  <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="cosmic-input">
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-purple-300 mb-1">Payment Method</label>
                  <select value={form.method} onChange={e => setForm({ ...form, method: e.target.value })} className="cosmic-input">
                    <option value="">Not set</option>
                    <option value="UPI">UPI</option>
                    <option value="Cash">Cash</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Card">Card</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2.5 border border-purple-700/50 text-purple-300 rounded-lg hover:bg-purple-900/20 transition-colors text-sm">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2">
                  {saving ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Saving...</> : 'Record Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invoice Modal */}
      {showInvoice && (
        <div className="fixed inset-0 modal-backdrop z-50 flex items-center justify-center p-4">
          <div className="bg-[#1a1040] border border-purple-700/50 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold text-purple-100 font-cinzel">Invoice</h3>
              <button onClick={() => setShowInvoice(null)} className="text-purple-500 hover:text-purple-300"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-yellow-500 rounded-full flex items-center justify-center">
                  <IndianRupee size={20} className="text-white" />
                </div>
                <div>
                  <p className="font-cinzel text-purple-100 font-bold">Astropsyche</p>
                  <p className="text-xs text-purple-500">Celestial Practice Management</p>
                </div>
              </div>
              <div className="border-t border-purple-800/30 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-purple-500">Invoice #</span>
                  <span className="text-purple-200 font-mono">{showInvoice.invoice_number}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-purple-500">Date</span>
                  <span className="text-purple-200">{format(new Date(showInvoice.created_at), 'MMM d, yyyy')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-purple-500">Client</span>
                  <span className="text-purple-200">{showInvoice.client_name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-purple-500">Service</span>
                  <span className="text-purple-200">{showInvoice.description || 'Consultation'}</span>
                </div>
                {showInvoice.method && (
                  <div className="flex justify-between text-sm">
                    <span className="text-purple-500">Method</span>
                    <span className="text-purple-200">{showInvoice.method}</span>
                  </div>
                )}
              </div>
              <div className="border-t border-purple-800/30 pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-purple-300 font-semibold">Total Amount</span>
                  <span className="text-2xl font-bold text-purple-100">₹{showInvoice.amount.toLocaleString('en-IN')}</span>
                </div>
                <div className="mt-2">
                  <span className={`text-xs badge border ${
                    showInvoice.status === 'paid'
                      ? 'bg-green-900/40 text-green-400 border-green-800/30'
                      : 'bg-yellow-900/40 text-yellow-400 border-yellow-800/30'
                  }`}>
                    {showInvoice.status.toUpperCase()}
                  </span>
                </div>
              </div>
              <button
                onClick={() => { toast.success('Invoice downloaded (demo)'); setShowInvoice(null); }}
                className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg text-sm font-medium flex items-center justify-center gap-2 hover:from-purple-500 hover:to-indigo-500 transition-all"
              >
                <FileText size={16} />Download Invoice PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
