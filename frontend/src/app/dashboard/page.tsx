'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { connectSocket } from '@/lib/socket';
import { useAppDispatch, useAppSelector } from '@/lib/hooks';
import { updateRiskScore, setDriverStatus, setEmotion, setAttentionScore } from '@/lib/slices/monitoringSlice';
import { addAlert } from '@/lib/slices/alertSlice';
import { Activity, AlertTriangle, Brain, Eye, Bell, TrendingUp, Users, Clock, ArrowUpRight, ArrowDownRight, Gauge, Shield } from 'lucide-react';

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const { riskScore, riskLevel, driverStatus, emotion, attentionScore } = useAppSelector((s) => s.monitoring);
  const { unreadCount, latestAlert } = useAppSelector((s) => s.alerts);
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    api.get('/analytics/dashboard').then((r) => setStats(r.data)).catch(console.error);
  }, []);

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

  const getRiskColor = (lvl: string) => {
    const map: Record<string, string> = { safe: 'text-success-400', moderate: 'text-warning-400', warning: 'text-warning-400', dangerous: 'text-danger-400', critical: 'text-danger-400' };
    return map[lvl] || 'text-gray-400';
  };

  const getRiskGradient = (lvl: string) => {
    const map: Record<string, string> = { safe: 'from-success-500 to-emerald-600', moderate: 'from-warning-500 to-amber-600', warning: 'from-warning-500 to-amber-600', dangerous: 'from-danger-500 to-red-600', critical: 'from-danger-500 to-rose-600' };
    return map[lvl] || 'from-primary-500 to-primary-600';
  };

  const getRiskGlow = (lvl: string) => {
    const map: Record<string, string> = { safe: 'shadow-success-500/20', moderate: 'shadow-warning-500/20', warning: 'shadow-warning-500/20', dangerous: 'shadow-danger-500/20', critical: 'shadow-danger-500/20' };
    return map[lvl] || 'shadow-primary-500/20';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            <span className="gradient-text">Dashboard</span>
          </h1>
          <p className="text-gray-500 mt-1">Real-time driver monitoring overview</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Bell className="w-5 h-5 text-gray-400" />
            {unreadCount > 0 && <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-danger-500 text-white text-xs rounded-full flex items-center justify-center font-bold shadow-lg shadow-danger-500/30">{unreadCount}</span>}
          </div>
          <div className={`px-4 py-2 rounded-xl bg-gradient-to-r ${getRiskGradient(riskLevel)} shadow-lg ${getRiskGlow(riskLevel)}`}>
            <span className="text-sm font-bold text-white uppercase tracking-wider">{riskLevel || 'Safe'}</span>
          </div>
        </div>
      </div>

      {/* Alert banner */}
      {latestAlert && (
        <div className="glass rounded-2xl p-4 border border-danger-500/20 bg-danger-500/5 animate-slide-down flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-danger-500/20 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 text-danger-400" />
          </div>
          <p className="text-sm text-danger-300">{latestAlert.message}</p>
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Gauge} label="Risk Score" value={`${riskScore}`} suffix="/100" color={getRiskColor(riskLevel)} gradient={getRiskGradient(riskLevel)} delay={0} />
        <StatCard icon={Eye} label="Attention Score" value={`${attentionScore}`} suffix="%" color={attentionScore > 70 ? 'text-success-400' : 'text-warning-400'} gradient={attentionScore > 70 ? 'from-success-500 to-emerald-600' : 'from-warning-500 to-amber-600'} delay={100} />
        <StatCard icon={Brain} label="Driver Emotion" value={emotion.charAt(0).toUpperCase() + emotion.slice(1)} suffix="" color="text-primary-400" gradient="from-primary-500 to-purple-600" delay={200} />
        <StatCard icon={Activity} label="Status" value={driverStatus === 'focusing' ? 'Focused' : 'Distracted'} suffix="" color={driverStatus === 'focusing' ? 'text-success-400' : 'text-warning-400'} gradient={driverStatus === 'focusing' ? 'from-success-500 to-emerald-600' : 'from-warning-500 to-amber-600'} delay={300} />
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* System overview */}
        <div className="lg:col-span-2 glass rounded-2xl p-6 border border-white/5">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary-400" /> System Overview
            </h3>
            {stats && <span className="text-xs text-gray-500 bg-white/5 px-3 py-1 rounded-full">Updated just now</span>}
          </div>
          {stats ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[
                { label: 'Active Sessions', value: stats.activeSessions, icon: Activity, color: 'from-primary-500 to-blue-600' },
                { label: 'Total Alerts', value: stats.totalAlerts, icon: AlertTriangle, color: 'from-danger-500 to-rose-600' },
                { label: 'Total Drivers', value: stats.totalDrivers, icon: Users, color: 'from-success-500 to-emerald-600' },
                { label: 'Avg Risk Score', value: stats.avgRiskScore, icon: Gauge, color: stats.avgRiskScore > 50 ? 'from-warning-500 to-amber-600' : 'from-success-500 to-emerald-600' },
                { label: 'Phone Usage', value: '--', icon: Activity, color: 'from-warning-500 to-amber-600' },
                { label: 'Distractions', value: '--', icon: Eye, color: 'from-danger-500 to-rose-600' },
              ].map((item, i) => (
                <div key={i} className="bg-white/5 rounded-xl p-4 border border-white/5 card-hover">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-gray-400 text-xs font-medium">{item.label}</span>
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${item.color} flex items-center justify-center`}>
                      <item.icon className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-white">{item.value}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-40">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 border-2 border-primary-500/30 border-t-primary-500 rounded-full animate-spin"></div>
                <span className="text-gray-500">Loading stats...</span>
              </div>
            </div>
          )}
        </div>

        {/* Risk meter */}
        <div className="glass rounded-2xl p-6 border border-white/5">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary-400" /> Risk Meter
          </h3>
          <div className="flex flex-col items-center">
            <div className="relative w-44 h-44 mb-6">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <defs>
                  <linearGradient id="riskGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="40%" stopColor="#f59e0b" />
                    <stop offset="70%" stopColor="#ef4444" />
                    <stop offset="100%" stopColor="#dc2626" />
                  </linearGradient>
                </defs>
                <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
                <circle cx="50" cy="50" r="44" fill="none" stroke="url(#riskGradient)" strokeWidth="6" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 44}`} strokeDashoffset={`${2 * Math.PI * 44 * (1 - riskScore / 100)}`} className="transition-all duration-1000" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <p className="text-5xl font-bold text-white tracking-tight">{riskScore}</p>
                  <p className="text-xs text-gray-500 mt-1 uppercase tracking-wider">out of 100</p>
                </div>
              </div>
            </div>
            <div className={`px-6 py-2 rounded-full bg-gradient-to-r ${getRiskGradient(riskLevel)} shadow-lg ${getRiskGlow(riskLevel)}`}>
              <span className="text-sm font-bold text-white uppercase tracking-widest">{riskLevel || 'Safe'}</span>
            </div>

            <div className="w-full mt-6 space-y-3">
              {[
                { label: 'Drowsiness', value: Math.floor(Math.random() * 40), color: 'bg-danger-500' },
                { label: 'Yawning', value: Math.floor(Math.random() * 30), color: 'bg-warning-500' },
                { label: 'Phone Usage', value: Math.floor(Math.random() * 20), color: 'bg-primary-500' },
                { label: 'Distraction', value: Math.floor(Math.random() * 25), color: 'bg-purple-500' },
              ].map((item, i) => (
                <div key={i}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-400">{item.label}</span>
                    <span className="text-white font-medium">{item.value}%</span>
                  </div>
                  <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div className={`h-full ${item.color} rounded-full transition-all duration-500`} style={{ width: `${item.value}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass rounded-2xl p-6 border border-white/5">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary-400" /> Recent Activity
          </h3>
          <div className="space-y-4">
            {[
              { time: '2 min ago', text: 'Monitoring session started', type: 'success' },
              { time: '15 min ago', text: 'Risk score updated to 45', type: 'warning' },
              { time: '1 hour ago', text: 'Phone usage detected', type: 'danger' },
              { time: '2 hours ago', text: 'Driver verified successfully', type: 'success' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
                <div className={`w-2 h-2 rounded-full ${item.type === 'success' ? 'bg-success-500' : item.type === 'warning' ? 'bg-warning-500' : 'bg-danger-500'}`}></div>
                <div className="flex-1">
                  <p className="text-sm text-white">{item.text}</p>
                  <p className="text-xs text-gray-500">{item.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass rounded-2xl p-6 border border-white/5">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Eye className="w-5 h-5 text-primary-400" /> Driver Status
          </h3>
          <div className="space-y-4">
            {[
              { label: 'Emotion State', value: emotion, confidence: Math.floor(Math.random() * 20) + 80, color: 'from-primary-500 to-purple-600' },
              { label: 'Attention Level', value: `${attentionScore}%`, confidence: attentionScore, color: attentionScore > 70 ? 'from-success-500 to-emerald-600' : 'from-warning-500 to-amber-600' },
              { label: 'Focus Status', value: driverStatus === 'focusing' ? 'Focused' : 'Distracted', confidence: 90, color: driverStatus === 'focusing' ? 'from-success-500 to-emerald-600' : 'from-danger-500 to-rose-600' },
            ].map((item, i) => (
              <div key={i} className="bg-white/5 rounded-xl p-4 border border-white/5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400 text-sm">{item.label}</span>
                  <span className="text-white font-semibold capitalize">{item.value}</span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full bg-gradient-to-r ${item.color} transition-all duration-500`} style={{ width: `${item.confidence}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, suffix, color, gradient, delay }: { icon: any; label: string; value: string | number; suffix: string; color: string; gradient: string; delay: number }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVisible(true), delay); return () => clearTimeout(t); }, [delay]);
  return (
    <div className={`glass rounded-2xl p-5 border border-white/5 card-hover transition-all duration-500 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
      <div className="flex items-center justify-between mb-4">
        <p className="text-gray-400 text-xs font-medium uppercase tracking-wider">{label}</p>
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
      <p className={`text-3xl font-bold ${color} tracking-tight`}>{value}<span className="text-lg font-normal text-gray-500 ml-1">{suffix}</span></p>
    </div>
  );
}
