import { useEffect, useState } from 'react'
import type { ToolProps } from '../registry.ts'
import { usePeriodicTimestamp } from '../../shared/clock.ts'
import { CHOICES, countdown, EASTER_EGG_MINUTES, title } from './countdown.ts'
import './countdown.css'

const DEFAULT_MINUTES = 15
const RADIUS = 44
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

/** Diviseur de 60 le plus proche : le décompte retombe toujours sur une heure pile */
const closestHourDivisor = (minutes: number): number => {
  let lower = Math.min(minutes, 60)
  while (60 % lower > 0) lower--
  let greater = Math.min(minutes, 60)
  while (60 % greater > 0) greater++
  return minutes - lower <= greater - minutes ? lower : greater
}

const normalize = (minutes: number): number => {
  if (!minutes || minutes < 1) return DEFAULT_MINUTES
  return minutes === EASTER_EGG_MINUTES ? minutes : closestHourDivisor(minutes)
}

/** Durée demandée par l'adresse de la page seule : /to/<minutes> (adresse publique) ou ?min=<minutes> */
const minutesFromLocation = (): number => {
  const fromPath = /\/to\/(\d+)\/?$/.exec(location.pathname)?.[1]
  const fromQuery = new URLSearchParams(location.search).get('min')
  return normalize(Number(fromPath ?? fromQuery))
}

const writeLocation = (minutes: number) => {
  const url = new URL(location.href)
  if (/^\/to(\/|$)/.test(url.pathname)) url.pathname = `/to/${minutes}`
  else url.searchParams.set('min', String(minutes))
  history.replaceState(null, '', url)
}

const Countdown = ({ standalone }: ToolProps) => {
  const [minutes, setMinutes] = useState(() => standalone ? minutesFromLocation() : DEFAULT_MINUTES)
  const now = usePeriodicTimestamp(100)

  // Seul effet conservé : l'adresse suit la durée dès l'arrivée, où une durée absente ou arrondie (/to/17) est corrigée
  useEffect(() => {
    if (standalone) writeLocation(minutes)
  }, [standalone, minutes])

  const { ratio, label, at } = countdown(now, minutes)

  return (
    <div className="app countdown">
      <div className="heading">
        <span className="title">{title(minutes)}</span>
        <span className="muted">➜ {at}</span>
      </div>
      <svg viewBox="0 0 100 100" role="timer" aria-label={`${label} avant ${at}`}>
        <circle className="trail" cx="50" cy="50" r={RADIUS}/>
        <circle className="path" cx="50" cy="50" r={RADIUS}
                strokeDasharray={CIRCUMFERENCE} strokeDashoffset={CIRCUMFERENCE * (1 - ratio)}/>
        <text x="50" y="50">{label}</text>
      </svg>
      <div className="segmented" role="group" aria-label="Durée">
        {CHOICES.map(choice => (
          <button key={choice} type="button" aria-pressed={minutes === choice} onClick={() => setMinutes(choice)}>
            {choice} min
          </button>
        ))}
      </div>
    </div>
  )
}

export default Countdown
