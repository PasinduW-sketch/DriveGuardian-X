'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import dynamic from 'next/dynamic';
import { TrendingUp, Brain, Smartphone, Eye, Gauge } from 'lucide-react';

const BarChart = dynamic(() => import('recharts').then(m => m.BarChart), { ssr: false });
const Bar = dynamic(() => import('recharts').then(m => m.Bar), { ssr: false });
const XAxis = dynamic(() => import('recharts').then(m => m.XAxis), { ssr: false });
const YAxis = dynamic(() => import('recharts').then(m => m.YAxis), { ssr: false });
const CartesianGrid = dynamic(() => import('recharts').then(m => m.CartesianGrid), { ssr: false });
const Tooltip = dynamic(() => import('recharts').then(m => m.Tooltip), { ssr: false });
const ResponsiveContainer = dynamic(() => import('recharts').then(m => m.ResponsiveContainer), { ssr: false });
const LineChart = dynamic(() => import('recharts').then(m => m.LineChart), { ssr: false });
const Line = dynamic(() => import('recharts').then(m => m.Line), { ssr: false });
const PieChart = dynamic(() => import('recharts').then(m => m.PieChart), { ssr: false });
const Pie = dynamic(() => import('recharts').then(m => m.Pie), { ssr: false });
const Cell = dynamic(() => import('recharts').then(m => m.Cell), { ssr: false });
const AreaChart = dynamic(() => import('recharts').then(m => m.AreaChart), { ssr: false });
const Area = dynamic(() => import('recharts').then(m => m.Area), { ssr: false });

const COLORS = ['#6366f1', '#f59e0b', '#ef4444', '#10b981', '#8b5cf6', '#ec4899'];
const CHART_STYLE = { background: 'transparent', border: 'none', borderRadius: '12px', color: '#fff' };

export default function AnalyticsPage() {
  const [fatigueTrend, setFatigueTrend] = useState<any[]>([]);
  const [riskTrend, setRiskTrend] = useState<any[]>([]);
  const [phoneUsage, setPhoneUsage] = useState<any>(null);
  const [distraction, setDistraction] = useState<any>(null);
  const [emotions, setEmotions] = useState<any[]>([]);

  useEffect(() => {
    api.get('/analytics/fatigue-trend?days=7').then(r => setFatigueTrend(r.data)).catch(console.error);
    api.get('/analytics/risk-trend?weeks=4').then(r => setRiskTrend(r.data)).catch(console.error);
    api.get('/analytics/phone-usage').then(r => setPhoneUsage(r.data)).catch(console.error);
    api.get('/analytics/distraction').then(r => setDistraction(r.data)).catch(console.error);
    api.get('/analytics/emotions').then(r => setEmotions(r.data)).catch(console.error);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight">
          <span className="gradient-text">Analytics</span>
        </h1>
        <p className="text-gray-500 mt-1">Driver behavior and performance analytics</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <AnalyticCard icon={Smartphone} label="Phone Incidents" value={phoneUsage?.totalIncidents || 0} sub={`${phoneUsage?.dailyAvg || 0}/day`} gradient="from-warning-500 to-amber-600" delay={0} />
        <AnalyticCard icon={Eye} label="Distractions" value={distraction?.totalIncidents || 0} sub={`${distraction?.dailyAvg || 0}/day`} gradient="from-danger-500 to-rose-600" delay={100} />
        <AnalyticCard icon={Brain} label="Emotions Tracked" value={emotions.length} sub="types detected" gradient="from-primary-500 to-purple-600" delay={200} />
        <AnalyticCard icon={Gauge} label="Avg Fatigue" value={fatigueTrend.length > 0 ? Math.round(fatigueTrend.reduce((s, d) => s + d.avgRisk, 0) / fatigueTrend.length) : 0} sub="7-day average" gradient={fatigueTrend.length > 0 && Math.round(fatigueTrend.reduce((s, d) => s + d.avgRisk, 0) / fatigueTrend.length) > 50 ? 'from-danger-500 to-rose-600' : 'from-success-500 to-emerald-600'} delay={300} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Daily Fatigue Trend" icon={TrendingUp}>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={fatigueTrend}>
              <defs><linearGradient id="fatigueGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/><stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" stroke="#64748b" tick={{ fontSize: 12 }} tickFormatter={(v) => v?.slice(5) || ''} />
              <YAxis stroke="#64748b" tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={CHART_STYLE} />
              <Area type="monotone" dataKey="avgRisk" stroke="#f59e0b" fill="url(#fatigueGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Weekly Risk Trend" icon={TrendingUp}>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={riskTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="week" stroke="#64748b" tick={{ fontSize: 12 }} tickFormatter={(v) => v?.slice(5) || ''} />
              <YAxis stroke="#64748b" tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={CHART_STYLE} />
              <Line type="monotone" dataKey="avgRisk" stroke="#ef4444" strokeWidth={2} dot={{ fill: '#ef4444', r: 4 }} />
              <Line type="monotone" dataKey="sessions" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Emotion Distribution" icon={Brain}>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={emotions} dataKey="percentage" nameKey="emotion" cx="50%" cy="50%" outerRadius={100} label={({ emotion, percentage }) => `${emotion}: ${percentage}%`}>
                {emotions.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={CHART_STYLE} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Incident Comparison" icon={Eye}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={[
              { name: 'Phone', value: phoneUsage?.totalIncidents || 0 },
              { name: 'Distraction', value: distraction?.totalIncidents || 0 },
              { name: 'Fatigue', value: fatigueTrend.length > 0 ? Math.round(fatigueTrend.reduce((s, d) => s + d.avgRisk, 0) / fatigueTrend.length) : 0 },
            ]}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip contentStyle={CHART_STYLE} />
              <Bar dataKey="value" fill="#6366f1" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}

function AnalyticCard({ icon: Icon, label, value, sub, gradient, delay }: { icon: any; label: string; value: number | string; sub: string; gradient: string; delay: number }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVisible(true), delay); return () => clearTimeout(t); }, [delay]);
  return (
    <div className={`glass rounded-2xl p-5 border border-white/5 card-hover transition-all duration-500 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-gray-400 text-xs font-medium uppercase tracking-wider">{label}</span>
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
      <p className="text-3xl font-bold text-white tracking-tight">{value}</p>
      <p className="text-xs text-gray-500 mt-1">{sub}</p>
    </div>
  );
}

function ChartCard({ title, icon: Icon, children }: { title: string; icon: any; children: React.ReactNode }) {
  return (
    <div className="glass rounded-2xl p-6 border border-white/5">
      <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
        <Icon className="w-5 h-5 text-primary-400" /> {title}
      </h3>
      {children}
    </div>
  );
}
