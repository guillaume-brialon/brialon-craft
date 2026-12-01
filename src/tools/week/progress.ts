export type Days = 5 | 7

export interface Settings {
  /** Jours comptés à partir du lundi : la semaine complète ou la semaine de travail */
  days: Days
  /** Heure de lever, de 0 à 23 */
  wake: number
  /** Heure de coucher, de 0 à 23 : avant le lever, elle tombe le lendemain ; égale au lever, la journée dure 24 h */
  sleep: number
}

export const DEFAULTS: Settings = { days: 7, wake: 9, sleep: 23 }

const HOURS_PER_WEEK = 7 * 24

/** Heures éveillées d'une journée : de 1 à 24 */
export const awakeHours = ({ wake, sleep }: Settings): number => {
  return (sleep - wake + 24) % 24 || 24
}

/** Heure de l'horloge comptée depuis le lundi 0 h, de 0 à 168 (les changements d'heure ne décalent rien) */
const hoursSinceMonday = (date: Date): number => {
  const day = (date.getDay() + 6) % 7
  return day * 24 + date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600
    + date.getMilliseconds() / 3_600_000
}

/**
 * Part de la semaine éveillée déjà écoulée, de 0 à 1 : la semaine commence au lever du lundi et finit au coucher du
 * dernier jour ; la valeur reste fixe pendant le sommeil et à 1 après le dernier jour, jusqu'au lundi suivant
 */
export const progress = (date: Date, settings: Settings): number => {
  const length = awakeHours(settings)
  const total = settings.days * length
  const end = (settings.days - 1) * 24 + settings.wake + length
  let hours = hoursSinceMonday(date)
  // Un coucher après minuit le dernier jour, ou un lever tardif le lundi : la nuit du dimanche au lundi
  // appartient encore à la semaine précédente
  if (hours + HOURS_PER_WEEK < end) hours += HOURS_PER_WEEK
  let elapsed = 0
  for (let day = 0; day < settings.days; day++) {
    elapsed += Math.min(Math.max(hours - (day * 24 + settings.wake), 0), length)
  }
  return elapsed / total
}

/** Réglages lus dans une adresse ou une requête : une valeur absente ou hors limites reprend celle par défaut */
export const normalize = (days: number, wake: number, sleep: number): Settings => {
  const hour = (value: number, fallback: number) => Number.isInteger(value) && value >= 0 && value < 24 ? value : fallback
  return {
    days: days === 5 || days === 7 ? days : DEFAULTS.days,
    wake: hour(wake, DEFAULTS.wake),
    sleep: hour(sleep, DEFAULTS.sleep),
  }
}
