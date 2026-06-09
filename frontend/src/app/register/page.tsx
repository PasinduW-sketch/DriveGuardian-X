'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { Shield, ChevronRight, Eye, EyeOff, ArrowRight } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');
    if (form.password !== form.confirmPassword) { setError('Passwords do not match'); setLoading(false); return; }
    try {
      const res = await api.post('/auth/register', { name: form.name, email: form.email, password: form.password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      router.push('/dashboard');
    } catch (err: any) { setError(err.response?.data?.message || 'Registration failed'); } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#060b18]">
      <div className="absolute inset-0">
        <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] rounded-full bg-gradient-to-br from-primary-500/20 via-purple-500/10 to-transparent blur-[120px] animate-float"></div>
        <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-gradient-to-tr from-blue-500/15 via-primary-500/10 to-transparent blur-[100px] animate-float" style={{ animationDelay: '-3s' }}></div>
        <div className="absolute inset-0 grid-bg opacity-50"></div>
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center p-6">
        <div className="w-full max-w-md animate-fade-in">
          <div className="text-center mb-8">
            <div className="inline-flex w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-400 to-purple-600 items-center justify-center mb-4 shadow-xl">
              <Shield className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-3xl font-bold gradient-text">DriveGuard AI Pro</h1>
            <p className="text-gray-500 mt-1 text-sm">Create your monitoring account</p>
          </div>

          <div className="card p-8 md:p-10 glow">
            <h2 className="text-2xl font-bold text-white mb-8">Get started</h2>

            {error && (
              <div className="flex items-center gap-3 bg-danger-500/10 border border-danger-500/20 rounded-xl px-4 py-3 mb-6 text-sm text-danger-400 animate-slide-down">
                <div className="w-1.5 h-1.5 rounded-full bg-danger-500 shrink-0"></div>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Full Name</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-3.5 bg-[#060b18] border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500/50 transition-all text-sm" placeholder="John Doe" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-4 py-3.5 bg-[#060b18] border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500/50 transition-all text-sm" placeholder="you@example.com" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
                <div className="relative">
                  <input type={show ? 'text' : 'password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-4 py-3.5 pr-12 bg-[#060b18] border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500/50 transition-all text-sm" placeholder="Min 6 characters" required minLength={6} />
                  <button type="button" onClick={() => setShow(!show)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors">
                    {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Confirm Password</label>
                <input type="password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} className="w-full px-4 py-3.5 bg-[#060b18] border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500/50 transition-all text-sm" placeholder="Confirm your password" required minLength={6} />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 text-sm mt-2">
                {loading ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> Creating account...</> : <><span>Create account</span> <ArrowRight className="w-4 h-4" /></>}
              </button>
              <p className="text-center text-sm text-gray-500">Already have an account? <Link href="/login" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">Sign in</Link></p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
