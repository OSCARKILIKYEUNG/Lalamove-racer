/**
 * LALAMOVE: TOY EXPRESS — 100% Procedural Web Audio API Sound Engine
 * Zero external audio files. Synthesizes:
 * - Speed-modulated motor sound
 * - Filtered noise layer for tire drift squeal, plush rug friction & water puddle splash
 * - Crisp resonant wooden toy block clack (throttled for clean multi-block cascades)
 * - Cheerful Lalamove-style "Ding-Dong" new order chime
 * - Playful Pixar spring pickup boing, ramp jump whoosh & joyful delivery celebration fanfare
 */

export function createToyAudioEngine() {
  let ctx = null;
  let masterGain = null;
  let muted = false;
  let started = false;

  // Continuous engine & surface nodes
  let motorOsc1 = null;
  let motorOsc2 = null;
  let motorFilter = null;
  let motorGain = null;

  let surfaceSource = null;
  let surfaceFilter = null;
  let surfaceGain = null;

  let lastWoodClackTime = 0;
  let lastBumpTime = 0;

  function initAudio() {
    if (started) {
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0.0 : 0.42;
      masterGain.connect(ctx.destination);

      // --- 1. Toy Electric Motor Hum (Dual Osc -> Warm Lowpass -> Gain) ---
      motorOsc1 = ctx.createOscillator();
      motorOsc1.type = 'triangle';
      motorOsc1.frequency.value = 84;

      motorOsc2 = ctx.createOscillator();
      motorOsc2.type = 'sawtooth';
      motorOsc2.frequency.value = 168;

      const osc2Gain = ctx.createGain();
      osc2Gain.gain.value = 0.24;

      motorFilter = ctx.createBiquadFilter();
      motorFilter.type = 'lowpass';
      motorFilter.frequency.value = 340;
      motorFilter.Q.value = 2.4;

      motorGain = ctx.createGain();
      motorGain.gain.value = 0.0001;

      motorOsc1.connect(motorFilter);
      motorOsc2.connect(osc2Gain);
      osc2Gain.connect(motorFilter);
      motorFilter.connect(motorGain);
      motorGain.connect(masterGain);

      motorOsc1.start();
      motorOsc2.start();

      // --- 2. Continuous Filtered Noise for Drift / Carpet / Water Puddle ---
      const bufSize = ctx.sampleRate * 2;
      const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      surfaceSource = ctx.createBufferSource();
      surfaceSource.buffer = noiseBuf;
      surfaceSource.loop = true;

      surfaceFilter = ctx.createBiquadFilter();
      surfaceFilter.type = 'bandpass';
      surfaceFilter.frequency.value = 1400;
      surfaceFilter.Q.value = 2.0;

      surfaceGain = ctx.createGain();
      surfaceGain.gain.value = 0.0001;

      surfaceSource.connect(surfaceFilter);
      surfaceFilter.connect(surfaceGain);
      surfaceGain.connect(masterGain);
      surfaceSource.start();

      started = true;
    } catch {
      // Headless or restricted audio environment — silently no-op
    }
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    if (ctx && masterGain) {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(muted ? 0.0 : 0.42, now, 0.04);
    }
    return muted;
  }

  function updateEngine({
    speedRatio = 0,
    isDrifting = false,
    onRug = false,
    inPuddle = false,
    isAirborne = false,
    active = false,
  }) {
    if (!started || !ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const sp = Math.min(1.35, Math.max(0, speedRatio));

    if (!active) {
      motorGain.gain.setTargetAtTime(0.0001, now, 0.08);
      surfaceGain.gain.setTargetAtTime(0.0001, now, 0.08);
      return;
    }

    // Playful die-cast RC motor pitch curve
    const baseFreq = 76 + sp * 215 + (isAirborne ? 32 : 0);
    motorOsc1.frequency.setTargetAtTime(baseFreq, now, 0.045);
    motorOsc2.frequency.setTargetAtTime(baseFreq * 2.02, now, 0.045);

    const cutoff = 300 + sp * 1550;
    motorFilter.frequency.setTargetAtTime(cutoff, now, 0.05);

    const targetMotorVol = 0.032 + sp * 0.095;
    motorGain.gain.setTargetAtTime(targetMotorVol, now, 0.06);

    // Dynamic surface / drift noise sculpting
    let targetSurfVol = 0.0001;
    let targetFreq = 1200;
    let targetQ = 2.0;

    if (inPuddle && sp > 0.14 && !isAirborne) {
      // Sparkling water puddle splash swoosh
      targetSurfVol = Math.min(0.24, 0.08 + sp * 0.16);
      targetFreq = 2500 + sp * 1100;
      targetQ = 1.1;
    } else if (isDrifting && sp > 0.22 && !isAirborne) {
      // Cute arcade tire drift squeal
      targetSurfVol = Math.min(0.16, 0.05 + sp * 0.11);
      targetFreq = 1650 + sp * 420;
      targetQ = 4.8;
    } else if (onRug && sp > 0.12 && !isAirborne) {
      // Soft plush carpet fiber brush
      targetSurfVol = Math.min(0.11, sp * 0.10);
      targetFreq = 440;
      targetQ = 0.8;
    }

    surfaceFilter.frequency.setTargetAtTime(targetFreq, now, 0.05);
    surfaceFilter.Q.setTargetAtTime(targetQ, now, 0.05);
    surfaceGain.gain.setTargetAtTime(targetSurfVol, now, 0.05);
  }

  function playWoodClack(intensity = 0.7) {
    if (!started || !ctx || muted || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    if (now - lastWoodClackTime < 0.042) return;
    lastWoodClackTime = now;

    const amp = Math.min(1, Math.max(0.15, intensity));
    // Two hollow maple-wood cavity resonances
    const f1 = 580 + Math.random() * 340;
    const f2 = f1 * (2.15 + Math.random() * 0.25);

    const o1 = ctx.createOscillator();
    o1.type = 'triangle';
    o1.frequency.setValueAtTime(f1, now);
    o1.frequency.exponentialRampToValueAtTime(f1 * 0.72, now + 0.065);

    const o2 = ctx.createOscillator();
    o2.type = 'sine';
    o2.frequency.setValueAtTime(f2, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.24 * amp, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.072);

    o1.connect(g);
    o2.connect(g);
    g.connect(masterGain);

    o1.start(now);
    o2.start(now);
    o1.stop(now + 0.08);
    o2.stop(now + 0.08);
  }

  function playBumpThud(intensity = 0.6) {
    if (!started || !ctx || muted || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    if (now - lastBumpTime < 0.12) return;
    lastBumpTime = now;

    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(145, now);
    o.frequency.exponentialRampToValueAtTime(48, now + 0.11);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.22 * Math.min(1, intensity), now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    o.connect(g);
    g.connect(masterGain);
    o.start(now);
    o.stop(now + 0.13);
  }

  function playBellTone(freq, startTime, dur, vol = 0.22) {
    const o = ctx.createOscillator();
    const oH = ctx.createOscillator();
    o.type = 'sine';
    oH.type = 'triangle';
    o.frequency.setValueAtTime(freq, startTime);
    oH.frequency.setValueAtTime(freq * 2.0, startTime);

    const gH = ctx.createGain();
    gH.gain.value = 0.18;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, startTime);
    g.gain.linearRampToValueAtTime(vol, startTime + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, startTime + dur);

    o.connect(g);
    oH.connect(gH);
    gH.connect(g);
    g.connect(masterGain);

    o.start(startTime);
    oH.start(startTime);
    o.stop(startTime + dur + 0.02);
    oH.stop(startTime + dur + 0.02);
  }

  function playNewOrderChime() {
    if (!started || !ctx || muted || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    // Cheerful Lalamove "Ding-Dong!" dispatch bell (E5 -> A5 -> C#6)
    playBellTone(659.25, now + 0.00, 0.24, 0.22);
    playBellTone(880.00, now + 0.11, 0.26, 0.24);
    playBellTone(1108.73, now + 0.22, 0.42, 0.20);
  }

  function playPickupBoing() {
    if (!started || !ctx || muted || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(260, now);
    o.frequency.exponentialRampToValueAtTime(680, now + 0.14);
    o.frequency.exponentialRampToValueAtTime(520, now + 0.24);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    o.connect(g);
    g.connect(masterGain);
    o.start(now);
    o.stop(now + 0.30);

    playBellTone(783.99, now + 0.08, 0.28, 0.16);
  }

  function playDeliveryFanfare() {
    if (!started || !ctx || muted || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    // Joyful celebratory Pixar major-9th arpeggio!
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      playBellTone(n, now + idx * 0.068, 0.48, 0.21);
    });
  }

  function playJumpWhoosh() {
    if (!started || !ctx || muted || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(220, now);
    o.frequency.exponentialRampToValueAtTime(620, now + 0.26);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.30);

    o.connect(g);
    g.connect(masterGain);
    o.start(now);
    o.stop(now + 0.32);
  }

  return {
    initAudio,
    setMuted,
    isMuted: () => muted,
    updateEngine,
    playWoodClack,
    playBumpThud,
    playNewOrderChime,
    playPickupBoing,
    playDeliveryFanfare,
    playJumpWhoosh,
  };
}
