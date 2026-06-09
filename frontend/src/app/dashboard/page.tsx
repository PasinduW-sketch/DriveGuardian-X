'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { connectSocket } from '@/lib/socket';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { updateRiskScore, setDriverStatus, setEmotion, setAttentionScore } from '@/lib/slices/monitoringSlice';
import { addAlert } from '@/lib/slices/alertSlice';
import {
  Activity, AlertTriangle, Car, Brain, Eye, Smartphone,
  Clock, Shield, ArrowUp, ArrowDown, Bell
} from 'lucide-react';

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const { riskScore, riskLevel, driverStatus, emotion, attentionScore } = useAppSelector((s) => s.monitoring);
  const { unreadCount, latestAlert } = useAppSelector((s) => s.alerts);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    api.get('/analytics/dashboard').then((res) => setStats(res.data)).catch(console.error);
  }, []);

  useEffect(() => {
    const socket = connectSocket();
    socket.on('monitoring', (data) => {
      if (data.riskScore !== undefined) {
        dispatch(updateRiskScore({ score: data.riskScore, level: data.riskLevel || 'safe' }));
      }
      if (data.driverStatus) dispatch(setDriverStatus(data.driverStatus));
      if (data.emotion) dispatch(setEmotion({ emotion: data.emotion, confidence: data.confidence || 0 }));
      if (data.attentionScore !== undefined) dispatch(setAttentionScore(data.attentionScore));
    });
    socket.on('alert', (data) => dispatch(addAlert(data)));
    return () => { socket.off('monitoring'); socket.off('alert'); };
  }, [dispatch]);

  const getRiskColor = (level: string) => {
    const colors = { safe: 'text-success', moderate: 'text-warning', warning: 'text-warning', dangerous: 'text-danger', critical: 'text-danger' };
    return colors[level as keyof typeof colors] || 'text-gray-400';
  };

  const getRiskBg = (level: string) => {
    const colors = { safe: 'bg-success/10 border-success/30', moderate: 'bg-warning/10 border-warning/30', warning: 'bg-warning/10 border-warning/30', dangerous: 'bg-danger/10 border-danger/30', critical: 'bg-danger/10 border-danger/30' };
    return colors[level as keyof typeof colors] || 'bg-surface-card border-surface-border';
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">Real-time driver monitoring overview</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Bell className="w-6 h-6 text-gray-400" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-danger text-white text-xs rounded-full flex items-center justify-center font-bold">
                {unreadCount}
              </span>
            )}
          </div>
          <div className={`px-4 py-2 rounded-xl border ${getRiskBg(riskLevel)}`}>
            <span className={`text-sm font-bold uppercase ${getRiskColor(riskLevel)}`}>
              {riskLevel || 'Safe'}
            </span>
          </div>
        </div>
      </div>

      {latestAlert && (
        <div className="bg-danger/10 border border-danger/30 rounded-xl p-4 flex items-center gap-3 animate-slide-up">
          <AlertTriangle className="w-5 h-5 text-danger shrink-0" />
          <p className="text-sm text-danger-400">{latestAlert.message}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Shield} label="Risk Score" value={`${riskScore}/100`} color={getRiskColor(riskLevel)} />
        <StatCard icon={Eye} label="Attention Score" value={`${attentionScore}%`} color={attentionScore > 70 ? 'text-success' : 'text-warning'} />
        <StatCard icon={Brain} label="Emotion" value={emotion} color="text-primary" sub={driverStatus} />
        <StatCard icon={Activity} label="Status" value={driverStatus} color={driverStatus === 'focusing' ? 'text-success' : 'text-warning'} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-surface-card rounded-2xl border border-surface-border p-6">
          <h3 className="text-lg font-semibold text-white mb-4">System Overview</h3>
          {stats ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="bg-surface-dark rounded-xl p-4 border border-surface-border">
                <p className="text-gray-400 text-sm">Active Sessions</p>
                <p className="text-2xl font-bold text-white mt-1">{stats.activeSessions}</p>
              </div>
              <div className="bg-surface-dark rounded-xl p-4 border border-surface-border">
                <p className="text-gray-400 text-sm">Total Alerts</p>
                <p className="text-2xl font-bold text-white mt-1">{stats.totalAlerts}</p>
              </div>
              <div className="bg-surface-dark rounded-xl p-4 border border-surface-border">
                <p className="text-gray-400 text-sm">Total Drivers</p>
                <p className="text-2xl font-bold text-white mt-1">{stats.totalDrivers}</p>
              </div>
              <div className="bg-surface-dark rounded-xl p-4 border border-surface-border">
                <p className="text-gray-400 text-sm">Avg Risk Score</p>
                <p className="text-2xl font-bold text-white mt-1">{stats.avgRiskScore}</p>
              </div>
              <div className="bg-surface-dark rounded-xl p-4 border border-surface-border">
                <p className="text-gray-400 text-sm">Phone Usage</p>
                <p className="text-2xl font-bold text-warning mt-1">--</p>
              </div>
              <div className="bg-surface-dark rounded-xl p-4 border border-surface-border">
                <p className="text-gray-400 text-sm">Distractions</p>
                <p className="text-2xl font-bold text-danger mt-1">--</p>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-40">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
            </div>
          )}
        </div>

        <div className="bg-surface-card rounded-2xl border border-surface-border p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Risk Meter</h3>
          <div className="flex flex-col items-center">
            <div className="relative w-40 h-40 mb-4">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="#1e293b" strokeWidth="8" />
                <circle
                  cx="50" cy="50" r="45" fill="none"
                  stroke={riskScore > 70 ? '#dc2626' : riskScore > 40 ? '#f59e0b' : '#16a34a'}
                  strokeWidth="8" strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 45}`}
                  strokeDashoffset={`${2 * Math.PI * 45 * (1 - riskScore / 100)}`}
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <p className="text-4xl font-bold text-white">{riskScore}</p>
                  <p className="text-xs text-gray-400 mt-1">/ 100</p>
                </div>
              </div>
            </div>
            <div className={`px-4 py-2 rounded-lg border text-sm font-bold uppercase ${getRiskBg(riskLevel)} ${getRiskColor(riskLevel)}`}>
              {riskLevel || 'Safe'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color, sub }: { icon: any; label: string; value: string | number; color: string; sub?: string }) {
  return (
    <div className="bg-surface-card rounded-2xl border border-surface-border p-5">
      <div className="flex items-center justify-between mb-3">
        <p className="text-gray-400 text-sm">{label}</p>
        <Icon className={`w-5 h-5 ${color}`} />
      </div>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
    </div>
  );
}
