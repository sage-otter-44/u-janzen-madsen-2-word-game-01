// ANVIL WORDS — tiny synthesized sounds (WebAudio, no audio files). The context is
// created on the first user gesture; screenshot scenes never make a sound.

let context = null;
let enabled = false;

/** Call from a user gesture: unlocks audio for the round. */
export function unlockSound() {
  if (enabled) return;
  try {
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (AudioContext === undefined) return;
    context = new AudioContext();
    enabled = true;
  } catch {
    enabled = false;
  }
}

function tone(frequency, duration, type, gainValue, when = 0) {
  if (!enabled || context === null) return;
  try {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    const start = context.currentTime + when;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  } catch {
    // Sound is garnish: a failure here never breaks the game.
  }
}

export function soundSelect() {
  tone(620, 0.06, 'triangle', 0.12);
}

export function soundGood() {
  tone(523, 0.09, 'triangle', 0.16);
  tone(659, 0.09, 'triangle', 0.16, 0.07);
  tone(784, 0.14, 'triangle', 0.16, 0.14);
}

export function soundBad() {
  tone(180, 0.16, 'sawtooth', 0.1);
  tone(140, 0.2, 'sawtooth', 0.1, 0.08);
}

export function soundTick() {
  tone(880, 0.05, 'square', 0.06);
}

export function soundStart() {
  tone(392, 0.1, 'triangle', 0.16);
  tone(523, 0.16, 'triangle', 0.16, 0.09);
}

export function soundEnd() {
  tone(523, 0.12, 'triangle', 0.16);
  tone(659, 0.12, 'triangle', 0.16, 0.1);
  tone(784, 0.12, 'triangle', 0.16, 0.2);
  tone(1047, 0.24, 'triangle', 0.16, 0.3);
}
