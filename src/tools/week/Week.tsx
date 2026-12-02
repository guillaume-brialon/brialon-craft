import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import type { ToolProps } from '../registry.ts'
import { usePeriodicTimestamp } from '../../shared/clock.ts'
import { DEFAULTS, normalize, progress, type Settings } from './progress.ts'
import Bar from './Bar.tsx'
import SettingsButton from '../../shared/SettingsButton.tsx'
import SettingsDialog from './SettingsDialog.tsx'
import './week.css'

const REFRESH_MS = 10_000

// Adresse publique de la page seule : /week/<jours>/<lever>/<coucher>
const PATH = /^\/week(?:\/(\d+)\/(\d+)\/(\d+))?\/?$/

/** Nombre lu dans l'adresse, NaN s'il est absent (et non 0, qui est une heure valable) */
const toNumber = (value: string | null | undefined): number => {
  return value ? Number(value) : NaN
}

/** Réglages demandés par l'adresse de la page seule : /week/7/9/23 ou ?days=7&wake=9&sleep=23 */
const settingsFromLocation = (): Settings => {
  const fromPath = PATH.exec(location.pathname)
  if (fromPath) return normalize(toNumber(fromPath[1]), toNumber(fromPath[2]), toNumber(fromPath[3]))
  const query = new URLSearchParams(location.search)
  return normalize(toNumber(query.get('days')), toNumber(query.get('wake')), toNumber(query.get('sleep')))
}

const writeLocation = ({ days, wake, sleep }: Settings) => {
  const url = new URL(location.href)
  if (PATH.test(url.pathname)) url.pathname = `/week/${days}/${wake}/${sleep}`
  else {
    url.searchParams.set('days', String(days))
    url.searchParams.set('wake', String(wake))
    url.searchParams.set('sleep', String(sleep))
  }
  history.replaceState(null, '', url)
}

/** Pourcentage au dixième, à la française et sans son signe : 0,0, 20,7, 100,0 */
const formatPercent = (ratio: number): string => {
  return (Math.round(ratio * 1000) / 10).toFixed(1).replace('.', ',')
}

const Week = ({ standalone }: ToolProps) => {
  const [settings, setSettings] = useState(() => {
    if (!standalone) return DEFAULTS
    // L'adresse est complétée ou corrigée dès l'arrivée (/week devient /week/7/9/23) : un remplacement sans
    // conséquence s'il est fait deux fois
    const initial = settingsFromLocation()
    writeLocation(initial)
    return initial
  })
  const [open, setOpen] = useState(false)
  const opener = useRef<HTMLButtonElement>(null)
  const now = usePeriodicTimestamp(REFRESH_MS)
  const ratio = progress(new Date(now), settings)
  const percent = formatPercent(ratio)
  const [integer, decimal] = percent.split(',')
  const label = `${percent} %`

  const close = () => {
    // Le bouton ne peut reprendre le focus qu'une fois l'outil redevenu actif
    flushSync(() => setOpen(false))
    opener.current?.focus()
  }

  const apply = (next: Settings) => {
    setSettings(next)
    if (standalone) writeLocation(next)
    close()
  }

  return (
    <div className="app week">
      {/* En page seule, l'onglet montre la progression ; dans le cadre, la page Artisanat garde son titre */}
      {standalone && <title>{`${label} de la semaine`}</title>}
      <div className="stage" inert={open}>
        <SettingsButton ref={opener} onClick={() => setOpen(true)}/>
        {/* Dans une fonte à chasse fixe, la virgule et l'espace prendraient la largeur d'un chiffre : la virgule est
            resserrée, et une marge fine remplace l'espace avant le signe */}
        <p className="percent" aria-hidden="true">
          {integer}<span className="comma">,</span>{decimal}<span className="unit">%</span>
        </p>
        <Bar days={settings.days} ratio={ratio} label={`${label} de la semaine écoulés`}/>
      </div>
      {open && <SettingsDialog settings={settings} onApply={apply} onCancel={close}/>}
    </div>
  )
}

export default Week
