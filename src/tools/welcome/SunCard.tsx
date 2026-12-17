import { formatSigned } from '../../shared/format.ts'
import Percent from '../../shared/Percent.tsx'
import { DAY_MS, delay, MILESTONE_NAMES, milestonesBetween, OBLIQUITY, solarDeclination, startOfDay, YEAR_MS }
  from '../declination/sun.ts'

const weekdayDate = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
const dayAndMonth = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' })

interface Props {
  now: number
}

/**
 * Carte Déclinaison solaire : la part atteinte de la déclinaison maximale, comme la jauge de l'outil, et le prochain
 * équinoxe ou solstice
 */
const SunCard = ({ now }: Props) => {
  const value = (100 * solarDeclination(now)) / OBLIQUITY
  const signed = formatSigned(value)
  // Un repère reste le prochain jusqu'à la fin de son jour
  const day = startOfDay(now)
  const next = milestonesBetween(day, day + YEAR_MS)[0]

  return (
    <section className="card sun-card" aria-labelledby="welcome-sun">
      <div className="card-head">
        <h2 className="card-title" id="welcome-sun">Déclinaison solaire</h2>
      </div>
      <p className="date">{weekdayDate.format(now)}</p>
      <p className="reading" aria-hidden="true"><Percent value={signed}/></p>
      <div className="meter" role="meter" aria-label="Déclinaison solaire" aria-valuemin={-100} aria-valuemax={100}
           aria-valuenow={Math.round(value)} aria-valuetext={`${signed} %`}>
        <div className="meter-fill" style={{ left: `${50 + Math.min(0, value) / 2}%`, width: `${Math.abs(value) / 2}%` }}/>
      </div>
      {next && (
        <p className="caption">
          Prochain repère : {MILESTONE_NAMES[next.quarter]}, le {dayAndMonth.format(next.at)},{' '}
          {delay(Math.round((startOfDay(next.at) - day) / DAY_MS))}.
        </p>
      )}
    </section>
  )
}

export default SunCard
