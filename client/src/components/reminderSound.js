let ctx;

// Call from any click so the browser permits sound later.
export function unlockSound() {
  ctx ||= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
}

export function playReminderSound() {
  unlockSound();
  [880, 1175, 880, 1175].forEach((freq, i) => {
    const t = ctx.currentTime + i * 0.22;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.2);
  });
}

if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", unlockSound, { once: true });
}