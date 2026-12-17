/**
 * BoardVerse Audio Manager
 * Manages BGM singleton and Web Audio API synthesized sound effects
 * with graceful fallback for missing audio files.
 */

class AudioManager {
  constructor() {
    this.bgmAudio = null;
    this.musicEnabled = true;
    this.sfxEnabled = true;
    this.musicVolume = 0.95;
    this.sfxVolume = 0.6;
    this.hasInteracted = false;
    this.audioCtx = null;

    this.initFromLocalStorage();
  }

  initFromLocalStorage() {
    try {
      const storedM = localStorage.getItem("boardverse_music_enabled");
      const storedS = localStorage.getItem("boardverse_sfx_enabled");
      const storedMV = localStorage.getItem("boardverse_music_volume");
      const storedSV = localStorage.getItem("boardverse_sfx_volume");

      if (storedM !== null) this.musicEnabled = storedM === "true";
      if (storedS !== null) this.sfxEnabled = storedS === "true";
      if (storedMV !== null)
        this.musicVolume = Math.min(1, Math.max(0, parseFloat(storedMV)));
      if (storedSV !== null)
        this.sfxVolume = Math.min(1, Math.max(0, parseFloat(storedSV)));
    } catch (e) {
      console.warn("LocalStorage error in AudioManager:", e);
    }
  }

  saveToLocalStorage() {
    try {
      localStorage.setItem("boardverse_music_enabled", this.musicEnabled);
      localStorage.setItem("boardverse_sfx_enabled", this.sfxEnabled);
      localStorage.setItem("boardverse_music_volume", this.musicVolume);
      localStorage.setItem("boardverse_sfx_volume", this.sfxVolume);
    } catch (e) {
      console.warn("Failed to save audio settings to localStorage:", e);
    }
  }

  getAudioContext() {
    if (!this.audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.audioCtx = new AudioCtx();
      }
    }
    if (this.audioCtx && this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  unlockUserInteraction() {
    if (this.hasInteracted) return;
    this.hasInteracted = true;
    this.getAudioContext();

    if (this.musicEnabled) {
      this.startMusic();
    }
  }

  startMusic() {
    if (!this.musicEnabled) return;

    if (!this.bgmAudio) {
      this.bgmAudio = new Audio("/audio/bgm.mp3");
      this.bgmAudio.loop = true;
      this.bgmAudio.volume = this.musicVolume;

      this.bgmAudio.addEventListener("error", () => {
        // Missing bgm.mp3 file - gracefully stay silent, do not log crash
        this.bgmAudio = null;
      });
    }

    if (this.bgmAudio) {
      this.bgmAudio.volume = this.musicVolume;
      this.bgmAudio.play().catch(() => {
        // Autoplay policy prevented playback, will retry on next user interaction
      });
    }
  }

  stopMusic() {
    if (this.bgmAudio) {
      this.bgmAudio.pause();
    }
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = enabled;
    this.saveToLocalStorage();
    if (enabled) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  setSfxEnabled(enabled) {
    this.sfxEnabled = enabled;
    this.saveToLocalStorage();
  }

  setMusicVolume(vol) {
    this.musicVolume = Math.min(1, Math.max(0, vol));
    this.saveToLocalStorage();
    if (this.bgmAudio) {
      this.bgmAudio.volume = this.musicVolume;
    }
  }

  setSfxVolume(vol) {
    this.sfxVolume = Math.min(1, Math.max(0, vol));
    this.saveToLocalStorage();
  }

  playSound(type) {
    if (!this.sfxEnabled) return;

    // Try HTML5 Audio file first
    const soundFileMap = {
      click: "/audio/click.mp3",
      move: "/audio/move.mp3",
      capture: "/audio/capture.mp3",
      win: "/audio/win.mp3",
      draw: "/audio/draw.mp3",
      check: "/audio/check.mp3",
      error: "/audio/error.mp3",
    };

    const filePath = soundFileMap[type];
    if (filePath) {
      const audio = new Audio(filePath);
      audio.volume = this.sfxVolume;
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Fallback to Web Audio API synthesized tone
          this.playSynthesizedSound(type);
        });
      }
    } else {
      this.playSynthesizedSound(type);
    }
  }

  // Synthesized Web Audio API sound generator fallback for missing mp3 files
  playSynthesizedSound(type) {
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.connect(gain);
      gain.connect(ctx.destination);

      const vol = this.sfxVolume * 0.3;

      if (type === "click" || type === "move") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(120, now + 0.08);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
      } else if (type === "capture") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(450, now);
        osc.frequency.exponentialRampToValueAtTime(150, now + 0.12);
        gain.gain.setValueAtTime(vol * 1.2, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
      } else if (type === "win") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.setValueAtTime(400, now + 0.08);
        osc.frequency.setValueAtTime(600, now + 0.16);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
      } else if (type === "check") {
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(500, now);
        osc.frequency.linearRampToValueAtTime(350, now + 0.15);
        gain.gain.setValueAtTime(vol * 0.8, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
      } else if (type === "draw" || type === "error") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.linearRampToValueAtTime(150, now + 0.2);
        gain.gain.setValueAtTime(vol * 0.8, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.2);
      }
    } catch (e) {
      // Ignore audio synthesis errors gracefully
    }
  }
}

const audioManager = new AudioManager();
export default audioManager;
