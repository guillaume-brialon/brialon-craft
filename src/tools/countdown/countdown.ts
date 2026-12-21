// Durée cachée, accessible par l'adresse /to/56 seulement
export const EASTER_EGG_MINUTES = 56
/** Durées proposées, en minutes */
export const CHOICES = [15, 30, 60]

/** Nom de l'échéance visée : « quart d'heure », « demi-heure », « heure » */
export const title = (minutes: number): string => {
  switch (minutes) {
    case 15: return 'quart d\'heure'
    case 30: return 'demi-heure'
    case 60: return 'heure'
    case EASTER_EGG_MINUTES: return `⭑${EASTER_EGG_MINUTES}⭑`
    default: return `${minutes} min`
  }
}

export interface CountdownState {
  /** Part écoulée du tour en cours, de 0 à 1 */
  ratio: number
  /** Temps restant, en minutes et secondes : « 07:42 » */
  label: string
  /** Heure de l'échéance : « 14:30 » */
  at: string
  /** Heure du début du tour en cours : « 14:15 » */
  from: string
}

/** Décompte à l'instant `now` jusqu'au prochain multiple de `minutes` dans l'heure */
export const countdown = (now: number, minutes: number): CountdownState => {
  // Avec un diviseur de 60, un tour dure `minutes` ; sinon (56), il vise la minute de l'heure
  const target = minutes * 60_000
  const period = 60 % minutes === 0 ? target : 3_600_000
  const remaining = (target + period - (now % period)) % period
  return {
    ratio: (period - remaining) / period,
    label: new Date(remaining + 1000).toISOString().slice(14, 19),
    at: new Date(now + remaining).toTimeString().slice(0, 5),
    from: new Date(now + remaining - period).toTimeString().slice(0, 5),
  }
}
