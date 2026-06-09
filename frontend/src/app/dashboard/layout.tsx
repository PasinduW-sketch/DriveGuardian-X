'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard, Activity, Map, Bell, Settings, LogOut,
  Shield, ChevronLeft, ChevronRight, Menu, X, Users, Sparkles
} from 'lucide-react';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', desc: 'Overview' },
  { href: '/dashboard/monitoring', icon: Activity, label: 'Live Monitoring', desc: 'Camera & AI' },
  { href: '/dashboard/analytics', icon: Sparkles, label: 'Analytics', desc: 'Reports' },
  { href: '/dashboard/map', icon: Map, label: 'GPS Tracking', desc: 'Locations' },
  { href: '/dashboard/alerts', icon: Bell, label: 'Alerts', desc: 'Notifications' },
  { href: '/dashboard/settings', icon: Settings, label: 'Settings', desc: 'Preferences' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const token = localStorage.getItem('token');
    const u = localStorage.getItem('user');
    if (!token) router.push('/login');
    else if (u) setUser(JSON.parse(u));
  }, [router]);

  const handleLogout = () => { localStorage.removeItem('token'); localStorage.removeItem('user'); router.push('/login'); };

  return (
    <div className="flex h-screen bg-[#060b18] overflow-hidden">
      {mobileOpen && <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden" onClick={() => setMobileOpen(false)}></div>}

      <button onClick={() => setMobileOpen(true)} className={`fixed top-4 left-4 z-50 lg:hidden bg-[#0f172a] p-2.5 rounded-xl border border-white/5 transition-all duration-500 ${mounted ? 'opacity-100' : 'opacity-0'}`}>
        <Menu className="w-5 h-5 text-white" />
      </button>

      {/* Sidebar */}
      <aside className={`fixed lg:relative z-50 h-full ${collapsed ? 'w-[72px]' : 'w-64'} bg-[#0a1025] border-r border-white/5 flex flex-col shrink-0 transition-all duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        {/* Logo */}
        <div className="px-4 h-16 flex items-center justify-between border-b border-white/5">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-400 to-purple-600 flex items-center justify-center shadow-lg shadow-primary-500/20">
              <Shield className="w-5 h-5 text-white" />
            </div>
            {!collapsed && (
              <div>
                <h2 className="text-sm font-bold text-white tracking-tight">DriveGuard</h2>
                <p className="text-[10px] text-gray-600 font-medium">AI Pro v2.0</p>
              </div>
            )}
          </Link>
          <div className="flex items-center gap-1">
            <button onClick={() => setMobileOpen(false)} className="lg:hidden p-1.5 rounded-lg hover:bg-white/5 text-gray-500"><X className="w-4 h-4" /></button>
            <button onClick={() => setCollapsed(!collapsed)} className="hidden lg:block p-1.5 rounded-lg hover:bg-white/5 text-gray-500 transition-colors">
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`group flex items-center ${collapsed ? 'justify-center' : 'gap-3'} px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  active
                    ? 'bg-gradient-to-r from-primary-500/15 to-purple-500/10 text-primary-400 border border-primary-500/10'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-white/[0.03]'
                }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 ${
                  active ? 'bg-gradient-to-br from-primary-500/20 to-purple-500/20' : ''
                }`}>
                  <item.icon className="w-[18px] h-[18px]" />
                </div>
                {!collapsed && (
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">{item.label}</p>
                    <p className="text-[10px] text-gray-600 group-hover:text-gray-500 transition-colors">{item.desc}</p>
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div className="px-3 py-3 border-t border-white/5">
          <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'} px-3 py-2`}>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-lg">
              {user?.name?.charAt(0) || 'D'}
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{user?.name || 'Driver'}</p>
                <p className="text-[11px] text-gray-600 truncate">{user?.email || ''}</p>
              </div>
            )}
          </div>
          <button onClick={handleLogout} className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'} w-full px-3 py-2.5 rounded-xl text-sm text-gray-500 hover:text-danger-400 hover:bg-danger-500/5 transition-all duration-200 mt-1`}>
            <LogOut className="w-4 h-4" />
            {!collapsed && <span>Sign out</span>}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto bg-[#060b18] pt-16 lg:pt-0">
        <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto animate-fade-in">
          {children}
        </div>
      </main>
    </div>
  );
}
