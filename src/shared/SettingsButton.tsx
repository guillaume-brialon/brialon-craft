import type { Ref } from 'react'
import GearIcon from './GearIcon.tsx'
import './settings.css'

interface Props {
  ref?: Ref<HTMLButtonElement>
  /** Vrai pour le placer dans le coin haut droit de l'outil ; faux s'il prend place dans une barre */
  corner?: boolean
  disabled?: boolean
  onClick: () => void
}

/** Bouton qui ouvre la modale des paramètres d'un outil : une roue dentée, en haut à droite */
const SettingsButton = ({ ref, corner = true, disabled, onClick }: Props) => (
  <button ref={ref} type="button" className={`button ghost settings${corner ? ' corner' : ''}`} aria-label="Paramètres"
          disabled={disabled} onClick={onClick}>
    <GearIcon/>
  </button>
)

export default SettingsButton
