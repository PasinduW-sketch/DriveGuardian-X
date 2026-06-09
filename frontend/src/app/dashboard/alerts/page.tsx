'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { setAlerts, markAsRead } from '@/lib/slices/alertSlice';
import { Bell, AlertTriangle, Info, CheckCircle, X, Clock, ChevronRight } from 'lucide-react';

export default function AlertsPage() {
  const dispatch = useAppDispatch();
  const { alerts, unreadCount } = useAppSelector((s) => s.alerts);

  useEffect(() => { api.get('/alerts').then(r => dispatch(setAlerts(r.data))).catch(console.error); }, [dispatch]);

  const handleMarkRead = async (id: string) => {
    try { await api.put(`/alerts/${id}/read`); dispatch(markAsRead(id)); } catch (err) { console.error(err); }
  };

  const getSeverityStyle = (severity: string) => {
    const map: Record<string, string> = { critical: 'bg-danger-500/20 text-danger-400 border-danger-500/30', dangerous: 'bg-danger-500/10 text-danger-400 border-danger-500/20', warning: 'bg-warning-500/20 text-warning-400 border-warning-500/30', info: 'bg-primary-500/20 text-primary-400 border-primary-500/30' };
    return map[severity] || 'bg-white/5 text-gray-400 border-white/10';
  };

  const getAlertIcon = (severity: string) => {
    switch (severity) {
      case 'critical': case 'dangerous': return <AlertTriangle className="w-5 h-5 text-danger-400" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-warning-400" />;
      default: return <Info className="w-5 h-5 text-primary-400" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            <span className="gradient-text">Alerts</span>
          </h1>
          <p className="text-gray-500 mt-1">Driver safety alerts and notifications</p>
        </div>
        <div className="glass px-4 py-2 rounded-xl border border-white/5 flex items-center gap-2">
          <Bell className="w-4 h-4 text-primary-400" />
          <span className="text-sm text-white font-medium">{unreadCount} unread</span>
          <span className="text-xs text-gray-500">| {alerts.length} total</span>
        </div>
      </div>

      <div className="glass rounded-2xl border border-white/5 overflow-hidden">
        {alerts.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-2xl bg-success-500/10 mx-auto mb-5 flex items-center justify-center border border-success-500/20">
              <CheckCircle className="w-10 h-10 text-success-400" />
            </div>
            <p className="text-xl text-white font-medium">All Clear</p>
            <p className="text-gray-500 mt-1">No alerts to show right now.</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {alerts.map((alert: any) => (
              <div key={alert.id} className={`p-5 transition-all duration-300 ${!alert.read ? 'bg-primary-500/5' : ''} hover:bg-white/5`}>
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${getSeverityStyle(alert.severity)}`}>
                    {getAlertIcon(alert.severity)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className={`px-2.5 py-0.5 rounded-lg text-xs font-medium border ${getSeverityStyle(alert.severity)}`}>
                        {alert.severity?.toUpperCase()}
                      </span>
                      <span className="text-xs text-gray-500 font-medium">{alert.alertType?.replace(/_/g, ' ')}</span>
                      {!alert.read && <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse"></span>}
                    </div>
                    <p className="text-sm text-white font-medium">{alert.message || 'Alert triggered'}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {new Date(alert.createdAt).toLocaleString()}
                      </span>
                      {alert.location && <span>📍 {alert.location}</span>}
                    </div>
                  </div>
                  {!alert.read && (
                    <button onClick={() => handleMarkRead(alert.id)} className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all flex items-center justify-center shrink-0">
                      <CheckCircle className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
