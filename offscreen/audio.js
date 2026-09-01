// Desk Notify — WebAudio Synthesizer for Chrome Manifest V3 Offscreen
let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// Sound Profiles using pure harmonic synthesis (zero network overhead, instant response)
function playHarmonicChime(volume = 0.7) {
  const ctx = getAudioContext();
  const now = ctx.currentTime;

  // Master Gain
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(volume, now);
  masterGain.connect(ctx.destination);

  // Note 1: 587.33 Hz (D5 - Desk blue note)
  const osc1 = ctx.createOscillator();
  const gain1 = ctx.createGain();
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(587.33, now);
  gain1.gain.setValueAtTime(0.6, now);
  gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
  osc1.connect(gain1);
  gain1.connect(masterGain);
  osc1.start(now);
  osc1.stop(now + 0.5);

  // Note 2: 880.00 Hz (A5 - High bright chime)
  const osc2 = ctx.createOscillator();
  const gain2 = ctx.createGain();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(880.0, now + 0.1);
  gain2.gain.setValueAtTime(0.8, now + 0.1);
  gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
  osc2.connect(gain2);
  gain2.connect(masterGain);
  osc2.start(now + 0.1);
  osc2.stop(now + 0.9);

  // Harmonic sparkle: 1174.66 Hz (D6 shimmer)
  const osc3 = ctx.createOscillator();
  const gain3 = ctx.createGain();
  osc3.type = 'triangle';
  osc3.frequency.setValueAtTime(1174.66, now + 0.12);
  gain3.gain.setValueAtTime(0.2, now + 0.12);
  gain3.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
  osc3.connect(gain3);
  gain3.connect(masterGain);
  osc3.start(now + 0.12);
  osc3.stop(now + 0.8);
}

function playSubtlePop(volume = 0.6) {
  const ctx = getAudioContext();
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(440, now);
  osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);

  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.15);
}

function playWarmBell(volume = 0.7) {
  const ctx = getAudioContext();
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(659.25, now); // E5

  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 1.2);
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.target === 'offscreen' && message.type === 'PLAY_SOUND') {
    let vol = typeof message.volume === 'number' ? message.volume : 0.8;
    if (vol > 1) vol = vol / 100;
    const soundProfile = message.profile || 'chime';

    if (soundProfile === 'subtle-pop' || soundProfile === 'pop') {
      playSubtlePop(vol);
    } else if (soundProfile === 'warm-bell' || soundProfile === 'bell') {
      playWarmBell(vol);
    } else {
      playHarmonicChime(vol);
    }

    sendResponse({ success: true });
  }
  return true;
});
