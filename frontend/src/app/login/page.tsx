'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { Eye, EyeOff, Shield, ChevronRight, ArrowRight, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      router.push('/dashboard');
    } catch (err: any) { setError(err.response?.data?.message || 'Invalid credentials'); } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#060b18]">
      {/* Premium animated background */}
      <div className="absolute inset-0">
        <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] rounded-full bg-gradient-to-br from-primary-500/20 via-purple-500/10 to-transparent blur-[120px] animate-float"></div>
        <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-gradient-to-tr from-blue-500/15 via-primary-500/10 to-transparent blur-[100px] animate-float" style={{ animationDelay: '-3s' }}></div>
        <div className="absolute top-[40%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-purple-500/5 blur-[80px]"></div>
        <div className="absolute inset-0 grid-bg opacity-50"></div>
      </div>

      <div className="relative z-10 min-h-screen flex">
        {/* Left - Premium Branding */}
        <div className="hidden lg:flex w-1/2 flex-col justify-center px-20 relative">
          <div className={`max-w-md transition-all duration-1000 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-400 to-purple-600 flex items-center justify-center mb-8 shadow-2xl shadow-primary-500/30 glow">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-5xl font-bold tracking-tight mb-3">
              <span className="gradient-text-glow">DriveGuard</span>
              <br />
              <span className="text-white">AI Pro</span>
            </h1>
            <p className="text-lg text-gray-400 mb-10 leading-relaxed">
              Next-generation AI driver monitoring platform for real-time road safety intelligence.
            </p>
            <div className="space-y-5">
              {[
                'Real-time drowsiness & fatigue detection',
                'AI-powered risk scoring engine',
                'Instant emergency SMS & email alerts',
                'Live GPS tracking & analytics dashboard',
              ].map((f, i) => (
                <div key={i} className="flex items-center gap-4 group" style={{ animationDelay: `${i * 150}ms` }}>
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500/20 to-purple-500/20 border border-primary-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Sparkles className="w-4 h-4 text-primary-400" />
                  </div>
                  <span className="text-gray-300 group-hover:text-white transition-colors">{f}</span>
                </div>
              ))}
            </div>
            <div className="mt-12 flex items-center gap-4 text-sm text-gray-600">
              <div className="flex -space-x-2">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-600 to-gray-700 border-2 border-[#060b18] flex items-center justify-center text-xs text-white font-bold">
                    {['JD', 'MK', 'AR', 'SL'][i]}
                  </div>
                ))}
              </div>
              <span>Trusted by 2,000+ fleet operators</span>
            </div>
          </div>
        </div>

        {/* Right - Login Form */}
        <div className="flex-1 flex items-center justify-center p-6">
          <div className={`w-full max-w-md transition-all duration-1000 delay-200 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            {/* Mobile logo */}
            <div className="lg:hidden text-center mb-8">
              <div className="inline-flex w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-400 to-purple-600 items-center justify-center mb-4 shadow-xl">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <h1 className="text-3xl font-bold gradient-text">DriveGuard AI Pro</h1>
              <p className="text-gray-500 mt-1 text-sm">Driver Monitoring System</p>
            </div>

            <div className="card p-8 md:p-10 glow">
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-white">Welcome back</h2>
                <p className="text-gray-400 mt-1.5">Sign in to your account to continue</p>
              </div>

              {error && (
                <div className="flex items-center gap-3 bg-danger-500/10 border border-danger-500/20 rounded-xl px-4 py-3 mb-6 text-sm text-danger-400 animate-slide-down">
                  <div className="w-1.5 h-1.5 rounded-full bg-danger-500 shrink-0"></div>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Email address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3.5 bg-[#060b18] border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500/50 transition-all text-sm"
                    placeholder="you@example.com"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
                  <div className="relative">
                    <input
                      type={show ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-4 py-3.5 pr-12 bg-[#060b18] border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500/50 transition-all text-sm"
                      placeholder="Enter your password"
                      required
                    />
                    <button type="button" onClick={() => setShow(!show)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors">
                      {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full flex items-center justify-center gap-2 text-sm"
                >
                  {loading ? (
                    <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> Signing in...</>
                  ) : (
                    <><span>Sign in</span> <ArrowRight className="w-4 h-4" /></>
                  )}
                </button>

                <p className="text-center text-sm text-gray-500">
                  Don't have an account?{' '}
                  <Link href="/register" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">Create one</Link>
                </p>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5"></div></div>
                  <div className="relative flex justify-center text-xs"><span className="px-4 bg-[#0f172a] text-gray-600">Demo credentials</span></div>
                </div>
                <p className="text-center text-xs text-gray-600 bg-[#060b18] rounded-lg py-2.5 border border-white/5 font-mono">
                  driver@test.com / admin123
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
