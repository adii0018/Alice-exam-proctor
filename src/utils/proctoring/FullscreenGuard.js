/**
 * FullscreenGuard — Prevents on-screen AI/overlay cheating by enforcing fullscreen mode
 * without punishing normal browser permission dialogs or setup transitions.
 */
export class FullscreenGuard {
  constructor({
    onViolation = null,
    onTerminate = null,
    maxStrikes = 3,
    onStrikeUpdate = null,
    onFullscreenChange = null,
  } = {}) {
    this.onViolation = onViolation;
    this.onTerminate = onTerminate;
    this.onStrikeUpdate = onStrikeUpdate;
    this.onFullscreenChange = onFullscreenChange;
    this.maxStrikes = maxStrikes;

    this.strikeCount = 0;
    this.isActive = false;
    this.isPaused = false;
    this._cooldownUntil = 0;
    this._graceUntil = 0;
    this._cooldownMs = 3500;
    this._resizeTimeoutId = null;

    this._onFullscreenChange = this._onFullscreenChange.bind(this);
    this._onWindowBlur = this._onWindowBlur.bind(this);
    this._onResize = this._onResize.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
  }

  start({ graceMs = 2500 } = {}) {
    if (this.isActive) return;
    this.isActive = true;
    this.isPaused = false;
    this._graceUntil = Date.now() + graceMs;

    document.addEventListener('fullscreenchange', this._onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', this._onFullscreenChange);
    document.addEventListener('mozfullscreenchange', this._onFullscreenChange);
    window.addEventListener('blur', this._onWindowBlur);
    window.addEventListener('resize', this._onResize);
    window.addEventListener('keydown', this._onKeyDown);
  }

  pause() {
    this.isPaused = true;
  }

  resume(graceMs = 2000) {
    this.isPaused = false;
    this._graceUntil = Date.now() + graceMs;
  }

  stop() {
    this.isActive = false;
    this.isPaused = false;

    document.removeEventListener('fullscreenchange', this._onFullscreenChange);
    document.removeEventListener('webkitfullscreenchange', this._onFullscreenChange);
    document.removeEventListener('mozfullscreenchange', this._onFullscreenChange);
    window.removeEventListener('blur', this._onWindowBlur);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('keydown', this._onKeyDown);

    if (this._resizeTimeoutId) {
      clearTimeout(this._resizeTimeoutId);
      this._resizeTimeoutId = null;
    }
  }

  async requestFullscreen() {
    try {
      const el = document.documentElement;
      if (el.requestFullscreen) await el.requestFullscreen();
      else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
      else if (el.mozRequestFullScreen) await el.mozRequestFullScreen();
      this._graceUntil = Date.now() + 1500;
      this.onFullscreenChange?.(this.isFullscreen);
      return true;
    } catch {
      return false;
    }
  }

  get isFullscreen() {
    return !!(
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement
    );
  }

  get strikes() {
    return this.strikeCount;
  }

  resetStrikes() {
    this.strikeCount = 0;
    this.onStrikeUpdate?.(0);
  }

  _canFlag() {
    if (!this.isActive || this.isPaused) return false;
    return Date.now() >= this._graceUntil;
  }

  _onFullscreenChange() {
    const activeFs = this.isFullscreen;
    this.onFullscreenChange?.(activeFs);
    if (!this._canFlag()) return;
    if (!activeFs) {
      this._handleViolation('FULLSCREEN_EXIT', 'high', 'Student exited fullscreen mode');
    }
  }

  _onWindowBlur() {
    if (!this._canFlag()) return;
    if (this.isFullscreen) {
      this._handleViolation('WINDOW_BLUR_OVERLAY', 'medium', 'Another window appeared on top of exam');
    }
  }

  _onResize() {
    if (!this._canFlag()) return;
    if (this._resizeTimeoutId) clearTimeout(this._resizeTimeoutId);
    this._resizeTimeoutId = setTimeout(() => {
      if (!this._canFlag()) return;
      const smallerThanScreen =
        window.innerWidth < window.screen.width - 140 ||
        window.innerHeight < window.screen.height - 140;

      if (smallerThanScreen && !this.isFullscreen) {
        this._handleViolation('WINDOW_RESIZED', 'medium', 'Window resized — possible split screen detected');
      }
    }, 600);
  }

  _onKeyDown(e) {
    if (!this.isActive || this.isPaused) return;

    const isDevTools =
      e.key === 'F12' ||
      (e.ctrlKey && e.shiftKey && ['i', 'j', 'c'].includes(e.key?.toLowerCase()));
    const isPrintScreen = e.key === 'PrintScreen';

    if (isDevTools) {
      e.preventDefault();
      e.stopPropagation();
      this._handleViolation('DEVTOOLS_ATTEMPT', 'high', 'Attempted to open browser DevTools');
    }

    if (isPrintScreen) {
      e.preventDefault();
      this._handleViolation('SCREENSHOT_ATTEMPT', 'medium', 'Attempted to take a screenshot');
    }
  }

  _handleViolation(type, severity, message) {
    const now = Date.now();
    if (now < this._cooldownUntil) return;
    this._cooldownUntil = now + this._cooldownMs;

    this.strikeCount += 1;
    this.onStrikeUpdate?.(this.strikeCount);

    const violation = {
      type,
      severity,
      message,
      strike: this.strikeCount,
      maxStrikes: this.maxStrikes,
      timestamp: new Date().toISOString(),
    };

    this.onViolation?.(violation);

    if (this.strikeCount >= this.maxStrikes) {
      this.stop();
      this.onTerminate?.();
    }
  }
}

export default FullscreenGuard;
