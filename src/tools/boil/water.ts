export const BOILING = 100

// Chaleur massique de l'eau, en J/(kg·K) ; un litre pèse un kilogramme
const WATER_HEAT = 4186
// Rendement de la bouilloire, calé sur une mesure : 1,7 l chauffés de 12 à 100 °C en 5 min 30 par 2 200 W
const EFFICIENCY = 1.7 * WATER_HEAT * (BOILING - 12) / (2200 * 330)

// Température intérieure, et part de l'écart avec l'eau du réseau que comblent les canalisations du logement :
// calée sur une mesure, 17 °C au robinet le 2 décembre à 45° de latitude
const INDOOR = 20
const BUILDING_SHARE = 0.5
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
 * Température de l'eau du réseau (°C), d'après le modèle de Burch et Christensen (NREL, 2007), passé en degrés
 * Celsius : l'eau suit l'air avec retard et amortie par le sol, d'autant plus que le climat est froid.
 * Les saisons sont inversées dans l'hémisphère sud.
 */
const mainsTemperature = (date: Date, latitude: number): number => {
  const { mean, swing } = climate(latitude)
  const ratio = Math.max(0, 0.4 + 0.018 * (mean - 6.67))
  const lagDays = 35 - 1.8 * (mean - 6.67)
  const phase = 0.986 * (dayOfYear(date) - 15 - lagDays) - 90 + (latitude < 0 ? 180 : 0)
  return Math.max(MAINS_MIN, mean + 3.3 + ratio * swing / 2 * Math.sin(phase * DEGREE))
}

/** Température de l'eau au robinet (°C) : celle du réseau, rapprochée de la température intérieure par le logement */
export const tapTemperature = (date: Date, latitude: number): number => {
  const mains = mainsTemperature(date, latitude)
  return mains + BUILDING_SHARE * Math.max(0, INDOOR - mains)
}

/** Durée de chauffe jusqu'à l'ébullition, en millisecondes, pour `volume` litres partis de `start` °C */
export const heatingDuration = (volume: number, power: number, start: number): number => {
  return volume * WATER_HEAT * (BOILING - start) / (EFFICIENCY * power) * 1000
}

/** Température de l'eau (°C) pour une part de chauffe de 0 à 1 : à puissance constante, elle monte régulièrement */
export const waterTemperature = (start: number, ratio: number): number => {
  return start + (BOILING - start) * ratio
}
