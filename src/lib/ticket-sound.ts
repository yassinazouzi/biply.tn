export function playTicketPing(context: AudioContext) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const time = context.currentTime;
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(880, time);
  oscillator.frequency.setValueAtTime(1174, time + 0.12);
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.exponentialRampToValueAtTime(0.12, time + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.42);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  oscillator.stop(time + 0.44);
  oscillator.onended = () => {
    oscillator.disconnect();
    gain.disconnect();
  };
}
