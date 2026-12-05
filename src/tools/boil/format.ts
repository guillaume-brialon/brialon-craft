import { formatNumber } from '../../shared/format.ts'

const pad = (n: number) => String(n).padStart(2, '0')

/** Secondes d'un décompte, arrondies au-dessus : il n'affiche zéro qu'une fois le temps écoulé */
const countdownSeconds = (ms: number): number => {
  return Math.ceil(ms / 1000)
}

/** Temps restant au format 05:30 */
export const formatClock = (ms: number): string => {
  const seconds = countdownSeconds(ms)
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`
}

/** Durée en toutes lettres, arrondie comme le décompte qu'elle annonce : 5 min 30 s, 45 s */
export const formatDuration = (ms: number): string => {
  const seconds = countdownSeconds(ms)
  const minutes = Math.floor(seconds / 60)
  return minutes ? `${minutes} min ${pad(seconds % 60)} s` : `${seconds} s`
}

/** Volume au dixième de litre : 1,7 l */
export const formatLitres = (litres: number): string => {
  return `${formatNumber(litres, 1)} l`
}

/** Puissance sans séparateur de milliers, comme sur les bouilloires : 2200 W */
export const formatWatts = (watts: number): string => {
  return `${watts} W`
}

/** Latitude avec son hémisphère, sur une seule ligne : 45° N, 33,9° S */
export const formatLatitude = (latitude: number): string => {
  const digits = Number.isInteger(latitude) ? 0 : 1
  return `${formatNumber(Math.abs(latitude), digits)}° ${latitude < 0 ? 'S' : 'N'}`
}
