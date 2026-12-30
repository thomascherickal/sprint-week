/** A short beep and a notification, each only if the person switched it on. */
export function alertDone(ctx, settings, message) {
  const { AudioContext, Notification } = ctx.win;
  if (settings.sound && AudioContext) {
    const audio = new AudioContext();
    const tone = audio.createOscillator();
    tone.frequency.value = 660;
    tone.connect(audio.destination);
    tone.start();
    tone.stop(audio.currentTime + 0.4);
  }
  if (settings.notify && Notification?.permission === 'granted') new Notification('Sprint Week', { body: message });
}
