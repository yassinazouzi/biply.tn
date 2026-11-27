export function playTicketPing(context: BaseAudioContext) {
  const onset = context.currentTime + 0.012;
  // Bell-like partials fade at different rates after a quick strike.
  const partials = [
    { frequency: 988, peak: 0.18, decay: 0.19 },
    { frequency: 1976, peak: 0.07, decay: 0.085 },
    { frequency: 2707, peak: 0.035, decay: 0.035 },
  ];

  for (const { frequency, peak, decay } of partials) {
    const tone = context.createOscillator();
    const volume = context.createGain();
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0, onset);
    volume.gain.linearRampToValueAtTime(peak, onset + 0.003);
    volume.gain.setTargetAtTime(0, onset + 0.003, decay);
    tone.connect(volume);
    volume.connect(context.destination);
    tone.onended = () => {
      tone.disconnect();
      volume.disconnect();
    };
    tone.start(onset);
    tone.stop(onset + decay * 7);
  }
}
