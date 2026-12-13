/**
 * Web Audio API Sound Effects & Optional Birthday Music Engine
 * Zero external audio files required — works offline and over file:// too.
 */
(function () {
  var ctx = null;
  var muted = false;
  var musicPlaying = false;
  var musicTimer = null;
  var customAudio = null;
  var listeners = [];

  var MELODY = [
    [261.63, 290], [261.63, 190], [293.66, 460], [261.63, 460], [349.23, 460], [329.63, 840],
    [261.63, 290], [261.63, 190], [293.66, 460], [261.63, 460], [392.00, 460], [349.23, 840],
    [261.63, 290], [261.63, 190], [523.25, 460], [440.00, 460], [349.23, 460], [329.63, 460], [293.66, 780],
    [466.16, 290], [466.16, 190], [440.00, 460], [349.23, 460], [392.00, 460], [349.23, 980],
  ];

  function ensureContext() {
    if (!ctx) {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function notify() {
    listeners.forEach(function (fn) {
      fn({ muted: muted, musicPlaying: musicPlaying });
    });
  }

  function playTone(freq, durationSec, type, gainLevel, delaySec, endFreq) {
    if (muted) return;
    var audioCtx = ensureContext();
    if (!audioCtx) return;

    var now = audioCtx.currentTime + (delaySec || 0);
    var osc = audioCtx.createOscillator();
    var gain = audioCtx.createGain();

    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (typeof endFreq === 'number') {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainLevel || 0.1, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.03);
  }

  function scheduleMelodyStep(index) {
    if (!musicPlaying || muted) return;
    var cfg = window.BIRTHDAY_CONFIG && window.BIRTHDAY_CONFIG.music;
    var vol = cfg && typeof cfg.volume === 'number' ? cfg.volume : 0.35;
    var noteGain = Math.min(0.18, Math.max(0.03, vol * 0.24));

    var note = MELODY[index];
    var freq = note[0];
    var durMs = note[1];

    playTone(freq, (durMs / 1000) * 0.9, 'sine', noteGain, 0);
    playTone(freq * 2, (durMs / 1000) * 0.5, 'triangle', noteGain * 0.25, 0.01);

    var nextIndex = (index + 1) % MELODY.length;
    var extraPause = nextIndex === 0 ? 1050 : 45;
    musicTimer = window.setTimeout(function () {
      scheduleMelodyStep(nextIndex);
    }, durMs + extraPause);
  }

  window.SoundEngine = {
    subscribe: function (fn) {
      listeners.push(fn);
      fn({ muted: muted, musicPlaying: musicPlaying });
    },
    isMuted: function () {
      return muted;
    },
    isMusicPlaying: function () {
      return musicPlaying;
    },
    setMuted: function (nextMuted) {
      muted = Boolean(nextMuted);
      if (customAudio) {
        customAudio.muted = muted;
      }
      if (muted && musicTimer !== null) {
        window.clearTimeout(musicTimer);
        musicTimer = null;
      } else if (!muted && musicPlaying && !(window.BIRTHDAY_CONFIG && window.BIRTHDAY_CONFIG.music && window.BIRTHDAY_CONFIG.music.customAudioUrl)) {
        scheduleMelodyStep(0);
      }
      notify();
    },
    toggleMute: function () {
      this.setMuted(!muted);
      return muted;
    },
    playClick: function () {
      playTone(540, 0.07, 'triangle', 0.09, 0, 740);
    },
    playBoing: function () {
      playTone(210, 0.18, 'sine', 0.14, 0, 640);
      playTone(640, 0.14, 'triangle', 0.08, 0.07, 320);
    },
    playWrong: function () {
      playTone(300, 0.18, 'sawtooth', 0.08, 0, 240);
      playTone(230, 0.28, 'sawtooth', 0.08, 0.15, 140);
    },
    playDramaticReset: function () {
      playTone(520, 0.16, 'sawtooth', 0.1, 0, 420);
      playTone(410, 0.18, 'sawtooth', 0.1, 0.15, 290);
      playTone(280, 0.44, 'sawtooth', 0.11, 0.32, 92);
    },
    playSuccess: function () {
      playTone(523.25, 0.12, 'triangle', 0.11, 0);
      playTone(659.25, 0.12, 'triangle', 0.11, 0.08);
      playTone(783.99, 0.24, 'triangle', 0.12, 0.16);
    },
    playCountdownBeep: function (isFinal) {
      if (isFinal) {
        playTone(880, 0.32, 'triangle', 0.14, 0);
      } else {
        playTone(440, 0.1, 'sine', 0.09, 0);
      }
    },
    playGiftOpen: function () {
      playTone(392, 0.1, 'triangle', 0.1, 0);
      playTone(523.25, 0.1, 'triangle', 0.1, 0.07);
      playTone(659.25, 0.14, 'triangle', 0.11, 0.14);
      playTone(311.13, 0.26, 'sawtooth', 0.06, 0.28, 210);
    },
    playCelebrationFanfare: function () {
      [523.25, 659.25, 783.99, 1046.5].forEach(function (n, idx) {
        playTone(n, 0.36, 'triangle', 0.13, idx * 0.09);
      });
    },
    startBirthdayMusic: function () {
      if (musicPlaying) return;
      musicPlaying = true;
      notify();

      var cfg = window.BIRTHDAY_CONFIG && window.BIRTHDAY_CONFIG.music;
      var customUrl = cfg && cfg.customAudioUrl;
      if (customUrl) {
        if (!customAudio) {
          customAudio = new Audio(customUrl);
          customAudio.loop = true;
          customAudio.volume = cfg.volume || 0.35;
        }
        customAudio.muted = muted;
        customAudio.play().catch(function () {});
        return;
      }

      if (!muted) {
        scheduleMelodyStep(0);
      }
    },
    stopBirthdayMusic: function () {
      musicPlaying = false;
      if (musicTimer !== null) {
        window.clearTimeout(musicTimer);
        musicTimer = null;
      }
      if (customAudio) {
        customAudio.pause();
        customAudio.currentTime = 0;
      }
      notify();
    },
    toggleBirthdayMusic: function () {
      if (musicPlaying) {
        this.stopBirthdayMusic();
      } else {
        this.startBirthdayMusic();
      }
      return musicPlaying;
    },
  };
})();
