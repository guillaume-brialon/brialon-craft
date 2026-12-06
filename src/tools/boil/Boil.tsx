import { useCallback, useId, useRef, useState, type CSSProperties } from 'react'
import { flushSync } from 'react-dom'
import type { ToolProps } from '../registry.ts'
import { usePeriodicTimestamp } from '../../shared/clock.ts'
import SettingsButton from '../../shared/SettingsButton.tsx'
import Choices from '../../shared/Choices.tsx'
import {
  BOILING, DEFAULTS, heatingDuration, MIN_VOLUME, normalize, TARGETS, tapTemperature, waterTemperature,
  type Settings,
} from './water.ts'
import { formatClock, formatLatitude, formatLitres, formatWatts } from './format.ts'
import { startHeating, type Heating } from './heating.ts'
import SettingsDialog from './SettingsDialog.tsx'
import './boil.css'

// Rythme de l'affichage, que le navigateur ralentit à une fois par seconde dans un onglet en arrière-plan
const REFRESH_MS = 250
const VOLUME_STEP = 0.1

// Adresse publique de la page seule : /boil/<puissance>/<volume max>/<latitude>
const PATH = /^\/boil(?:\/(\d+)\/(\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?))?\/?$/

/** Nombre lu dans l'adresse, NaN s'il est absent (et non 0, qui est une latitude valable) */
const toNumber = (value: string | null | undefined): number => {
  return value ? Number(value) : NaN
}

/** Réglages demandés par l'adresse de la page seule : /boil/2000/1.5/48.9 ou ?power=2000&capacity=1.5&latitude=48.9 */
const settingsFromLocation = (): Settings => {
  const fromPath = PATH.exec(location.pathname)
  if (fromPath) {
    return normalize({ power: toNumber(fromPath[1]), capacity: toNumber(fromPath[2]), latitude: toNumber(fromPath[3]) })
  }
  const query = new URLSearchParams(location.search)
  const read = (key: keyof Settings) => toNumber(query.get(key))
  return normalize({ power: read('power'), capacity: read('capacity'), latitude: read('latitude') })
}

const writeLocation = (settings: Settings) => {
  const url = new URL(location.href)
  if (PATH.test(url.pathname)) url.pathname = `/boil/${settings.power}/${settings.capacity}/${settings.latitude}`
  else for (const [key, value] of Object.entries(settings)) url.searchParams.set(key, String(value))
  history.replaceState(null, '', url)
}

/** Température d'alarme, sans coupure avant l'unité : 80 °C */
const formatTarget = (degrees: number): string => {
  return `${degrees} °C`
}

/** Phrase de la fin de chauffe, qui garde l'ébullition à part */
const doneMessage = (target: number): string => {
  return target === BOILING ? `L'eau bout : ${BOILING} °C atteints.` : `L'eau est à ${target} °C.`
}

/** Titre de l'onglet à la fin de chauffe */
const doneTitle = (target: number): string => {
  return target === BOILING ? 'L\'eau bout' : `L'eau est à ${target} °C`
}

const Boil = ({ standalone }: ToolProps) => {
  const [settings, setSettings] = useState(() => {
    if (!standalone) return DEFAULTS
    // L'adresse est complétée ou corrigée dès l'arrivée (/boil devient /boil/2200/1.7/45) : un remplacement sans
    // conséquence s'il est fait deux fois
    const initial = settingsFromLocation()
    writeLocation(initial)
    return initial
  })
  // Volume en train de chauffer et température d'alarme, réglables à tout moment
  const [volume, setVolume] = useState(settings.capacity)
  const [target, setTarget] = useState(BOILING)
  // Début de la chauffe (null à l'arrêt), et température d'alarme atteinte
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [done, setDone] = useState(false)
  const [open, setOpen] = useState(false)
  const opener = useRef<HTMLButtonElement>(null)
  const alarmId = useId()

  const running = startedAt !== null
  const now = usePeriodicTimestamp(REFRESH_MS, running && !done)
  const date = new Date(startedAt ?? now)
  const start = tapTemperature(date, settings.latitude)
  // Un changement de volume ou d'alarme recalcule tout, comme si la chauffe avait eu ces réglages depuis le départ
  const duration = heatingDuration(volume, settings.power, start, target)
  const elapsed = running ? Math.min(duration, Math.max(0, now - startedAt)) : 0
  // L'alarme est constatée au rendu, ce qui arrête l'horloge ; un volume ou une alarme relevés ensuite la relancent
  const reached = running && elapsed === duration
  if (reached !== done) setDone(reached)

  const ratio = duration ? elapsed / duration : 1
  const exact = waterTemperature(start, elapsed, duration, target)
  const temperature = Math.round(exact)
  // La couleur suit la température, de l'eau du robinet à l'ébullition, quelle que soit l'alarme
  const heat = (exact - start) / (BOILING - start)

  // Écran allumé et bip de l'alarme, menés par les clics, le curseur et les choix, seuls à changer son heure
  const heating = useRef<Heating>(null)
  // Fermer l'outil (cadre de la page Artisanat) arrête la chauffe : nettoyage du ref, stable d'un rendu à l'autre
  const stopOnUnmount = useCallback(() => () => heating.current?.stop(), [])

  /** Heure de l'alarme d'une chauffe partie à `at` avec `litres` d'eau, jusqu'à `degrees` °C */
  const ringsAt = (at: number, litres: number, degrees: number) => {
    return at + heatingDuration(litres, settings.power, tapTemperature(new Date(at), settings.latitude), degrees)
  }

  const toggle = () => {
    heating.current?.stop()
    heating.current = null
    if (running) {
      setStartedAt(null)
    } else {
      const at = Date.now()
      heating.current = startHeating(ringsAt(at, volume, target))
      setStartedAt(at)
    }
    setDone(false)
  }

  const changeVolume = (litres: number) => {
    setVolume(litres)
    if (startedAt !== null) heating.current?.reschedule(ringsAt(startedAt, litres, target))
  }

  const changeTarget = (degrees: number) => {
    setTarget(degrees)
    if (startedAt !== null) heating.current?.reschedule(ringsAt(startedAt, volume, degrees))
  }

  const close = () => {
    // Le bouton ne peut reprendre le focus qu'une fois l'outil redevenu actif
    flushSync(() => setOpen(false))
    opener.current?.focus()
  }

  const apply = (next: Settings) => {
    setSettings(next)
    setVolume(next.capacity)
    if (standalone) writeLocation(next)
    close()
  }

  return (
    <div ref={stopOnUnmount} className="app boil" style={{ '--heat': heat } as CSSProperties}>
      {/* Page seule : l'onglet du navigateur suit la chauffe */}
      {standalone && running && (
        <title>{done ? doneTitle(target) : `${temperature} °C · eau qui chauffe`}</title>
      )}
      <div className="stage" inert={open}>
        {/* Les réglages ne changent qu'à l'arrêt */}
        <SettingsButton ref={opener} disabled={running} onClick={() => setOpen(true)}/>
        <p className="label">Température de l'eau</p>
        {/* Pas d'espace avant l'unité, qui prendrait une pleine chasse dans une fonte à chasse fixe : une marge fine
            la remplace */}
        <p className="temperature" aria-hidden="true">{temperature}<span className="unit">°C</span></p>
        <div className="track" role="progressbar" aria-valuemin={0} aria-valuemax={100}
             aria-valuenow={Math.round(ratio * 100)} aria-valuetext={`${temperature} °C`}>
          <div className="rest" style={{ width: `${(1 - ratio) * 100}%` }}/>
        </div>
        <p className="timer" role="timer" aria-label="Temps restant">{formatClock(duration - elapsed)}</p>
        <label className="volume">
          <span className="name">Volume</span>
          <output>{formatLitres(volume)}</output>
          <input type="range" min={MIN_VOLUME} max={settings.capacity} step={VOLUME_STEP} value={volume}
                 onChange={event => changeVolume(Number(event.target.value))}/>
        </label>
        <div className="alarm" role="group" aria-labelledby={alarmId}>
          <span className="name" id={alarmId}>Alarme</span>
          <Choices values={TARGETS} value={target} format={formatTarget} onChange={changeTarget}/>
        </div>
        <dl className="recap">
          <div><dt>Départ</dt><dd>{Math.round(start)} °C</dd></div>
          <div><dt>Latitude</dt><dd>{formatLatitude(settings.latitude)}</dd></div>
          <div><dt>Puissance</dt><dd>{formatWatts(settings.power)}</dd></div>
        </dl>
        <p className="end" role="status">{done && doneMessage(target)}</p>
        <button type="button" className={`button start ${running ? 'ghost' : 'primary'}`} onClick={toggle}>
          {running ? 'Réinitialiser' : 'Démarrer'}
        </button>
      </div>
      {open && <SettingsDialog settings={settings} date={date} onApply={apply} onCancel={close}/>}
    </div>
  )
}

export default Boil
