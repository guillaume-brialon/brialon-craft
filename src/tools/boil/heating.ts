// Signal de l'alarme : trois bips courts
const BEEP_HZ = 880
const BEEPS = 3
const BEEP_S = 0.15
const GAP_S = 0.12
const VOLUME = 0.3

/** Trois bips courts, joués par un contexte audio ouvert lors d'un clic */
const beep = (audio: AudioContext) => {
  const first = audio.currentTime + 0.05
  for (let index = 0; index < BEEPS; index++) {
    const start = first + index * (BEEP_S + GAP_S)
    const oscillator = audio.createOscillator()
    const gain = audio.createGain()
    oscillator.frequency.value = BEEP_HZ
    // Attaque et chute brèves : un bip net, sans claquement
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(VOLUME, start + 0.01)
    gain.gain.setValueAtTime(VOLUME, start + BEEP_S - 0.02)
    gain.gain.linearRampToValueAtTime(0, start + BEEP_S)
    oscillator.connect(gain).connect(audio.destination)
    oscillator.start(start)
    oscillator.stop(start + BEEP_S)
  }
}

export interface Heating {
  /** Nouvelle heure de l'alarme, après un changement de volume ou de température d'alarme */
  reschedule: (boilsAt: number) => void
  /** Fin de la chauffe : plus de bip ni d'écran gardé allumé */
  stop: () => void
}

/**
 * Chauffe en cours : garde l'écran allumé jusqu'à l'alarme, qu'elle signale par trois bips. À appeler lors d'un
 * clic, seul moment où le navigateur permet d'ouvrir le son.
 */
export const startHeating = (boilsAt: number): Heating => {
  const audio = new AudioContext()
  let lock: WakeLockSentinel | undefined
  let awake = false
  let timer = 0
  let boiled = false

  // Le navigateur relâche l'écran quand la page est cachée : il est redemandé à son retour
  const request = async () => {
    try {
      const sentinel = await navigator.wakeLock?.request('screen')
      if (awake) lock = sentinel
      else sentinel?.release()
    } catch {
      // Refus (batterie faible, navigateur sans cette fonction) : l'écran se met en veille comme d'habitude
    }
  }

  const onVisibility = () => {
    if (awake && document.visibilityState === 'visible') request()
  }

  const keepAwake = (on: boolean) => {
    if (on === awake) return
    awake = on
    if (on) {
      document.addEventListener('visibilitychange', onVisibility)
      request()
    } else {
      document.removeEventListener('visibilitychange', onVisibility)
      lock?.release()
      lock = undefined
    }
  }

  const boil = () => {
    boiled = true
    keepAwake(false)
    beep(audio)
  }

  // Un volume ou une alarme réduits peuvent sonner tout de suite ; relevés après l'alarme, ils relancent la chauffe
  const reschedule = (at: number) => {
    clearTimeout(timer)
    const delay = at - Date.now()
    if (delay > 0) {
      boiled = false
      keepAwake(true)
      timer = window.setTimeout(boil, delay)
    } else if (!boiled) {
      boil()
    }
  }

  reschedule(boilsAt)
  return {
    reschedule,
    stop: () => {
      clearTimeout(timer)
      keepAwake(false)
      audio.close()
    },
  }
}
