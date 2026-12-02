/** Contour d'une roue dentée centrée dans un carré de 16 : chaque dent monte du rayon intérieur à l'extérieur */
const gearPath = (teeth: number, inner: number, outer: number): string => {
  const step = 2 * Math.PI / teeth
  const point = (radius: number, angle: number) =>
    `${(8 + radius * Math.cos(angle)).toFixed(2)} ${(8 + radius * Math.sin(angle)).toFixed(2)}`
  const points = Array.from({ length: teeth }, (_, tooth) => {
    const start = tooth * step
    return [
      point(inner, start),
      point(outer, start + step * 0.12),
      point(outer, start + step * 0.38),
      point(inner, start + step * 0.5),
    ]
  }).flat()
  return `M${points.join('L')}Z`
}

const GEAR = gearPath(8, 5.3, 7.2)

/** Icône du bouton des paramètres */
const GearIcon = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path d={GEAR}/>
    <circle cx="8" cy="8" r="2.2"/>
  </svg>
)

export default GearIcon
