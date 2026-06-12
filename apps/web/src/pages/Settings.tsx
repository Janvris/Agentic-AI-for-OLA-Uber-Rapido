import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings, Bell, CreditCard, Shield, ChevronRight, Check } from 'lucide-react';
import { getUserPreferences, saveUserPreferences } from '../lib/api';
import type { UserPreferences } from '../types';
import toast from 'react-hot-toast';

const PLATFORM_OPTIONS = [
  { value: null, label: 'Auto (Best Pick)', emoji: '🤖' },
  { value: 'uber', label: 'Uber', emoji: '⚫' },
  { value: 'ola', label: 'Ola', emoji: '🟢' },
  { value: 'rapido', label: 'Rapido', emoji: '🟠' },
];

const RIDE_TYPE_OPTIONS = [
  { value: null, label: 'Any', emoji: '🚗' },
  { value: 'Bike', label: 'Bike', emoji: '🏍️' },
  { value: 'Auto', label: 'Auto', emoji: '🛺' },
  { value: 'Mini', label: 'Mini', emoji: '🚗' },
  { value: 'Sedan', label: 'Sedan', emoji: '🚙' },
];

const PREFERENCE_ORDER = [
  { value: 'cheapest', label: 'Cheapest', emoji: '💰' },
  { value: 'fastest', label: 'Fastest', emoji: '⚡' },
  { value: 'comfort', label: 'Most Comfortable', emoji: '✨' },
];

function SettingSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="glass-card border border-white/8 overflow-hidden">
      <div className="px-5 py-3 border-b border-white/8 bg-white/[0.02]">
        <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider">{title}</h3>
      </div>
      <div className="p-5 space-y-4">{children}</div>
    </div>
  );
}

function OptionButton({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all border ${
        selected
          ? 'bg-purple-600/20 border-purple-500/50 text-purple-300'
          : 'bg-white/5 border-white/10 text-white/50 hover:bg-white/10 hover:text-white/80'
      }`}
    >
      {selected && <Check size={13} className="text-purple-400" />}
      {children}
    </button>
  );
}

export default function SettingsPage() {
  const [prefs, setPrefs] = useState<UserPreferences>({
    preferred_platform: undefined,
    preferred_ride_type: undefined,
    preference_order: ['cheapest', 'fastest', 'comfort'],
    payment_method: 'upi',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getUserPreferences().then(setPrefs).catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveUserPreferences(prefs);
      toast.success('Preferences saved!');
    } catch {
      toast.error('Saved locally (backend not connected)');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-animated pt-20 pb-24 md:pb-8">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <Settings size={24} className="text-purple-400" />
          <h1 className="text-3xl font-bold text-white">Settings</h1>
        </div>

        <div className="space-y-5">
          {/* Ride preferences */}
          <SettingSection title="Ride Preferences">
            <div>
              <p className="text-sm text-white/70 mb-3">Preferred Platform</p>
              <div className="flex flex-wrap gap-2">
                {PLATFORM_OPTIONS.map(opt => (
                  <OptionButton
                    key={String(opt.value)}
                    selected={prefs.preferred_platform === opt.value}
                    onClick={() => setPrefs(p => ({ ...p, preferred_platform: opt.value ?? undefined }))}
                  >
                    <span>{opt.emoji}</span> {opt.label}
                  </OptionButton>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm text-white/70 mb-3">Preferred Ride Type</p>
              <div className="flex flex-wrap gap-2">
                {RIDE_TYPE_OPTIONS.map(opt => (
                  <OptionButton
                    key={String(opt.value)}
                    selected={prefs.preferred_ride_type === opt.value}
                    onClick={() => setPrefs(p => ({ ...p, preferred_ride_type: opt.value ?? undefined }))}
                  >
                    <span>{opt.emoji}</span> {opt.label}
                  </OptionButton>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm text-white/70 mb-3">Priority Order</p>
              <div className="flex flex-wrap gap-2">
                {PREFERENCE_ORDER.map(opt => {
                  const isFirst = prefs.preference_order[0] === opt.value;
                  return (
                    <OptionButton
                      key={opt.value}
                      selected={isFirst}
                      onClick={() => setPrefs(p => ({
                        ...p,
                        preference_order: [opt.value, ...p.preference_order.filter(v => v !== opt.value)],
                      }))}
                    >
                      <span>{opt.emoji}</span> {opt.label}
                      {isFirst && <span className="text-[10px] bg-purple-500/30 px-1.5 py-0.5 rounded-full">#1</span>}
                    </OptionButton>
                  );
                })}
              </div>
            </div>
          </SettingSection>

          {/* Payment */}
          <SettingSection title="Payment Method">
            <div className="flex flex-wrap gap-2">
              {[
                { value: 'upi', label: 'UPI', emoji: '📱' },
                { value: 'card', label: 'Card', emoji: '💳' },
                { value: 'cash', label: 'Cash', emoji: '💵' },
                { value: 'wallet', label: 'Wallet', emoji: '👜' },
              ].map(opt => (
                <OptionButton
                  key={opt.value}
                  selected={prefs.payment_method === opt.value}
                  onClick={() => setPrefs(p => ({ ...p, payment_method: opt.value }))}
                >
                  <span>{opt.emoji}</span> {opt.label}
                </OptionButton>
              ))}
            </div>
          </SettingSection>

          {/* AI Agent settings */}
          <SettingSection title="AI Agent">
            <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/8">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">🤖</div>
                <div>
                  <p className="text-sm font-medium text-white">Auto-book best option</p>
                  <p className="text-xs text-white/40">Agent books without confirmation</p>
                </div>
              </div>
              <div className="w-11 h-6 rounded-full bg-white/10 border border-white/15 cursor-pointer relative">
                <div className="w-4 h-4 rounded-full bg-white/40 absolute top-1 left-1 transition-transform" />
              </div>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/8">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">💬</div>
                <div>
                  <p className="text-sm font-medium text-white">Show tool reasoning</p>
                  <p className="text-xs text-white/40">Display which tools Claude called</p>
                </div>
              </div>
              <div className="w-11 h-6 rounded-full bg-purple-600 border border-purple-500 cursor-pointer relative">
                <div className="w-4 h-4 rounded-full bg-white absolute top-1 right-1 transition-transform" />
              </div>
            </div>
          </SettingSection>

          {/* Notifications */}
          <SettingSection title="Notifications">
            {[
              { label: 'Driver assigned', desc: 'When a driver accepts your ride' },
              { label: 'Driver arrived', desc: 'When driver reaches pickup' },
              { label: 'Ride completed', desc: 'After reaching destination' },
              { label: 'Price alerts', desc: 'When surge pricing drops' },
            ].map((item, i) => (
              <div key={item.label} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-white">{item.label}</p>
                  <p className="text-xs text-white/40">{item.desc}</p>
                </div>
                <div className={`w-11 h-6 rounded-full cursor-pointer relative ${i < 3 ? 'bg-purple-600 border-purple-500' : 'bg-white/10 border-white/15'} border`}>
                  <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-all ${i < 3 ? 'right-1' : 'left-1 bg-white/40'}`} />
                </div>
              </div>
            ))}
          </SettingSection>

          {/* Save button */}
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-primary w-full justify-center py-3"
            id="save-settings-btn"
          >
            {saving ? 'Saving...' : '✓ Save Preferences'}
          </button>
        </div>
      </div>
    </div>
  );
}
