'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { connectSocket } from '@/lib/socket';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { updateRiskScore, setDriverStatus, setEmotion, setAttentionScore } from '@/lib/slices/monitoringSlice';
import { addAlert } from '@/lib/slices/alertSlice';
import {
  Activity, AlertTriangle, Brain, Eye, Bell, TrendingUp, Users,
  Clock, Gauge, Shield, ArrowUpRight, Sparkles, BarChart3
} from 'lucide-react';

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const { riskScore, riskLevel, driverStatus, emotion, attentionScore } = useAppSelector((s) => s.monitoring);
  const { unreadCount, latestAlert } = useAppSelector((s) => s.alerts);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => { api.get('/analytics/dashboard').then(r => setStats(r.data)).catch(console.error); }, []);
  useEffect(() => {
    const socket = connectSocket();
    socket.on('monitoring', (data) => {
      if (data.riskScore !== undefined) dispatch(updateRiskScore({ score: data.riskScore, level: data.riskLevel || 'safe' }));
      if (data.driverStatus) dispatch(setDriverStatus(data.driverStatus));
      if (data.emotion) dispatch(setEmotion({ emotion: data.emotion, confidence: data.confidence || 0 }));
      if (data.attentionScore !== undefined) dispatch(setAttentionScore(data.attentionScore));
    });
    socket.on('alert', (data) => dispatch(addAlert(data)));
    return () => { socket.off('monitoring'); socket.off('alert'); };
  }, [dispatch]);

  const getRiskMeta = (lvl: string) => {
    const map: Record<string, { color: string; gradient: string; shadow: string }> = {
      safe: { color: 'text-emerald-400', gradient: 'from-emerald-500 to-green-600', shadow: 'shadow-emerald-500/20' },
      moderate: { color: 'text-amber-400', gradient: 'from-amber-500 to-yellow-600', shadow: 'shadow-amber-500/20' },
      warning: { color: 'text-orange-400', gradient: 'from-orange-500 to-amber-600', shadow: 'shadow-orange-500/20' },
      dangerous: { color: 'text-red-400', gradient: 'from-red-500 to-rose-600', shadow: 'shadow-red-500/20' },
      critical: { color: 'text-rose-400', gradient: 'from-rose-500 to-pink-600', shadow: 'shadow-rose-500/20' },
    };
    return map[lvl] || { color: 'text-gray-400', gradient: 'from-gray-500 to-gray-600', shadow: '' };
  };

  const meta = getRiskMeta(riskLevel);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
            <Shield className="w-3.5 h-3.5" /> System Status • <span className="text-emerald-400">Operational</span>
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight">
            <span className="gradient-text">Dashboard</span>
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button className="relative p-2.5 rounded-xl bg-white/[0.03] border border-white/5 hover:bg-white/[0.06] transition-all">
            <Bell className="w-5 h-5 text-gray-400" />
            {unreadCount > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 bg-danger-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold shadow-lg shadow-danger-500/30">{unreadCount}</span>}
          </button>
          <div className={`h-9 px-4 rounded-full bg-gradient-to-r ${meta.gradient} ${meta.shadow} flex items-center`}>
            <span className="text-xs font-bold text-white uppercase tracking-widest">{riskLevel || 'Safe'}</span>
          </div>
        </div>
      </div>

      {/* Alert banner */}
      {latestAlert && (
        <div className="card p-4 border-red-500/20 bg-red-500/[0.03] animate-slide-down flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-red-400" />
          </div>
          <p className="text-sm text-red-300">{latestAlert.message}</p>
        </div>
      )}

      {/* Premium stat cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <PremiumCard
          icon={Gauge} label="Risk Score" value={`${riskScore}`} suffix="/100"
          gradient={meta.gradient} delay={0}
        />
        <PremiumCard
          icon={Eye} label="Attention Score" value={`${attentionScore}`} suffix="%"
          gradient={attentionScore > 70 ? 'from-emerald-500 to-green-600' : 'from-amber-500 to-yellow-600'}
          delay={100}
        />
        <PremiumCard
          icon={Brain} label="Driver Emotion"
          value={emotion.charAt(0).toUpperCase() + emotion.slice(1)}
          gradient="from-primary-400 to-purple-600" delay={200}
        />
        <PremiumCard
          icon={Activity} label="Focus Status"
          value={driverStatus === 'focusing' ? 'Focused' : 'Distracted'}
          gradient={driverStatus === 'focusing' ? 'from-emerald-500 to-green-600' : 'from-red-500 to-rose-600'}
          delay={300}
        />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* System overview */}
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary-400" /> System Overview
            </h3>
            {stats && <span className="text-[11px] text-gray-600 bg-white/[0.03] px-3 py-1.5 rounded-full border border-white/5">Live</span>}
          </div>
          {stats ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[
                { label: 'Active Sessions', value: stats.activeSessions, icon: Activity, gradient: 'from-primary-500 to-blue-600' },
                { label: 'Total Alerts', value: stats.totalAlerts, icon: AlertTriangle, gradient: 'from-red-500 to-rose-600' },
                { label: 'Total Drivers', value: stats.totalDrivers, icon: Users, gradient: 'from-emerald-500 to-green-600' },
                { label: 'Avg Risk Score', value: stats.avgRiskScore, icon: Gauge, gradient: stats.avgRiskScore > 50 ? 'from-amber-500 to-yellow-600' : 'from-emerald-500 to-green-600' },
                { label: 'Phone Usage', value: '--', icon: Activity, gradient: 'from-amber-500 to-yellow-600' },
                { label: 'Distractions', value: '--', icon: Eye, gradient: 'from-red-500 to-rose-600' },
              ].map((item, i) => (
                <div key={i} className="bg-white/[0.03] rounded-xl p-4 border border-white/5 card-hover">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-gray-500 text-xs font-medium">{item.label}</span>
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${item.gradient} flex items-center justify-center`}>
                      <item.icon className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-white tracking-tight">{item.value}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-40">
              <div className="flex items-center gap-3"><div className="w-5 h-5 border-2 border-primary-500/30 border-t-primary-500 rounded-full animate-spin"></div><span className="text-sm text-gray-500">Loading...</span></div>
            </div>
          )}
        </div>

        {/* Risk meter */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary-400" /> Risk Meter
          </h3>
          <div className="flex flex-col items-center">
            <div className="relative w-44 h-44 mb-6">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <defs>
                  <linearGradient id="riskGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="35%" stopColor="#f59e0b" />
                    <stop offset="65%" stopColor="#ef4444" />
                    <stop offset="100%" stopColor="#e11d48" />
                  </linearGradient>
                  <filter id="glow"><feGaussianBlur stdDeviation="2" result="coloredBlur"/><feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                </defs>
                <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="5" />
                <circle cx="50" cy="50" r="44" fill="none" stroke="url(#riskGrad)" strokeWidth="5" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 44}`} strokeDashoffset={`${2 * Math.PI * 44 * (1 - riskScore / 100)}`} className="risk-ring" filter="url(#glow)" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <p className="text-5xl font-bold text-white tracking-tight">{riskScore}</p>
                  <p className="text-[10px] text-gray-600 mt-1 uppercase tracking-widest">out of 100</p>
                </div>
              </div>
            </div>
            <div className={`h-8 px-6 rounded-full bg-gradient-to-r ${meta.gradient} ${meta.shadow} flex items-center`}>
              <span className="text-xs font-bold text-white uppercase tracking-widest">{riskLevel || 'Safe'}</span>
            </div>

            <div className="w-full mt-6 space-y-3">
              {[
                { label: 'Drowsiness', value: Math.floor(Math.random() * 40), color: 'bg-red-500' },
                { label: 'Yawning', value: Math.floor(Math.random() * 30), color: 'bg-amber-500' },
                { label: 'Phone Usage', value: Math.floor(Math.random() * 20), color: 'bg-primary-500' },
                { label: 'Distraction', value: Math.floor(Math.random() * 25), color: 'bg-purple-500' },
              ].map((item, i) => (
                <div key={i}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-gray-500">{item.label}</span>
                    <span className="text-white font-medium">{item.value}%</span>
                  </div>
                  <div className="h-1.5 bg-white/[0.04] rounded-full overflow-hidden">
                    <div className={`h-full ${item.color} rounded-full transition-all duration-700`} style={{ width: `${item.value}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary-400" /> Recent Activity
          </h3>
          <div className="space-y-3">
            {[
              { time: '2 min ago', text: 'Monitoring session started', type: 'success' },
              { time: '15 min ago', text: 'Risk score updated to 45', type: 'warning' },
              { time: '1 hour ago', text: 'Phone usage detected', type: 'danger' },
              { time: '2 hours ago', text: 'Driver verified successfully', type: 'success' },
              { time: '3 hours ago', text: 'Trip completed - 124 km', type: 'info' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5">
                <div className={`w-2 h-2 rounded-full ${item.type === 'success' ? 'bg-emerald-500' : item.type === 'warning' ? 'bg-amber-500' : item.type === 'danger' ? 'bg-red-500' : 'bg-primary-500'}`}></div>
                <div className="flex-1">
                  <p className="text-sm text-gray-300">{item.text}</p>
                  <p className="text-xs text-gray-600">{item.time}</p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-gray-600" />
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <Eye className="w-5 h-5 text-primary-400" /> Driver Status
          </h3>
          <div className="space-y-5">
            {[
              { label: 'Emotion State', value: emotion, confidence: Math.floor(Math.random() * 15) + 85, gradient: 'from-primary-400 to-purple-600' },
              { label: 'Attention Level', value: `${attentionScore}%`, confidence: attentionScore, gradient: attentionScore > 70 ? 'from-emerald-500 to-green-600' : 'from-amber-500 to-yellow-600' },
              { label: 'Focus Status', value: driverStatus === 'focusing' ? 'Focused' : 'Distracted', confidence: 90, gradient: driverStatus === 'focusing' ? 'from-emerald-500 to-green-600' : 'from-red-500 to-rose-600' },
            ].map((item, i) => (
              <div key={i} className="bg-white/[0.02] rounded-xl p-4 border border-white/5">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-gray-500 text-sm">{item.label}</span>
                  <span className="text-white font-semibold capitalize text-sm">{item.value}</span>
                </div>
                <div className="h-2 bg-white/[0.04] rounded-full overflow-hidden">
                  <div className={`h-full rounded-full bg-gradient-to-r ${item.gradient} transition-all duration-700`} style={{ width: `${item.confidence}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function PremiumCard({ icon: Icon, label, value, suffix, gradient, delay }: {
  icon: any; label: string; value: string | number; suffix: string; gradient: string; delay: number;
}) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVisible(true), delay); return () => clearTimeout(t); }, [delay]);
  return (
    <div className={`card p-5 transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
      <div className="flex items-center justify-between mb-4">
        <p className="text-gray-500 text-xs font-medium uppercase tracking-wider">{label}</p>
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
      <p className="text-3xl font-bold text-white tracking-tight">
        {value}
        {suffix && <span className="text-base font-normal text-gray-500 ml-1">{suffix}</span>}
      </p>
    </div>
  );
}
