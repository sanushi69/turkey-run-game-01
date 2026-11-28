// Turkey Run — synthesised sound effects. One job: every gobble, boing and
// jingle from WebAudio oscillators, so the game ships no audio files at all.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  // A short tone with a pitch slide; the building block of every effect.
  function tone(freqFrom, freqTo, duration, type, volume, delay = 0) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqTo), t0 + duration);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    gobble() {
      // The turkey's signature: three descending clucks.
      tone(520, 300, 0.09, 'square', 0.12);
      tone(460, 260, 0.09, 'square', 0.12, 0.1);
      tone(400, 210, 0.14, 'square', 0.14, 0.2);
    },
    jump() {
      tone(280, 620, 0.16, 'sine', 0.14);
    },
    pickup() {
      tone(880, 880, 0.07, 'triangle', 0.14);
      tone(1318, 1318, 0.1, 'triangle', 0.12, 0.07);
    },
    feather() {
      [660, 880, 1108, 1318].forEach((f, i) => tone(f, f, 0.09, 'triangle', 0.12, i * 0.06));
    },
    thud() {
      tone(160, 60, 0.22, 'sawtooth', 0.18);
    },
    burn() {
      tone(900, 120, 0.3, 'sawtooth', 0.14);
    },
    alarm() {
      // The farmer spots you: two angry blasts.
      tone(220, 220, 0.14, 'square', 0.14);
      tone(196, 196, 0.16, 'square', 0.14, 0.15);
    },
    caught() {
      [392, 330, 262, 196].forEach((f, i) => tone(f, f * 0.94, 0.18, 'triangle', 0.15, i * 0.16));
    },
    win() {
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f, 0.16, 'triangle', 0.14, i * 0.11));
    },
    click() {
      tone(700, 700, 0.05, 'sine', 0.1);
    },
  };
}
