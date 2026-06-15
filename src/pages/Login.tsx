import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, Eye, EyeOff, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { Toaster } from 'react-hot-toast';
import api from '../lib/api';
import { useStore } from '../store/useStore';

export default function Login() {
  const navigate = useNavigate();
  const { setUser, setToken } = useStore();
  const [email, setEmail] = useState('admin@astropsyche.com');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const stars = useMemo(() =>
    Array.from({ length: 80 }).map((_, i) => ({
      id: i,
      size: Math.random() * 3 + 1,
      top: Math.random() * 100,
      left: Math.random() * 100,
      delay: Math.random() * 5,
      duration: Math.random() * 3 + 2,
    })), []
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter email and password');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      setToken(res.data.token);
      setUser(res.data.user);
      toast.success(`Welcome back, ${res.data.user.name}!`);
      navigate('/');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0617] flex items-center justify-center relative overflow-hidden">
      <Toaster position="top-right" toastOptions={{
        style: { background: '#1e1040', color: '#e8e0ff', border: '1px solid #6b21a8' }
      }} />

      {/* Starfield */}
      <div className="absolute inset-0">
        {stars.map((star) => (
          <div
            key={star.id}
            className="absolute rounded-full bg-white star"
            style={{
              width: star.size + 'px',
              height: star.size + 'px',
              top: star.top + '%',
              left: star.left + '%',
              animationDelay: star.delay + 's',
              animationDuration: star.duration + 's',
              opacity: 0.3,
            }}
          />
        ))}
      </div>

      {/* Gradient orbs */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-purple-900/30 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-indigo-900/30 rounded-full blur-3xl" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-950/20 rounded-full blur-3xl" />

      {/* Login card */}
      <div className="relative z-10 w-full max-w-md px-4">
        <div className="bg-[#120b2e]/90 backdrop-blur-xl border border-purple-800/40 rounded-2xl p-8 shadow-2xl fade-in">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-purple-600 via-indigo-600 to-yellow-500 rounded-full flex items-center justify-center shadow-lg glow-purple">
              <Star className="w-10 h-10 text-white" fill="white" />
            </div>
            <h1 className="font-cinzel text-3xl font-bold bg-gradient-to-r from-purple-400 via-pink-300 to-yellow-400 bg-clip-text text-transparent">
              Astropsyche
            </h1>
            <p className="text-purple-400/80 text-sm mt-2 flex items-center justify-center gap-1">
              <Sparkles size={14} />
              Celestial Practice Management
              <Sparkles size={14} />
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-purple-300 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="astrologer@example.com"
                className="cosmic-input"
                required
                autoComplete="email"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-purple-300 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="cosmic-input pr-10"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-500 hover:text-purple-300 transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold rounded-lg transition-all duration-200 shadow-lg hover:shadow-purple-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Consulting the stars...
                </>
              ) : (
                <>
                  <Star size={16} />
                  Enter the Portal
                </>
              )}
            </button>
          </form>

          {/* Demo credentials hint */}
          <div className="mt-6 p-3 bg-purple-900/20 border border-purple-800/30 rounded-lg">
            <p className="text-xs text-purple-400 text-center">
              <span className="text-purple-300 font-medium">Demo credentials:</span>
              <br />
              admin@astropsyche.com / admin123
            </p>
          </div>
        </div>

        <p className="text-center text-purple-600 text-xs mt-4">
          © 2024 Astropsyche · Celestial Practice Management
        </p>
      </div>
    </div>
  );
}
