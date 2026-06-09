'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import { Car, Eye, EyeOff, Shield, ChevronRight } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await axios.post('http://localhost:3001/api/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex relative overflow-hidden bg-[#0a0f1e]">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-primary-500/10 blur-[100px] animate-float"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-purple-500/10 blur-[100px] animate-float" style={{ animationDelay: '-3s' }}></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary-500/5 blur-[150px]"></div>
      </div>

      {/* Grid pattern */}
      <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)', backgroundSize: '60px 60px' }}></div>

      {/* Left side - branding */}
      <div className="hidden lg:flex w-1/2 flex-col justify-center px-20 relative">
        <div className={`transition-all duration-1000 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-primary-500/20 mb-8 border border-primary-500/30">
            <Shield className="w-10 h-10 text-primary-400" />
          </div>
          <h1 className="text-5xl font-bold text-white mb-4">
            <span className="gradient-text">DriveGuard</span> AI Pro
          </h1>
          <p className="text-xl text-gray-400 mb-8 leading-relaxed">
            Advanced AI-powered driver monitoring system for<br />real-time road safety intelligence.
          </p>
          <div className="space-y-4">
            {['Real-time drowsiness detection', 'AI-powered risk assessment', 'Instant SMS & email alerts', 'GPS tracking & analytics'].map((feature, i) => (
              <div key={i} className={`flex items-center gap-3 text-gray-300 transition-all duration-700 delay-${i * 200} ${mounted ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-5'}`}>
                <div className="w-6 h-6 rounded-full bg-success-500/20 flex items-center justify-center">
                  <ChevronRight className="w-3 h-3 text-success-400" />
                </div>
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right side - login form */}
      <div className="flex-1 flex items-center justify-center p-4 relative">
        <div className={`w-full max-w-md transition-all duration-1000 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <div className="lg:hidden text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary-500/20 mb-4 border border-primary-500/30">
              <Shield className="w-8 h-8 text-primary-400" />
            </div>
            <h1 className="text-3xl font-bold gradient-text">DriveGuard AI Pro</h1>
            <p className="text-gray-500 mt-2">Driver Monitoring System</p>
          </div>

          <div className="glass rounded-3xl p-8 md:p-10 shadow-2xl">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-white">Welcome back</h2>
              <p className="text-gray-400 mt-2">Sign in to your account to continue</p>
            </div>

            {error && (
              <div className="bg-danger-500/10 border border-danger-500/20 text-danger-400 rounded-xl px-4 py-3 text-sm mb-6 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-danger-500"></div>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-[#0a0f1e] border border-surface-border rounded-xl text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500/50 transition-all"
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 pr-12 bg-[#0a0f1e] border border-surface-border rounded-xl text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500/50 transition-all"
                    placeholder="Enter your password"
                    required
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors">
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white font-semibold rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-primary-500/25"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Signing in...
                  </div>
                ) : (
                  <>
                    Sign In <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <p className="text-center text-sm text-gray-500">
                Don't have an account?{' '}
                <Link href="/register" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
                  Create one
                </Link>
              </p>

              <div className="relative">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-surface-border"></div></div>
                <div className="relative flex justify-center text-xs"><span className="px-4 bg-[#1e293b] text-gray-500">Demo credentials</span></div>
              </div>
              <p className="text-center text-xs text-gray-600 bg-[#0a0f1e] rounded-lg py-2.5 border border-surface-border font-mono">
                driver@test.com / admin123
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
