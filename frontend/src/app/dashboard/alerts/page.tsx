'use client';
import { useEffect } from 'react';
import api from '@/lib/api';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { setAlerts, markAsRead } from '@/lib/slices/alertSlice';
import { Bell, AlertTriangle, Info, CheckCircle, Clock } from 'lucide-react';

export default function AlertsPage() {
  const dispatch = useAppDispatch();
  const { alerts, unreadCount } = useAppSelector((s) => s.alerts);
  useEffect(() => { api.get('/alerts').then(r => dispatch(setAlerts(r.data))).catch(console.error); }, [dispatch]);

  const handleRead = async (id: string) => { try { await api.put(`/alerts/${id}/read`); dispatch(markAsRead(id)); } catch (e) {} };

  const severityMeta = (s: string) => {
    const m: Record<string, { color: string; bg: string; border: string; icon: any }> = {
      critical: { color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', icon: AlertTriangle },
      dangerous: { color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', icon: AlertTriangle },
      warning: { color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', icon: AlertTriangle },
      info: { color: 'text-primary-400', bg: 'bg-primary-500/10', border: 'border-primary-500/20', icon: Info },
    };
    return m[s] || { color: 'text-gray-400', bg: 'bg-white/5', border: 'border-white/10', icon: Info };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-white tracking-tight"><span className="gradient-text">Alerts</span></h1>
          <p className="text-gray-500 mt-1">Driver safety alerts and notifications</p>
        </div>
        <div className="card px-4 py-2 flex items-center gap-2">
          <Bell className="w-4 h-4 text-primary-400" />
          <span className="text-sm text-white font-medium">{unreadCount} unread</span>
          <span className="text-xs text-gray-600">| {alerts.length} total</span>
        </div>
      </div>

      <div className="card overflow-hidden">
        {alerts.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-2xl bg-emerald-500/10 mx-auto mb-5 flex items-center justify-center border border-emerald-500/20">
              <CheckCircle className="w-10 h-10 text-emerald-400" />
            </div>
            <p className="text-xl text-white font-medium">All Clear</p>
            <p className="text-gray-500 mt-1">No alerts to show right now.</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {alerts.map((alert: any) => {
              const meta = severityMeta(alert.severity);
              const Icon = meta.icon;
              return (
                <div key={alert.id} className={`p-5 transition-all duration-300 ${!alert.read ? 'bg-primary-500/[0.02]' : ''} hover:bg-white/[0.02]`}>
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-xl ${meta.bg} ${meta.border} flex items-center justify-center shrink-0`}>
                      <Icon className={`w-5 h-5 ${meta.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <span className={`px-2.5 py-0.5 rounded-lg text-xs font-medium border ${meta.bg} ${meta.border} ${meta.color}`}>
                          {alert.severity?.toUpperCase()}
                        </span>
                        <span className="text-xs text-gray-600 font-medium">{alert.alertType?.replace(/_/g, ' ')}</span>
                        {!alert.read && <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse"></span>}
                      </div>
                      <p className="text-sm text-gray-300 font-medium">{alert.message || 'Alert triggered'}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-600">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(alert.createdAt).toLocaleString()}</span>
                        {alert.location && <span>📍 {alert.location}</span>}
                      </div>
                    </div>
                    {!alert.read && (
                      <button onClick={() => handleRead(alert.id)} className="w-10 h-10 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] text-gray-500 hover:text-white transition-all flex items-center justify-center shrink-0 border border-white/5">
                        <CheckCircle className="w-4 h-4" />
                      </button>
                    )}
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
