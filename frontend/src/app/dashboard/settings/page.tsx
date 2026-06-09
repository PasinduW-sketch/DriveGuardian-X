'use client';
import { useState } from 'react';
import { Save, Bell, Shield, User, Smartphone, Mail } from 'lucide-react';

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    name: 'Test Driver',
    email: 'driver@test.com',
    phone: '+94771234567',
    emergencyContact: '+94779876543',
    emailAlerts: true,
    smsAlerts: true,
    audioAlerts: true,
    autoStartMonitoring: false,
  });

  const handleSave = () => {
    alert('Settings saved successfully!');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-slide-up">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-gray-400 text-sm mt-1">Configure your monitoring preferences</p>
      </div>

      <div className="bg-surface-card rounded-2xl border border-surface-border p-6">
        <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
          <User className="w-5 h-5 text-primary" /> Profile Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm text-gray-400 mb-2">Full Name</label>
            <input type="text" value={settings.name} onChange={(e) => setSettings({ ...settings, name: e.target.value })} className="w-full px-4 py-3 bg-surface-dark border border-surface-border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary/50" />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">Email</label>
            <input type="email" value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value })} className="w-full px-4 py-3 bg-surface-dark border border-surface-border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary/50" />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">Phone Number</label>
            <input type="tel" value={settings.phone} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} className="w-full px-4 py-3 bg-surface-dark border border-surface-border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary/50" />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-2">Emergency Contact</label>
            <input type="tel" value={settings.emergencyContact} onChange={(e) => setSettings({ ...settings, emergencyContact: e.target.value })} className="w-full px-4 py-3 bg-surface-dark border border-surface-border rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary/50" />
          </div>
        </div>
      </div>

      <div className="bg-surface-card rounded-2xl border border-surface-border p-6">
        <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
          <Bell className="w-5 h-5 text-primary" /> Alert Preferences
        </h3>
        <div className="space-y-4">
          <label className="flex items-center justify-between p-4 rounded-xl bg-surface-dark border border-surface-border cursor-pointer hover:bg-surface-border transition-colors">
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-primary" />
              <div><p className="text-sm font-medium text-white">Email Alerts</p><p className="text-xs text-gray-500">Receive alerts via email</p></div>
            </div>
            <input type="checkbox" checked={settings.emailAlerts} onChange={(e) => setSettings({ ...settings, emailAlerts: e.target.checked })} className="w-5 h-5 rounded border-surface-border text-primary focus:ring-primary" />
          </label>
          <label className="flex items-center justify-between p-4 rounded-xl bg-surface-dark border border-surface-border cursor-pointer hover:bg-surface-border transition-colors">
            <div className="flex items-center gap-3">
              <Smartphone className="w-5 h-5 text-primary" />
              <div><p className="text-sm font-medium text-white">SMS Alerts</p><p className="text-xs text-gray-500">Receive SMS alerts for critical events</p></div>
            </div>
            <input type="checkbox" checked={settings.smsAlerts} onChange={(e) => setSettings({ ...settings, smsAlerts: e.target.checked })} className="w-5 h-5 rounded border-surface-border text-primary focus:ring-primary" />
          </label>
          <label className="flex items-center justify-between p-4 rounded-xl bg-surface-dark border border-surface-border cursor-pointer hover:bg-surface-border transition-colors">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-warning" />
              <div><p className="text-sm font-medium text-white">Audio Alerts</p><p className="text-xs text-gray-500">Play audio warnings for dangerous events</p></div>
            </div>
            <input type="checkbox" checked={settings.audioAlerts} onChange={(e) => setSettings({ ...settings, audioAlerts: e.target.checked })} className="w-5 h-5 rounded border-surface-border text-primary focus:ring-primary" />
          </label>
          <label className="flex items-center justify-between p-4 rounded-xl bg-surface-dark border border-surface-border cursor-pointer hover:bg-surface-border transition-colors">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-success" />
              <div><p className="text-sm font-medium text-white">Auto-Start Monitoring</p><p className="text-xs text-gray-500">Automatically start monitoring on login</p></div>
            </div>
            <input type="checkbox" checked={settings.autoStartMonitoring} onChange={(e) => setSettings({ ...settings, autoStartMonitoring: e.target.checked })} className="w-5 h-5 rounded border-surface-border text-primary focus:ring-primary" />
          </label>
        </div>
      </div>

      <button onClick={handleSave} className="flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary-600 text-white rounded-xl font-medium transition-colors">
        <Save className="w-5 h-5" /> Save Settings
      </button>
    </div>
  );
}
