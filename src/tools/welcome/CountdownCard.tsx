import { usePeriodicTimestamp } from '../../shared/clock.ts'
import { useStored } from '../../shared/storage.ts'
import Choices from '../../shared/Choices.tsx'
import { CHOICES, countdown } from '../countdown/countdown.ts'

// Rafraîchissement plus fin que la seconde : l'affichage ne saute ni ne répète aucune seconde
const REFRESH_MS = 200

// Échéance visée, en toutes lettres
const GOALS: Record<number, string> = {
  15: 'Jusqu\'au prochain quart d\'heure',
  30: 'Jusqu\'à la prochaine demi-heure',
  60: 'Jusqu\'à la prochaine heure pile',
}

/** Durée lue dans le localStorage : un quart d'heure par défaut */
const parseMinutes = (value: unknown): number => {
  return typeof value === 'number' && CHOICES.includes(value) ? value : CHOICES[0]
}

/** Carte Décompte : le temps restant jusqu'au prochain quart d'heure, demi-heure ou heure pile, comme l'outil */
const CountdownCard = () => {
  const [minutes, setMinutes] = useStored('welcome.countdown', parseMinutes)
  const now = usePeriodicTimestamp(REFRESH_MS)
  const { ratio, label, at } = countdown(now, minutes)
  const [mins, secs] = label.split(':')

  return (
    <section className="card countdown-card" aria-labelledby="welcome-countdown">
      <div className="card-head">
        <h2 className="card-title" id="welcome-countdown">Décompte</h2>
        <Choices values={CHOICES} value={minutes} format={value => `${value} min`} onChange={setMinutes}/>
      </div>
      {/* Comme la virgule du pourcentage, les deux-points sont resserrés dans leur case de chiffre */}
      <p className="reading" role="timer" aria-label={`${label} avant ${at}`}>
        {mins}<span className="colon">:</span>{secs}
      </p>
      <div className="meter plain" aria-hidden="true">
        <div className="meter-fill" style={{ left: 0, width: `${ratio * 100}%` }}/>
      </div>
      <p className="caption">{GOALS[minutes]}, à {at}.</p>
    </section>
  )
}

export default CountdownCard
