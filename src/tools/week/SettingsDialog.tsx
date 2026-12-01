import { useState, type FormEvent } from 'react'
import { awakeHours, DEFAULTS, type Days, type Settings } from './progress.ts'

type HourKey = 'wake' | 'sleep'

const DAYS: { value: Days, label: string }[] = [
  { value: 7, label: '7 jours' },
  { value: 5, label: '5 jours' },
]

const HOURS: { key: HourKey, label: string }[] = [
  { key: 'wake', label: 'Lever' },
  { key: 'sleep', label: 'Coucher' },
]

/** Heure pleine au format 9h00 */
const formatHour = (hour: number): string => {
  return `${hour}h00`
}

/**
 * Phrases qui expliquent une journée inhabituelle, coucher après minuit ou journée de 24 h, avec celle qui
 * s'applique : toutes sont rendues pour réserver leur place (voir week.css)
 */
const dayNotes = ({ wake, sleep }: Settings): { text: string, shown: boolean }[] => {
  return [
    { text: 'Journées de 24 h, d\'un lever au suivant.', shown: sleep === wake },
    { text: `Coucher le lendemain à ${formatHour(sleep)}.`, shown: sleep < wake },
  ]
}

interface Props {
  /** Réglages en cours, repris à l'ouverture */
  settings: Settings
  onApply: (settings: Settings) => void
  onCancel: () => void
}

/** Modale des paramètres : rien n'est appliqué avant la validation */
const SettingsDialog = ({ settings, onApply, onCancel }: Props) => {
  const [draft, setDraft] = useState(settings)
  const length = awakeHours(draft)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    onApply(draft)
  }

  return (
    // Un clic sur le voile, hors de la modale, l'annule comme la touche Échap
    <div className="veil" onClick={event => event.target === event.currentTarget && onCancel()}
         onKeyDown={event => event.key === 'Escape' && onCancel()}>
      {/* tabIndex : un clic sur un texte de la modale y garde le focus, donc la touche Échap */}
      <form className="dialog" role="dialog" aria-modal="true" aria-labelledby="week-settings-title" tabIndex={-1}
            onSubmit={submit}>
        <p className="title" id="week-settings-title">Paramètres</p>
        <div className="choice" role="group" aria-label="Semaine">
          <span className="name">Semaine</span>
          <div className="segmented">
            {DAYS.map(({ value, label }) => (
              <button key={value} type="button" aria-pressed={draft.days === value}
                      autoFocus={settings.days === value} onClick={() => setDraft({ ...draft, days: value })}>
                {label}
              </button>
            ))}
          </div>
        </div>
        {HOURS.map(({ key, label }) => (
          <label className="choice" key={key}>
            <span className="name">{label}</span>
            <select value={draft[key]} onChange={event => setDraft({ ...draft, [key]: Number(event.target.value) })}>
              {Array.from({ length: 24 }, (_, hour) => (
                <option key={hour} value={hour}>{formatHour(hour)}</option>
              ))}
            </select>
          </label>
        ))}
        <output className="summary">
          <span>{length} h par jour, {length * draft.days} h par semaine.</span>
          {/* Une ligne à part, de hauteur fixe : la modale ne bouge pas quand une phrase apparaît */}
          <span className="notes">
            {dayNotes(draft).map(({ text, shown }, index) => (
              <span key={index} className={shown ? undefined : 'hidden'}>{text}</span>
            ))}
          </span>
        </output>
        <div className="buttons">
          <button type="button" className="button ghost reset" onClick={() => setDraft(DEFAULTS)}>
            Réinitialiser
          </button>
          <button type="button" className="button ghost" onClick={onCancel}>Annuler</button>
          <button type="submit" className="button primary">Appliquer</button>
        </div>
      </form>
    </div>
  )
}

export default SettingsDialog
