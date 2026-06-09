'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { setAlerts, markAsRead } from '@/lib/slices/alertSlice';
import { Bell, AlertTriangle, Info, CheckCircle, X, Clock } from 'lucide-react';

export default function AlertsPage() {
  const dispatch = useAppDispatch();
  const { alerts, unreadCount } = useAppSelector((s) => s.alerts);

  useEffect(() => {
    api.get('/alerts').then((r) => dispatch(setAlerts(r.data))).catch(console.error);
  }, [dispatch]);

  const handleMarkRead = async (id: string) => {
    try {
      await api.put(`/alerts/${id}/read`);
      dispatch(markAsRead(id));
    } catch (err) { console.error(err); }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'critical': case 'dangerous': return <AlertTriangle className="w-5 h-5 text-danger" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-warning" />;
      default: return <Info className="w-5 h-5 text-primary" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    const colors: Record<string, string> = { critical: 'bg-danger/20 text-danger border-danger/30', dangerous: 'bg-danger/10 text-danger-400 border-danger/20', warning: 'bg-warning/20 text-warning border-warning/30', info: 'bg-primary/20 text-primary border-primary/30' };
    return colors[severity] || 'bg-surface-border text-gray-400';
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Alerts</h1>
          <p className="text-gray-400 text-sm mt-1">Driver safety alerts and notifications</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-surface-card rounded-xl border border-surface-border">
          <Bell className="w-4 h-4 text-primary" />
          <span className="text-sm text-white font-medium">{unreadCount} unread</span>
        </div>
      </div>

      <div className="bg-surface-card rounded-2xl border border-surface-border overflow-hidden">
        {alerts.length === 0 ? (
          <div className="text-center py-16">
            <CheckCircle className="w-16 h-16 mx-auto mb-4 text-success opacity-50" />
            <p className="text-xl text-white font-medium">No Alerts</p>
            <p className="text-gray-400 mt-1">All clear! No incidents reported.</p>
          </div>
        ) : (
          <div className="divide-y divide-surface-border">
            {alerts.map((alert: any) => (
              <div key={alert.id} className={`p-5 transition-colors ${!alert.read ? 'bg-primary/5' : ''} hover:bg-surface-dark`}>
                <div className="flex items-start gap-4">
                  <div className="mt-1">{getAlertIcon(alert.severity)}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2.5 py-0.5 rounded-lg text-xs font-medium border ${getSeverityColor(alert.severity)}`}>
                        {alert.severity?.toUpperCase()}
                      </span>
                      <span className="text-xs text-gray-500">{alert.alertType?.replace(/_/g, ' ')}</span>
                      {!alert.read && <span className="w-2 h-2 rounded-full bg-primary"></span>}
                    </div>
                    <p className="text-sm text-white font-medium">{alert.message || 'Alert triggered'}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{new Date(alert.createdAt).toLocaleString()}</span>
                      {alert.location && <span>📍 {alert.location}</span>}
                    </div>
                  </div>
                  {!alert.read && (
                    <button onClick={() => handleMarkRead(alert.id)} className="p-2 rounded-lg hover:bg-surface-border text-gray-400 hover:text-white transition-colors">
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
