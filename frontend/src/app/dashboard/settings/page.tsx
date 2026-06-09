'use client';
import { useState } from 'react';
import { Save, Bell, Shield, User, Smartphone, Mail, CheckCircle } from 'lucide-react';

export default function SettingsPage() {
  const [s, setS] = useState({
    name: 'Test Driver', email: 'driver@test.com', phone: '+94771234567',
    emergencyContact: '+94779876543', emailAlerts: true, smsAlerts: true,
    audioAlerts: true, autoStartMonitoring: false,
  });
  const [saved, setSaved] = useState(false);
  const handleSave = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-4xl font-bold text-white tracking-tight"><span className="gradient-text">Settings</span></h1>
        <p className="text-gray-500 mt-1">Configure your monitoring preferences</p>
      </div>

      <div className="card p-6 md:p-8">
        <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
          <User className="w-5 h-5 text-primary-400" /> Profile Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[
            { label: 'Full Name', value: s.name, key: 'name' },
            { label: 'Email', value: s.email, key: 'email', type: 'email' },
            { label: 'Phone Number', value: s.phone, key: 'phone', type: 'tel' },
            { label: 'Emergency Contact', value: s.emergencyContact, key: 'emergencyContact', type: 'tel' },
          ].map((f) => (
            <div key={f.key}>
              <label className="block text-sm text-gray-400 mb-2">{f.label}</label>
              <input type={f.type || 'text'} value={f.value} onChange={(e) => setS({ ...s, [f.key]: e.target.value })}
                className="w-full px-4 py-3 bg-[#060b18] border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500/50 transition-all text-sm" />
            </div>
          ))}
        </div>
      </div>

      <div className="card p-6 md:p-8">
        <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
          <Bell className="w-5 h-5 text-primary-400" /> Alert Preferences
        </h3>
        <div className="space-y-3">
          {[
            { icon: Mail, label: 'Email Alerts', desc: 'Receive alerts via email', key: 'emailAlerts', color: 'from-primary-400 to-blue-600' },
            { icon: Smartphone, label: 'SMS Alerts', desc: 'Receive SMS for critical events', key: 'smsAlerts', color: 'from-purple-500 to-pink-600' },
            { icon: Bell, label: 'Audio Alerts', desc: 'Play audio warnings', key: 'audioAlerts', color: 'from-amber-500 to-yellow-600' },
            { icon: Shield, label: 'Auto-Start Monitoring', desc: 'Start on login automatically', key: 'autoStartMonitoring', color: 'from-emerald-500 to-green-600' },
          ].map((item) => (
            <label key={item.key} className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5 cursor-pointer hover:bg-white/[0.04] transition-all group">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <item.icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">{item.label}</p>
                  <p className="text-xs text-gray-600">{item.desc}</p>
                </div>
              </div>
              <div className="relative">
                <input type="checkbox" checked={(s as any)[item.key]} onChange={(e) => setS({ ...s, [item.key]: e.target.checked })} className="sr-only peer" />
                <div className="w-11 h-6 bg-white/10 rounded-full peer-checked:bg-primary-500 transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:bg-white after:rounded-full after:transition-all peer-checked:after:translate-x-5"></div>
              </div>
            </label>
          ))}
        </div>
      </div>

      <button onClick={handleSave} className="btn-primary flex items-center gap-2 text-sm">
        {saved ? <><CheckCircle className="w-5 h-5" /> Saved!</> : <><Save className="w-5 h-5" /> Save Settings</>}
      </button>
    </div>
  );
}
