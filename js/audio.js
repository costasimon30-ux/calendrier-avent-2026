/**
 * Ambiance sonore facultative, générée en direct avec la Web Audio API
 * (boîte à musique, mélodie traditionnelle). Aucun fichier audio, désactivée par défaut,
 * ne démarre que sur action explicite de l'utilisatrice.
 */
const N = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25 };
// Mélodie : [note, durée en temps]
const SONG = [
  ['E4', 1], ['E4', 1], ['E4', 2], ['E4', 1], ['E4', 1], ['E4', 2], ['E4', 1], ['G4', 1], ['C4', 1.5], ['D4', 0.5], ['E4', 4],
  ['F4', 1], ['F4', 1], ['F4', 1.5], ['F4', 0.5], ['F4', 1], ['E4', 1], ['E4', 1], ['E4', 0.5], ['E4', 0.5], ['E4', 1], ['D4', 1], ['D4', 1], ['E4', 1], ['D4', 2], ['G4', 2],
  ['E4', 1], ['E4', 1], ['E4', 2], ['E4', 1], ['E4', 1], ['E4', 2], ['E4', 1], ['G4', 1], ['C4', 1.5], ['D4', 0.5], ['E4', 4],
  ['F4', 1], ['F4', 1], ['F4', 1], ['F4', 1], ['F4', 1], ['E4', 1], ['E4', 1], ['E4', 0.5], ['E4', 0.5], ['G4', 1], ['G4', 1], ['F4', 1], ['D4', 1], ['C4', 4],
  [null, 4],
];
const BEAT = 0.42;

export function createAudio() {
  let ctx = null; let master = null; let timer = 0; let playing = false; let nextAt = 0; let idx = 0;

  function ensure() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.16;
    const delay = ctx.createDelay(); delay.delayTime.value = 0.28;
    const fb = ctx.createGain(); fb.gain.value = 0.3;
    delay.connect(fb); fb.connect(delay);
    master.connect(ctx.destination); master.connect(delay); delay.connect(ctx.destination);
    return true;
  }

  function note(freq, at, dur) {
    for (const [mul, vol, type] of [[1, 0.9, 'triangle'], [2, 0.25, 'sine'], [3.01, 0.08, 'sine']]) {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = type; o.frequency.value = freq * mul;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(vol, at + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(0.5, dur * BEAT * 1.6));
      o.connect(g); g.connect(master);
      o.start(at); o.stop(at + Math.max(0.6, dur * BEAT * 1.7));
    }
  }

  function pump() {
    if (!playing) return;
    while (nextAt < ctx.currentTime + 1.2) {
      const [n, d] = SONG[idx];
      if (n) note(N[n], nextAt, d);
      nextAt += d * BEAT; idx = (idx + 1) % SONG.length;
    }
    timer = setTimeout(pump, 300);
  }

  function start() {
    if (!ensure()) return false;
    if (ctx.state === 'suspended') ctx.resume();
    playing = true; nextAt = ctx.currentTime + 0.1; idx = 0; pump();
    return true;
  }
  function stop() { playing = false; clearTimeout(timer); if (ctx && ctx.state === 'running') ctx.suspend(); }

  document.addEventListener('visibilitychange', () => {
    if (!ctx || !playing) return;
    if (document.hidden) ctx.suspend(); else ctx.resume();
  });
  return { start, stop, isPlaying: () => playing };
}
