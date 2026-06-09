'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { LayoutDashboard, Activity, Map, Bell, Settings, LogOut, Shield, ChevronLeft, ChevronRight, Menu, X, Users } from 'lucide-react';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/dashboard/monitoring', icon: Activity, label: 'Live Monitoring' },
  { href: '/dashboard/analytics', icon: Activity, label: 'Analytics' },
  { href: '/dashboard/map', icon: Map, label: 'GPS Tracking' },
  { href: '/dashboard/alerts', icon: Bell, label: 'Alerts' },
  { href: '/dashboard/settings', icon: Settings, label: 'Settings' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); const t = localStorage.getItem('token'); const u = localStorage.getItem('user'); if (!t) router.push('/login'); else if (u) setUser(JSON.parse(u)); }, [router]);

  const handleLogout = () => { localStorage.removeItem('token'); localStorage.removeItem('user'); router.push('/login'); };

  return (
    <div className="flex h-screen bg-[#0a0f1e] overflow-hidden">
      {/* Mobile overlay */}
      {mobileOpen && <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden" onClick={() => setMobileOpen(false)}></div>}

      {/* Mobile toggle */}
      <button onClick={() => setMobileOpen(true)} className={`fixed top-4 left-4 z-50 lg:hidden bg-[#1e293b] p-2.5 rounded-xl border border-surface-border transition-all duration-500 ${mounted ? 'opacity-100' : 'opacity-0'}`}>
        <Menu className="w-5 h-5 text-white" />
      </button>

      {/* Sidebar */}
      <aside className={`fixed lg:relative z-50 h-full ${collapsed ? 'w-20' : 'w-64'} bg-[#0f1629] border-r border-white/5 flex flex-col shrink-0 transition-all duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="p-4 flex items-center justify-between border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center shadow-lg shadow-primary-500/25">
              <Shield className="w-5 h-5 text-white" />
            </div>
            {!collapsed && <div><h2 className="text-sm font-bold text-white">DriveGuard</h2><p className="text-xs text-gray-500">AI Pro v2.0</p></div>}
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => setMobileOpen(false)} className="p-1.5 rounded-lg hover:bg-white/5 text-gray-400 lg:hidden"><X className="w-4 h-4" /></button>
            <button onClick={() => setCollapsed(!collapsed)} className="hidden lg:block p-1.5 rounded-lg hover:bg-white/5 text-gray-400 transition-colors">
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto mt-2">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'} px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                pathname === item.href
                  ? 'bg-primary-500/15 text-primary-400 border border-primary-500/20'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          ))}
        </nav>

        <div className="p-3 border-t border-white/5">
          <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'} px-3 py-3`}>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-purple-500 flex items-center justify-center text-white text-sm font-bold shrink-0">
              {user?.name?.charAt(0) || 'D'}
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">{user?.name || 'Driver'}</p>
                <p className="text-xs text-gray-500 truncate">{user?.email || ''}</p>
              </div>
            )}
          </div>
          <button onClick={handleLogout} className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'} w-full px-3 py-3 rounded-xl text-sm text-gray-500 hover:text-danger-400 hover:bg-danger-500/10 transition-all duration-200`}>
            <LogOut className="w-5 h-5" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className={`flex-1 overflow-y-auto bg-[#0a0f1e] transition-all duration-300 pt-16 lg:pt-0`}>
        <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto animate-fade-in">
          {children}
        </div>
      </main>
    </div>
  );
}
