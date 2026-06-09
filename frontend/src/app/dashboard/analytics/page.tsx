'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { TrendingUp, TrendingDown, Activity, Brain, Smartphone, Eye } from 'lucide-react';

const COLORS = ['#1a73e8', '#f59e0b', '#dc2626', '#16a34a', '#8b5cf6', '#ec4899'];

export default function AnalyticsPage() {
  const [fatigueTrend, setFatigueTrend] = useState<any[]>([]);
  const [riskTrend, setRiskTrend] = useState<any[]>([]);
  const [phoneUsage, setPhoneUsage] = useState<any>(null);
  const [distraction, setDistraction] = useState<any>(null);
  const [emotions, setEmotions] = useState<any[]>([]);

  useEffect(() => {
    api.get('/analytics/fatigue-trend?days=7').then((r) => setFatigueTrend(r.data)).catch(console.error);
    api.get('/analytics/risk-trend?weeks=4').then((r) => setRiskTrend(r.data)).catch(console.error);
    api.get('/analytics/phone-usage').then((r) => setPhoneUsage(r.data)).catch(console.error);
    api.get('/analytics/distraction').then((r) => setDistraction(r.data)).catch(console.error);
    api.get('/analytics/emotions').then((r) => setEmotions(r.data)).catch(console.error);
  }, []);

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-gray-400 text-sm mt-1">Driver behavior and performance analytics</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-card rounded-2xl border border-surface-border p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-400 text-sm">Phone Incidents</p>
            <Smartphone className="w-5 h-5 text-warning" />
          </div>
          <p className="text-2xl font-bold text-white">{phoneUsage?.totalIncidents || 0}</p>
          <p className="text-xs text-gray-500 mt-1">{phoneUsage?.dailyAvg || 0} per day</p>
        </div>
        <div className="bg-surface-card rounded-2xl border border-surface-border p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-400 text-sm">Distractions</p>
            <Eye className="w-5 h-5 text-danger" />
          </div>
          <p className="text-2xl font-bold text-white">{distraction?.totalIncidents || 0}</p>
          <p className="text-xs text-gray-500 mt-1">{distraction?.dailyAvg || 0} per day</p>
        </div>
        <div className="bg-surface-card rounded-2xl border border-surface-border p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-400 text-sm">Emotions Tracked</p>
            <Brain className="w-5 h-5 text-primary" />
          </div>
          <p className="text-2xl font-bold text-white">{emotions.length}</p>
          <p className="text-xs text-gray-500 mt-1">types detected</p>
        </div>
        <div className="bg-surface-card rounded-2xl border border-surface-border p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-gray-400 text-sm">Avg Fatigue</p>
            <Activity className="w-5 h-5 text-danger" />
          </div>
          <p className="text-2xl font-bold text-white">
            {fatigueTrend.length > 0 ? Math.round(fatigueTrend.reduce((s, d) => s + d.avgRisk, 0) / fatigueTrend.length) : 0}
          </p>
          <p className="text-xs text-gray-500 mt-1">7-day average</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-surface-card rounded-2xl border border-surface-border p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Daily Fatigue Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={fatigueTrend}>
              <defs>
                <linearGradient id="fatigueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="date" stroke="#64748b" tick={{ fontSize: 12 }} tickFormatter={(v) => v?.slice(5) || ''} />
              <YAxis stroke="#64748b" tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#fff' }} />
              <Area type="monotone" dataKey="avgRisk" stroke="#f59e0b" fill="url(#fatigueGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-surface-card rounded-2xl border border-surface-border p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Weekly Risk Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={riskTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="week" stroke="#64748b" tick={{ fontSize: 12 }} tickFormatter={(v) => v?.slice(5) || ''} />
              <YAxis stroke="#64748b" tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#fff' }} />
              <Line type="monotone" dataKey="avgRisk" stroke="#dc2626" strokeWidth={2} dot={{ fill: '#dc2626' }} />
              <Line type="monotone" dataKey="sessions" stroke="#1a73e8" strokeWidth={2} dot={{ fill: '#1a73e8' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-surface-card rounded-2xl border border-surface-border p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Emotion Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={emotions} dataKey="percentage" nameKey="emotion" cx="50%" cy="50%" outerRadius={100} label={({ emotion, percentage }) => `${emotion}: ${percentage}%`}>
                {emotions.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#fff' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-surface-card rounded-2xl border border-surface-border p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Incident Comparison</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={[
              { name: 'Phone', value: phoneUsage?.totalIncidents || 0 },
              { name: 'Distraction', value: distraction?.totalIncidents || 0 },
              { name: 'Fatigue', value: fatigueTrend.reduce((s, d) => s + d.avgRisk, 0) / Math.max(1, fatigueTrend.length) },
            ]}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#fff' }} />
              <Bar dataKey="value" fill="#1a73e8" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
