interface Tone {
  frequencyHz: number
  durationSeconds: number
}

type AudioScope = typeof globalThis & { webkitAudioContext?: typeof AudioContext }

const TONES: Record<TimerCue, Tone> = {
  short: { frequencyHz: 880, durationSeconds: 0.15 },
  long: { frequencyHz: 1320, durationSeconds: 0.7 }
}

const PEAK_GAIN = 0.4
const FADE_OUT_SECONDS = 0.02

const audioContextConstructorOf = (scope: AudioScope): typeof AudioContext | undefined =>
  scope.AudioContext ?? scope.webkitAudioContext

const playTone = (context: AudioContext, tone: Tone) => {
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  const startsAt = context.currentTime
  const endsAt = startsAt + tone.durationSeconds
  oscillator.type = 'square'
  oscillator.frequency.value = tone.frequencyHz
  gain.gain.setValueAtTime(PEAK_GAIN, startsAt)
  gain.gain.setValueAtTime(PEAK_GAIN, endsAt - FADE_OUT_SECONDS)
  gain.gain.linearRampToValueAtTime(0, endsAt)
  oscillator.connect(gain)
  gain.connect(context.destination)
  oscillator.start(startsAt)
  oscillator.stop(endsAt)
}

export const useBeeper = () => {
  let context: AudioContext | null = null

  const unlock = async () => {
    const AudioContextConstructor = audioContextConstructorOf(window)
    if (!AudioContextConstructor) return
    const audioContext = context ?? new AudioContextConstructor()
    context = audioContext
    playTone(audioContext, TONES.short)
    await audioContext.resume()
  }

  const beep = (cue: TimerCue) => {
    if (context) playTone(context, TONES[cue])
  }

  return { unlock, beep }
}
