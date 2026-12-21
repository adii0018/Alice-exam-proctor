import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Volume2, VolumeX, Volume1 } from 'lucide-react';
import soundManager from '../../utils/soundEffects';
import { useTheme } from '../../contexts/ThemeContext';

const SoundSettings = () => {
  const { darkMode } = useTheme();
  const [soundEnabled, setSoundEnabled] = useState(soundManager.isEnabled());
  const [volume, setVolume] = useState(0.5);

  useEffect(() => {
    const savedEnabled = localStorage.getItem('soundEnabled');
    const savedVolume = localStorage.getItem('soundVolume');

    if (savedEnabled !== null) {
      const enabled = savedEnabled === 'true';
      setSoundEnabled(enabled);
      if (enabled) soundManager.enable();
      else soundManager.disable();
    }

    if (savedVolume !== null) {
      const vol = parseFloat(savedVolume);
      setVolume(vol);
      soundManager.setVolume(vol);
    }
  }, []);

  const handleToggleSound = () => {
    const newState = !soundEnabled;
    setSoundEnabled(newState);
    if (newState) {
      soundManager.enable();
      soundManager.playNotification();
    } else {
      soundManager.disable();
    }
    localStorage.setItem('soundEnabled', newState.toString());
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    soundManager.setVolume(newVolume);
    localStorage.setItem('soundVolume', newVolume.toString());
    if (soundEnabled) soundManager.playClick();
  };

  const testSound = (type) => {
    if (!soundEnabled) return;
    switch (type) {
      case 'notification':
        soundManager.playNotification();
        break;
      case 'warning':
        soundManager.playWarning();
        break;
      case 'violation':
        soundManager.playViolation();
        break;
      case 'success':
        soundManager.playSuccess();
        break;
      case 'error':
        soundManager.playError();
        break;
      case 'click':
        soundManager.playClick();
        break;
    }
  };

  const VolumeIcon = !soundEnabled ? VolumeX : volume < 0.3 ? Volume1 : Volume2;

  return (
    <div>
      <p className={`mb-2 px-3 text-xs font-bold uppercase tracking-wider ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
        Sounds &amp; Haptics
      </p>
      <div
        className={`rounded-[22px] border p-5 backdrop-blur-2xl ${
          darkMode
            ? 'border-white/[0.12] bg-gradient-to-b from-[#17171b]/90 to-[#0a0a0c]/95 text-zinc-100 shadow-[0_18px_42px_rgba(0,0,0,0.68),inset_0_1px_0_0_rgba(255,255,255,0.13)]'
            : 'border-black/[0.06] bg-white/80 text-slate-900 shadow-sm'
        }`}
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] border ${
                darkMode
                  ? 'border-white/[0.13] bg-gradient-to-b from-white/[0.1] to-white/[0.03] text-[#34d399] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]'
                  : 'border-black/[0.07] bg-slate-900/[0.05] text-emerald-600'
              }`}
            >
              <VolumeIcon className="h-4 w-4" />
            </span>
            <div>
              <h3 className={`text-sm font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                Sound Effects
              </h3>
              <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                Configure audio alerts and notifications
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={soundEnabled}
            onClick={handleToggleSound}
            className={`relative h-[28px] w-[48px] shrink-0 rounded-full transition-colors duration-200 cursor-pointer ${
              soundEnabled ? 'bg-[#34c759]' : darkMode ? 'bg-white/15' : 'bg-slate-300'
            }`}
          >
            <motion.span
              animate={{ x: soundEnabled ? 22 : 2 }}
              transition={{ type: 'spring', stiffness: 520, damping: 32 }}
              className="absolute top-[2px] left-0 h-[24px] w-[24px] rounded-full bg-white shadow-[0_2px_6px_rgba(0,0,0,0.28)]"
            />
          </button>
        </div>

        {soundEnabled ? (
          <div className="space-y-4 pt-2 border-t border-white/[0.06]">
            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className={darkMode ? 'text-zinc-300' : 'text-slate-700'}>Alert Volume</span>
                <span className="font-bold tabular-nums">{Math.round(volume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={volume}
                onChange={handleVolumeChange}
                className={`h-1.5 w-full cursor-pointer appearance-none rounded-lg accent-[#0a84ff] ${
                  darkMode ? 'bg-white/15' : 'bg-slate-200'
                }`}
              />
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {[
                { key: 'notification', label: 'Notification' },
                { key: 'success', label: 'Success' },
                { key: 'warning', label: 'Warning' },
                { key: 'violation', label: 'Violation' },
                { key: 'error', label: 'Error' },
                { key: 'click', label: 'Click' },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => testSound(item.key)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    darkMode
                      ? 'border-white/[0.1] bg-white/[0.05] text-zinc-200 hover:bg-white/[0.1]'
                      : 'border-black/[0.06] bg-black/[0.04] text-slate-700 hover:bg-black/[0.08]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <p className={`text-xs ${darkMode ? 'text-zinc-500' : 'text-slate-500'}`}>
            Sound effects are currently muted.
          </p>
        )}
      </div>
    </div>
  );
};

export default SoundSettings;
