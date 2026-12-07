export const BOILING = 100

// Températures d'alarme proposées : la dernière est l'ébullition
export const TARGETS = [70, 80, 90, BOILING]

// Chaleur massique de l'eau, en J/(kg·K) ; un litre pèse un kilogramme
const WATER_HEAT = 4186
// Temps mort du départ, en ms : la résistance et la plaque du fond chauffent avant l'eau. Mesuré à 19 et 20 s avec
// 1,7 et 0,5 l sur une bouilloire froide de 1 800 W : il ne dépend pas du volume
const DEAD_TIME = 20_000
// Rendement de la bouilloire, calé sur une mesure au thermomètre : 1,7 l chauffés de 13,5 à 80 °C en 4 min 33 par
// 2 200 W, dont le temps mort
const EFFICIENCY = 1.7 * WATER_HEAT * (80 - 13.5) / (2200 * (273 - DEAD_TIME / 1000))

// Écart du modèle NREL entre l'eau du réseau et l'air (6 °F)
const MAINS_OFFSET = 6 * 5 / 9

// L'eau ne sort jamais gelée du réseau
const MAINS_MIN = 1

const DAY_MS = 86_400_000
const DEGREE = Math.PI / 180

export interface Settings {
  /** Puissance de la bouilloire, en W */
  power: number
  /** Contenance de la bouilloire, en litres : le volume le plus grand que l'on peut chauffer */
  capacity: number
  /** Latitude du robinet, en degrés : positive au nord, négative au sud */
  latitude: number
}

export const DEFAULTS: Settings = { power: 2200, capacity: 1.7, latitude: 45 }

// Puissances et contenances les plus répandues parmi les bouilloires vendues en France
export const POWERS = [2000, 2200, 2400]
export const CAPACITIES = [1, 1.5, 1.7]
export const LATITUDE_MAX = 90
// Plus petit volume que l'on peut chauffer
export const MIN_VOLUME = 0.2

/** Réglages lus dans une adresse ou un formulaire : une valeur absente ou hors des choix reprend celle par défaut */
export const normalize = (values: Record<keyof Settings, number>): Settings => {
  const { power, capacity, latitude } = values
  return {
    power: POWERS.includes(power) ? power : DEFAULTS.power,
    capacity: CAPACITIES.includes(capacity) ? capacity : DEFAULTS.capacity,
    latitude: Number.isFinite(latitude) && Math.abs(latitude) <= LATITUDE_MAX ? latitude : DEFAULTS.latitude,
  }
}

/** Jour de l'année, de 1 au 1er janvier à 365 ou 366 */
const dayOfYear = (date: Date): number => {
  const yearStart = new Date(date.getFullYear(), 0, 1)
  return Math.floor((date.getTime() - yearStart.getTime()) / DAY_MS) + 1
}

/**
 * Climat moyen d'une latitude, en °C : température annuelle de l'air (27,5 à l'équateur, 12,5 à 45°, 5 à 60°) et
 * écart entre le mois le plus chaud et le plus froid (2 à l'équateur, 17,6 à 45°). Ajusté à la main sur des villes
 * d'Europe, d'Afrique et d'Asie ; le climat réel dépend aussi de l'océan et de l'altitude.
 */
const climate = (latitude: number): { mean: number, swing: number } => {
  const angle = Math.abs(latitude) * DEGREE
  return { mean: 12.5 + 15 * Math.cos(2 * angle), swing: 2 + 22 * Math.sin(angle) }
}

/**
 * Température de l'eau au robinet (°C), celle du réseau, d'après le modèle de Burch et Christensen (NREL, 2007)
 * passé en degrés Celsius : l'eau suit l'air avec retard et amortie par le sol, d'autant plus que le climat est
 * froid, et reste un peu plus chaude que l'air en moyenne. Vérifié par une mesure de 13,5 °C le 7 décembre à 45° de
 * latitude, pour 13,8 °C calculés. Les saisons sont inversées au sud.
 */
export const tapTemperature = (date: Date, latitude: number): number => {
  const { mean, swing } = climate(latitude)
  const ratio = Math.max(0, 0.4 + 0.018 * (mean - 6.67))
  const lagDays = 35 - 1.8 * (mean - 6.67)
  const phase = 0.986 * (dayOfYear(date) - 15 - lagDays) - 90 + (latitude < 0 ? 180 : 0)
  return Math.max(MAINS_MIN, mean + MAINS_OFFSET + ratio * swing / 2 * Math.sin(phase * DEGREE))
}

/**
 * Durée de chauffe en millisecondes pour porter `volume` litres de `start` à `target` °C : le temps mort, puis une
 * montée proportionnelle au volume. Nulle si l'eau est déjà assez chaude.
 */
export const heatingDuration = (volume: number, power: number, start: number, target = BOILING): number => {
  if (target <= start) return 0
  return DEAD_TIME + volume * WATER_HEAT * (target - start) / (EFFICIENCY * power) * 1000
}

/**
 * Température de l'eau (°C) après `elapsed` ms d'une chauffe de `duration` ms vers `target` : elle reste à son départ
 * pendant le temps mort, puis monte régulièrement, à puissance constante
 */
export const waterTemperature = (start: number, elapsed: number, duration: number, target = BOILING): number => {
  const rise = duration - DEAD_TIME
  // Eau déjà assez chaude : pas de chauffe
  if (rise <= 0) return start
  return start + (target - start) * Math.min(1, Math.max(0, elapsed - DEAD_TIME) / rise)
}
