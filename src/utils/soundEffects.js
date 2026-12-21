// Studio Sound Effects Utility powered by React Bits SoundEngine-JS
// Pre-renders exact sound profiles on user gesture so playback runs synchronously with sub-ms latency.

import {
  playSound,
  preloadSound,
  setSoundMuted,
  setSoundVolume,
  warmupAudio,
} from './sounds/react-bits-sound';
import {
  cue,
  dawn,
  ding,
  dot,
  dusk,
  nib,
  seal,
  shrug,
  signal,
  tine,
  wrap,
} from './sounds/recipes';

const SOUND_PROFILES = {
  violation: { recipe: signal, tune: { pitch: 2, punch: 0.25 }, cooldownMs: 420 },
  warning: { recipe: wrap, tune: { pitch: -1, tone: 0.1 }, cooldownMs: 320 },
  multiface: { recipe: cue, tune: { pitch: 2, punch: 0.2 }, cooldownMs: 450 },
  success: { recipe: ding, tune: { volume: -2, variation: 0.05 }, cooldownMs: 180 },
  error: { recipe: shrug, tune: { pitch: -2, tone: -0.1 }, cooldownMs: 200 },
  notification: { recipe: tine, tune: { volume: -1, variation: 0.08 }, cooldownMs: 180 },
  tick: { recipe: nib, tune: { volume: -3 }, cooldownMs: 40 },
  examStart: { recipe: dawn, tune: { volume: 0 }, cooldownMs: 400 },
  examEnd: { recipe: dusk, tune: { volume: 0 }, cooldownMs: 400 },
  click: { recipe: dot, tune: { volume: -2, variation: 0.15 }, cooldownMs: 25 },
  save: { recipe: seal, tune: { volume: -2 }, cooldownMs: 80 },
};

class SoundManager {
  constructor() {
    this.enabled = true;
    this.volume = 0.6;
    this._preloaded = false;
    this._lastPlayedAt = new Map();
    this._loadPreferences();
    this._bindUnlockPreload();
  }

  _loadPreferences() {
    if (typeof window === 'undefined') return;
    try {
      const savedEnabled = localStorage.getItem('soundEnabled');
      const savedVolume = localStorage.getItem('soundVolume');
      if (savedEnabled !== null) {
        this.enabled = savedEnabled === 'true';
      }
      if (savedVolume !== null) {
        const parsed = parseFloat(savedVolume);
        if (Number.isFinite(parsed)) {
          this.volume = Math.max(0, Math.min(1, parsed));
        }
      }
    } catch {
      // ignore storage access issues
    }
    setSoundMuted(!this.enabled);
    setSoundVolume(this.volume);
  }

  _bindUnlockPreload() {
    if (typeof window === 'undefined') return;
    const warmUp = () => {
      warmupAudio();
      if (this._preloaded) return;
      this._preloaded = true;
      // Pre-render exact (recipe, tune) buffers in capture phase before onClick runs
      Object.values(SOUND_PROFILES).forEach(({ recipe, tune }) => {
        preloadSound(recipe, tune);
      });
      window.removeEventListener('pointerdown', warmUp, true);
      window.removeEventListener('keydown', warmUp, true);
    };
    window.addEventListener('pointerdown', warmUp, { capture: true, passive: true });
    window.addEventListener('keydown', warmUp, { capture: true, passive: true });
  }

  _trigger(key) {
    if (!this.enabled || this.volume <= 0) return;
    const profile = SOUND_PROFILES[key];
    if (!profile) return;
    const now = performance.now();
    const prev = this._lastPlayedAt.get(key) || 0;
    if (now - prev < profile.cooldownMs) return;
    this._lastPlayedAt.set(key, now);
    warmupAudio();
    playSound(profile.recipe, profile.tune).catch(() => {});
  }

  playViolationAlert() {
    this._trigger('violation');
  }

  playViolation() {
    this.playViolationAlert();
  }

  playWarning() {
    this._trigger('warning');
  }

  playMultiFaceAlert() {
    this._trigger('multiface');
  }

  playSuccess() {
    this._trigger('success');
  }

  playError() {
    this._trigger('error');
  }

  playNotification() {
    this._trigger('notification');
  }

  playTick() {
    this._trigger('tick');
  }

  playExamStart() {
    this._trigger('examStart');
  }

  playExamEnd() {
    this._trigger('examEnd');
  }

  playClick() {
    this._trigger('click');
  }

  playSave() {
    this._trigger('save');
  }

  toggleSound() {
    this.enabled = !this.enabled;
    setSoundMuted(!this.enabled);
    return this.enabled;
  }

  setVolume(level) {
    this.volume = Math.max(0, Math.min(1, Number(level) || 0));
    setSoundVolume(this.volume);
  }

  enable() {
    this.enabled = true;
    setSoundMuted(false);
  }

  disable() {
    this.enabled = false;
    setSoundMuted(true);
  }

  isEnabled() {
    return this.enabled;
  }
}

const soundManager = new SoundManager();

export default soundManager;

export const playViolationAlert = () => soundManager.playViolationAlert();
export const playViolation = () => soundManager.playViolation();
export const playWarning = () => soundManager.playWarning();
export const playMultiFaceAlert = () => soundManager.playMultiFaceAlert();
export const playSuccess = () => soundManager.playSuccess();
export const playError = () => soundManager.playError();
export const playNotification = () => soundManager.playNotification();
export const playTick = () => soundManager.playTick();
export const playExamStart = () => soundManager.playExamStart();
export const playExamEnd = () => soundManager.playExamEnd();
export const playClick = () => soundManager.playClick();
export const playSave = () => soundManager.playSave();
export const toggleSound = () => soundManager.toggleSound();
export const setVolume = (level) => soundManager.setVolume(level);
export const enable = () => soundManager.enable();
export const disable = () => soundManager.disable();
export const isEnabled = () => soundManager.isEnabled();
