let sharedAudioCtx: AudioContext | null = null;

/**
 * Plays a gentle, warm hospitality brass service-bell chime using Web Audio API.
 * Only called inside explicit user interaction handlers.
 */
export function playServiceBellChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume();
    }

    const now = sharedAudioCtx.currentTime;
    const masterGain = sharedAudioCtx.createGain();
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.exponentialRampToValueAtTime(0.14, now + 0.015);
    masterGain.gain.exponentialRampToValueAtTime(0.0008, now + 1.45);
    masterGain.connect(sharedAudioCtx.destination);

    // Warm bell harmonic partials
    const partials = [
      { freq: 880, gain: 0.65 },
      { freq: 1318.5, gain: 0.35 },
      { freq: 1760, gain: 0.2 },
    ];

    partials.forEach(({ freq, gain }) => {
      if (!sharedAudioCtx) return;
      const osc = sharedAudioCtx.createOscillator();
      const g = sharedAudioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(gain, now);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 1.5);
    });
  } catch {
    // Ignore audio restrictions silently
  }
}
