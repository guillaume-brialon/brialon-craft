import type { CSSProperties } from 'react'
import type { Days } from './progress.ts'
import './bar.css'

// Teinte du jour le plus avancé de la semaine, le premier ayant la teinte pleine (voir bar.css)
const LAST_STRENGTH = 0.3

interface Props {
  days: Days
  /** Part écoulée, de 0 à 1 */
  ratio: number
  /** Pourcentage affiché, pour les lecteurs d'écran */
  label: string
}

/**
 * Barre de la semaine : un segment par jour, empilés du lundi (dessus) au dernier jour (dessous) ; chacun part de
 * la gauche, si bien que seul son bord droit arrondi se voit. Le remplissage passe devant tous.
 */
const Bar = ({ days, ratio, label }: Props) => (
  <div className="week-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100}
       aria-valuenow={Math.round(ratio * 1000) / 10} aria-valuetext={label}>
    {Array.from({ length: days }, (_, day) => {
      const style = {
        width: `${(day + 1) / days * 100}%`,
        zIndex: days - day,
        '--strength': 1 - day / (days - 1) * (1 - LAST_STRENGTH),
      } as CSSProperties
      return <div key={day} className="day" style={style}/>
    })}
    <div className="fill" style={{ width: `${ratio * 100}%` }}/>
  </div>
)

export default Bar
