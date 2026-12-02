import { useState } from 'react'
import SettingsModal from '../../shared/SettingsModal.tsx'
import Setting from '../../shared/Setting.tsx'
import Choices from '../../shared/Choices.tsx'
import { awakeHours, DEFAULTS, type Days, type Settings } from './progress.ts'

type HourKey = 'wake' | 'sleep'

const DAYS: Days[] = [7, 5]

const HOURS: { key: HourKey, label: string }[] = [
  { key: 'wake', label: 'Lever' },
  { key: 'sleep', label: 'Coucher' },
]

/** Durée de la semaine : 7 jours, 5 jours */
const formatDays = (days: Days): string => {
  return `${days} jours`
}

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

/** Paramètres de la semaine : nombre de jours, heures de lever et de coucher */
const SettingsDialog = ({ settings, onApply, onCancel }: Props) => {
  const [draft, setDraft] = useState(settings)
  const length = awakeHours(draft)

  return (
    <SettingsModal onApply={() => onApply(draft)} onCancel={onCancel} onReset={() => setDraft(DEFAULTS)}>
      <Setting label="Semaine">
        <Choices values={DAYS} value={draft.days} format={formatDays} autoFocus
                 onChange={days => setDraft({ ...draft, days })}/>
      </Setting>
      {HOURS.map(({ key, label }) => (
        <Setting key={key} label={label} htmlFor={`week-${key}`}>
          <select id={`week-${key}`} value={draft[key]}
                  onChange={event => setDraft({ ...draft, [key]: Number(event.target.value) })}>
            {Array.from({ length: 24 }, (_, hour) => (
              <option key={hour} value={hour}>{formatHour(hour)}</option>
            ))}
          </select>
        </Setting>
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
    </SettingsModal>
  )
}

export default SettingsDialog
