interface Props {
  id: string
  /** Saisie en cours, en texte pour laisser un champ vide ou un signe moins seul le temps de la frappe */
  value: string
  min: number
  max: number
  step?: number
  onChange: (value: string) => void
}

// Signes dessinés plutôt qu'écrits : le « + » d'une fonte n'est pas toujours centré sur la hauteur du bouton
const MINUS = 'M3 8h10'
const PLUS = 'M3 8h10M8 3v10'

/** Champ numérique entre deux boutons − et +, qui remplacent les flèches du navigateur */
const Stepper = ({ id, value, min, max, step = 1, onChange }: Props) => {
  const number = Number(value || NaN)
  const valid = Number.isFinite(number)

  // Un clic part de la valeur saisie, ramenée dans les bornes
  const add = (direction: number) => {
    const next = Math.min(max, Math.max(min, (valid ? number : 0) + direction * step))
    onChange(String(Math.round(next * 10) / 10))
  }

  return (
    <span className="stepper">
      <button type="button" aria-label="Moins" aria-controls={id} disabled={valid && number <= min}
              onClick={() => add(-1)}>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d={MINUS}/></svg>
      </button>
      <input id={id} type="number" inputMode="decimal" required min={min} max={max} step="any" value={value}
             onChange={event => onChange(event.target.value)}/>
      <button type="button" aria-label="Plus" aria-controls={id} disabled={valid && number >= max}
              onClick={() => add(1)}>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d={PLUS}/></svg>
      </button>
    </span>
  )
}

export default Stepper
