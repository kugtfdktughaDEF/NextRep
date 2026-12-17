import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  BellRing, 
  Clock, 
  Check, 
  Volume2, 
  VolumeX, 
  Smartphone, 
  Sparkles, 
  Flame, 
  AlertCircle,
  Play,
  X
} from 'lucide-react';
import { StorageService } from '../services/storageService';
import { DailyWorkout } from '../types/basketball';
import { useToast } from '../context/ToastContext';

interface DailyReminderCardProps {
  nextWorkout: DailyWorkout | null;
  onStartWorkout: (workout: DailyWorkout) => void;
  athletePosition?: string;
}

export const DailyReminderCard: React.FC<DailyReminderCardProps> = ({
  nextWorkout,
  onStartWorkout
}) => {
  const { showToast } = useToast();
  const [settings, setSettings] = useState(() => StorageService.getReminderSettings());
  const [permissionState, setPermissionState] = useState<string>(() => {
    return typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'default';
  });
  const [showInAppAlert, setShowInAppAlert] = useState<boolean>(false);
  const [testSent, setTestSent] = useState<boolean>(false);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  // Play a sports buzzer/chime sound using Web Audio API
  const playAlertChime = () => {
    if (!settings.soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'triangle';
      // Rising pleasant notification tone: 520Hz -> 780Hz
      osc.frequency.setValueAtTime(520, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(784, audioCtx.currentTime + 0.15);

      gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.45);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + 0.45);
    } catch {
      // AudioContext may be restricted by browser policy before user interaction
    }
  };

  // Request browser push notification permission
  const handleRequestPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      showToast({
        variant: 'info',
        title: 'In-App Alerts Active',
        message: 'Push notifications are unsupported in this browser; in-app training reminders will be used.'
      });
      return;
    }

    try {
      const result = await Notification.requestPermission();
      setPermissionState(result);
      const updated = {
        ...settings,
        enabled: result === 'granted',
        browserPermission: result
      };
      setSettings(updated);
      StorageService.saveReminderSettings(updated);

      if (result === 'granted') {
        sendPushAlert("Reminders Activated! 🏀", "You'll receive daily alerts when it's time to start your basketball session.");
      }
    } catch (e) {
      console.error('Error requesting notification permission', e);
    }
  };

  // Trigger push alert
  const sendPushAlert = (title: string, body: string) => {
    playAlertChime();
    setShowInAppAlert(true);

    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        const notif = new Notification(title, {
          body,
          icon: '/favicon.ico',
          badge: '/favicon.ico',
          tag: 'nextrep-daily-workout',
          silent: !settings.soundEnabled
        });

        notif.onclick = () => {
          window.focus();
          if (nextWorkout && !nextWorkout.completed && !nextWorkout.isRestDay) {
            onStartWorkout(nextWorkout);
          }
        };
      } catch (e) {
        console.debug('Notification constructor fallback', e);
      }
    }
  };

  // Toggle reminder enabled
  const handleToggle = async () => {
    if (!settings.enabled) {
      // Trying to enable
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission !== 'granted') {
        await handleRequestPermission();
        return;
      }
      const updated = { ...settings, enabled: true };
      setSettings(updated);
      StorageService.saveReminderSettings(updated);
    } else {
      // Disabling
      const updated = { ...settings, enabled: false };
      setSettings(updated);
      StorageService.saveReminderSettings(updated);
    }
  };

  // Change reminder time
  const handleTimeChange = (newTime: string) => {
    const updated = { ...settings, time: newTime };
    setSettings(updated);
    StorageService.saveReminderSettings(updated);
  };

  // Send a test reminder alert immediately
  const handleTestReminder = () => {
    const workoutName = nextWorkout ? nextWorkout.title : 'Catch & Shoot Rhythm';
    const duration = nextWorkout ? nextWorkout.estimatedDurationMinutes : 30;

    sendPushAlert(
      "NEXTREP: Time to Train! 🏀",
      `Today's session: "${workoutName}" (${duration}m). Tap to lace up and dominate!`
    );

    setTestSent(true);
    setTimeout(() => setTestSent(false), 4000);
  };

  // Background timer checking every 30 seconds for scheduled reminder match
  useEffect(() => {
    if (!settings.enabled) return;

    const interval = setInterval(() => {
      const now = new Date();
      const currentHours = String(now.getHours()).padStart(2, '0');
      const currentMinutes = String(now.getMinutes()).padStart(2, '0');
      const currentTimeStr = `${currentHours}:${currentMinutes}`;

      const todayDateStr = now.toISOString().split('T')[0];

      // Check if time matches and hasn't notified today
      if (
        currentTimeStr === settings.time &&
        settings.lastNotifiedDate !== todayDateStr &&
        nextWorkout &&
        !nextWorkout.completed
      ) {
        const title = nextWorkout.isRestDay
          ? "NEXTREP: Recovery Protocol Day 🧘"
          : "NEXTREP: Time for Daily Workout! 🏀";
        const body = nextWorkout.isRestDay
          ? "Today is active recovery. Rehydrate, stretch, and reset your nervous system."
          : `Session: "${nextWorkout.title}" (${nextWorkout.estimatedDurationMinutes}m). Keep your streak alive!`;

        sendPushAlert(title, body);

        const updated = { ...settings, lastNotifiedDate: todayDateStr };
        setSettings(updated);
        StorageService.saveReminderSettings(updated);
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [settings, nextWorkout]);

  // Format 24h time to 12h display
  const formatTime12h = (time24: string) => {
    const [h, m] = time24.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${String(m).padStart(2, '0')} ${period}`;
  };

  return (
    <>
      {/* In-App Interactive Notification Toast */}
      {showInAppAlert && (
        <div className="fixed top-20 right-4 left-4 sm:left-auto sm:w-96 z-50 bg-[#1A1A1A] border-2 border-[#FF7A00] rounded-2xl p-4 shadow-2xl shadow-[#FF7A00]/25 animate-in slide-in-from-top-4 duration-300">
          <div className="flex items-start justify-between gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FF7A00] text-black flex items-center justify-center shrink-0 font-black shadow-md shadow-[#FF7A00]/40">
              <BellRing className="w-5 h-5 animate-bounce" />
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-1.5 text-[10px] font-black text-[#FF7A00] uppercase tracking-wider">
                <span>DAILY TRAINING ALARM</span>
              </div>
              <h4 className="text-sm font-black text-white mt-0.5">
                {nextWorkout ? nextWorkout.title : "Time to Train!"}
              </h4>
              <p className="text-xs text-gray-300 mt-1">
                {nextWorkout?.isRestDay
                  ? 'Scheduled active recovery day. Hydrate & mobilize.'
                  : `${nextWorkout?.estimatedDurationMinutes || 30} mins scheduled. Let's get these reps in.`}
              </p>

              <div className="flex items-center space-x-2 mt-3">
                {nextWorkout && !nextWorkout.completed && !nextWorkout.isRestDay && (
                  <button
                    onClick={() => {
                      setShowInAppAlert(false);
                      onStartWorkout(nextWorkout);
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-[#FF7A00] hover:bg-[#ff8c1a] text-black text-xs font-black flex items-center space-x-1 transition-all"
                  >
                    <Play className="w-3.5 h-3.5 fill-black" />
                    <span>Start Session</span>
                  </button>
                )}
                <button
                  onClick={() => setShowInAppAlert(false)}
                  className="px-3 py-1.5 rounded-lg bg-[#252525] hover:bg-[#303030] text-gray-300 text-xs font-semibold"
                >
                  Dismiss
                </button>
              </div>
            </div>

            <button
              onClick={() => setShowInAppAlert(false)}
              className="text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Reminder Card in Dashboard */}
      <div className="bg-[#1C1C1C] border border-[#2B2B2B] rounded-3xl p-5 sm:p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start space-x-3.5">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border transition-all ${
              settings.enabled
                ? 'bg-[#FF7A00]/15 border-[#FF7A00]/40 text-[#FF7A00] shadow-md shadow-[#FF7A00]/10'
                : 'bg-[#242424] border-[#333333] text-gray-500'
            }`}>
              {settings.enabled ? (
                <BellRing className="w-6 h-6 animate-pulse" />
              ) : (
                <Bell className="w-6 h-6" />
              )}
            </div>

            <div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#FF7A00]">
                  DAILY WORKOUT ALARM
                </span>
                {settings.enabled && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-950/60 text-emerald-400 border border-emerald-800/50 flex items-center space-x-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    <span>ACTIVE</span>
                  </span>
                )}
              </div>
              <h3 className="text-lg font-black text-white mt-0.5">
                {settings.enabled ? `Reminding Daily at ${formatTime12h(settings.time)}` : 'Daily Training Reminders'}
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                {settings.enabled
                  ? 'Push alert and sound alarm will fire when it is time to hit the court.'
                  : 'Never miss a workout. Set a daily prompt to maintain your streak.'}
              </p>
            </div>
          </div>

          {/* Toggle Switch */}
          <div className="flex items-center space-x-3 self-end sm:self-auto">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-xs font-semibold text-gray-400 hover:text-white px-2 py-1"
            >
              {isExpanded ? 'Hide Options' : 'Customize Time'}
            </button>

            <button
              onClick={handleToggle}
              className={`relative inline-flex h-7 w-13 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                settings.enabled ? 'bg-[#FF7A00]' : 'bg-[#333333]'
              }`}
              role="switch"
              aria-checked={settings.enabled}
              title={settings.enabled ? 'Turn reminders off' : 'Turn reminders on'}
            >
              <span
                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                  settings.enabled ? 'translate-x-6 bg-black' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Expanded Controls Drawer */}
        {(isExpanded || settings.enabled) && (
          <div className="mt-5 pt-4 border-t border-[#262626] space-y-4">
            {/* Time Picker & Presets */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-[#FF7A00]" />
                <span className="text-xs font-bold text-gray-300">Set Alarm Time:</span>
                <input
                  type="time"
                  value={settings.time}
                  onChange={(e) => handleTimeChange(e.target.value)}
                  className="bg-[#141414] border border-[#383838] focus:border-[#FF7A00] rounded-xl px-3 py-1.5 text-xs font-mono font-bold text-white outline-none cursor-pointer"
                />
              </div>

              {/* Quick Presets */}
              <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 sm:pb-0">
                {[
                  { label: '07:00 AM (Morning)', time: '07:00' },
                  { label: '03:30 PM (After School)', time: '15:30' },
                  { label: '07:00 PM (Evening)', time: '19:00' }
                ].map((preset) => (
                  <button
                    key={preset.time}
                    onClick={() => handleTimeChange(preset.time)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all whitespace-nowrap ${
                      settings.time === preset.time
                        ? 'bg-[#FF7A00] text-black font-black'
                        : 'bg-[#242424] text-gray-400 hover:text-white border border-[#333333]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Notification Permission & Test Trigger Row */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-[#222222]">
              <div className="flex items-center space-x-2 text-xs">
                {permissionState === 'granted' ? (
                  <span className="text-emerald-400 font-semibold flex items-center space-x-1 text-[11px]">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                    <span>Browser Push Alerts Enabled</span>
                  </span>
                ) : (
                  <button
                    onClick={handleRequestPermission}
                    className="text-[11px] font-bold text-[#FF7A00] hover:underline flex items-center space-x-1"
                  >
                    <Smartphone className="w-3 h-3" />
                    <span>Grant Browser Notification Permission</span>
                  </button>
                )}

                <button
                  onClick={() => {
                    const updated = { ...settings, soundEnabled: !settings.soundEnabled };
                    setSettings(updated);
                    StorageService.saveReminderSettings(updated);
                  }}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold border transition-colors flex items-center space-x-1 ${
                    settings.soundEnabled
                      ? 'bg-amber-950/40 text-amber-300 border-amber-800/40'
                      : 'bg-[#222222] text-gray-500 border-[#333333]'
                  }`}
                  title="Toggle notification chime sound"
                >
                  {settings.soundEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
                  <span>{settings.soundEnabled ? 'Chime On' : 'Silent'}</span>
                </button>
              </div>

              {/* Test Alert Button */}
              <button
                onClick={handleTestReminder}
                className="px-3.5 py-1.5 rounded-xl bg-[#282828] hover:bg-[#333333] border border-[#3A3A3A] text-gray-200 text-xs font-bold transition-all flex items-center space-x-1.5 shadow-sm"
              >
                <BellRing className={`w-3.5 h-3.5 ${testSent ? 'text-emerald-400' : 'text-[#FF7A00]'}`} />
                <span>{testSent ? 'Alert Dispatched! ✓' : 'Send Test Alert Now'}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
