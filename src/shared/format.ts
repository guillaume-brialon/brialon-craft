const formatters = new Map<number, Intl.NumberFormat>()

/** Nombre au format français avec `digits` décimales */
export const formatNumber = (value: number, digits = 0): string => {
  let formatter = formatters.get(digits)
  if (!formatter) {
    formatter = new Intl.NumberFormat('fr', { minimumFractionDigits: digits, maximumFractionDigits: digits })
    formatters.set(digits, formatter)
  }
  return formatter.format(value)
}

export const formatWithUnit = (value: number, unit: string, digits = 0): string => {
  return `${formatNumber(value, digits)} ${unit}`
}

/** Accord simple : « 2 heures », « 1,5 heure » */
export const plural = (value: number, word: string): string => {
  return value >= 2 ? word + 's' : word
}

/** Pourcentage au dixième d'une part de 0 à 1, à la française et sans son signe : 0,0, 20,7, 100,0 */
export const formatTenths = (ratio: number): string => {
  return (Math.round(ratio * 1000) / 10).toFixed(1).replace('.', ',')
}

/** Nombre arrondi et signé, avec un vrai signe moins : « +24 », « −24 », et « 0 » de part et d'autre du zéro */
export const formatSigned = (value: number): string => {
  const rounded = Math.round(value)
  if (rounded === 0) return '0'
  return `${rounded > 0 ? '+' : '−'}${Math.abs(rounded)}`
}
