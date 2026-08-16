/**
 * ARES-X IDPS — Procedural Cyber Tactical Audio Synthesizer
 * Built with Web Audio API (Zero external assets or network downloads required)
 * Synthesizes crisp, immersive sci-fi tactile feedback for all UI interactions.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private masterGain: GainNode | null = null;

  constructor() {
    // Check saved mute preference (Default: Sound Enabled)
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('ares_sound_muted');
      this.isMuted = saved === 'true';

      // Auto-attach global user gesture listener to unlock AudioContext
      const unlockAudio = () => {
        this.initContext();
        window.removeEventListener('pointerdown', unlockAudio);
        window.removeEventListener('keydown', unlockAudio);
      };
      window.addEventListener('pointerdown', unlockAudio, { passive: true });
      window.addEventListener('keydown', unlockAudio, { passive: true });

      // Attach global click sound listener for all interactive elements
      this.attachGlobalClickListener();
    }
  }

  private initContext() {
    if (typeof window === 'undefined') return;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.setValueAtTime(0.8, this.ctx.currentTime);
          this.masterGain.connect(this.ctx.destination);
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch {
      // Safe fallback if Web Audio is unsupported
    }
  }

  private ensureAudioReady(): boolean {
    if (this.isMuted) return false;
    this.initContext();
    if (!this.ctx || !this.masterGain) return false;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    localStorage.setItem('ares_sound_muted', String(this.isMuted));
    window.dispatchEvent(new CustomEvent('ares_sound_change', { detail: { isMuted: this.isMuted } }));
    return this.isMuted;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    localStorage.setItem('ares_sound_muted', String(this.isMuted));
    window.dispatchEvent(new CustomEvent('ares_sound_change', { detail: { isMuted: this.isMuted } }));
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  /**
   * Global click interceptor: Automatically plays tactical sounds for buttons,
   * sidebar module links, table rows, and inputs throughout the entire application.
   */
  private attachGlobalClickListener() {
    if (typeof document === 'undefined') return;

    document.addEventListener('click', (e) => {
      if (this.isMuted) return;

      const target = e.target as HTMLElement | null;
      if (!target) return;

      // 1. Sidebar Navigation Module Links (Left slide bar)
      const sidebarLink = target.closest('.sidebar-link, a[href]');
      if (sidebarLink && (sidebarLink.classList.contains('sidebar-link') || sidebarLink.closest('.app-sidebar'))) {
        this.playNav();
        return;
      }

      // 2. Buttons & Action Trigger Controls
      const button = target.closest('button, .btn, input[type="submit"], input[type="button"]');
      if (button) {
        // Modal close button or secondary button
        if (button.classList.contains('btn-close') || button.getAttribute('data-action') === 'close') {
          this.playModalClose();
        } else if (button.classList.contains('btn-danger')) {
          this.playAlert();
        } else if (button.classList.contains('btn-success')) {
          this.playSuccess();
        } else {
          this.playClick();
        }
        return;
      }

      // 3. Form Selection / Dropdown / Checkboxes
      const input = target.closest('select, input[type="checkbox"], input[type="radio"], .tab-btn');
      if (input) {
        this.playToggle();
        return;
      }

      // 4. Clickable Table Rows (opening details)
      const tableRow = target.closest('.data-table tbody tr');
      if (tableRow && (tableRow as HTMLElement).style.cursor === 'pointer') {
        this.playModalOpen();
      }
    }, true);
  }

  /** Subtle futuristic tactile click on button press */
  public playClick() {
    if (!this.ensureAudioReady() || !this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      // Primary crisp blip
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1100, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.055);

      // High-frequency tactile harmonic click
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(1850, now);
      osc2.frequency.exponentialRampToValueAtTime(550, now + 0.035);

      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.055);
      osc2.stop(now + 0.055);
    } catch {
      // Safe fallback
    }
  }

  /** High-tech cyber sweep / module switch tone for Left Sidebar Navigation */
  public playNav() {
    if (!this.ensureAudioReady() || !this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      // Two-tone rising futuristic module switch
      osc.type = 'sine';
      osc.frequency.setValueAtTime(650, now);
      osc.frequency.setValueAtTime(980, now + 0.04);
      osc.frequency.exponentialRampToValueAtTime(1250, now + 0.09);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(1300, now);
      osc2.frequency.exponentialRampToValueAtTime(1960, now + 0.09);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);

      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.095);
      osc2.stop(now + 0.095);
    } catch {
      // Safe fallback
    }
  }

  /** High-tech tone when opening modal dialogues / upfront creation windows */
  public playModalOpen() {
    if (!this.ensureAudioReady() || !this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);

      gain.gain.setValueAtTime(0.13, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.1);
    } catch {
      // Safe fallback
    }
  }

  /** Soft descending tone when closing modal dialogues */
  public playModalClose() {
    if (!this.ensureAudioReady() || !this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(750, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.07);

      gain.gain.setValueAtTime(0.10, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.075);
    } catch {
      // Safe fallback
    }
  }

  /** Quick snappy tone for switches and checkboxes */
  public playToggle() {
    if (!this.ensureAudioReady() || !this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(540, now + 0.04);

      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.045);
    } catch {
      // Safe fallback
    }
  }

  /** Success notification sound / Cyber Triad */
  public playSuccess() {
    if (!this.ensureAudioReady() || !this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      gain.connect(this.masterGain);

      notes.forEach((freq, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.05);
        osc.connect(gain);
        osc.start(now + i * 0.05);
        osc.stop(now + i * 0.05 + 0.12);
      });
    } catch {
      // Safe fallback
    }
  }

  /** Security alert or threat detected ping */
  public playAlert() {
    if (!this.ensureAudioReady() || !this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.setValueAtTime(680, now + 0.08);

      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.22);
    } catch {
      // Safe fallback
    }
  }

  /** Radar scan sweep tone */
  public playScan() {
    if (!this.ensureAudioReady() || !this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);

      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.15);
    } catch {
      // Safe fallback
    }
  }
}

export const soundEngine = new SoundEngine();
export default soundEngine;
