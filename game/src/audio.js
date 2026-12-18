// Tiny WebAudio market sounds: card snap, coin bank, bell toll. No files.
let ctx = null;
function tone(freq, dur, type = 'sine', gain = 0.05, when = 0) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator(), amp = ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur);
  } catch (e) { /* silent stall */ }
}
export const sfx = {
  pick: () => tone(660, 0.06, 'triangle'),
  play: () => { tone(440, 0.09, 'triangle'); tone(880, 0.12, 'triangle', 0.05, 0.07); },
  bank: () => { tone(1180, 0.1, 'sine'); tone(1560, 0.16, 'sine', 0.05, 0.08); },
  bell: () => tone(392, 0.35, 'sine', 0.07),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, 'triangle', 0.06, i * 0.11)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.22, 'triangle', 0.06, i * 0.14)),
};
