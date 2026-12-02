import { useId, type FormEvent, type ReactNode } from 'react'
import './settings.css'

interface Props {
  /** Réglages de l'outil, puis un éventuel résumé */
  children: ReactNode
  onApply: () => void
  onCancel: () => void
  /** Remet les réglages par défaut dans la modale, sans les appliquer */
  onReset: () => void
}

/**
 * Modale des paramètres d'un outil : rien n'est appliqué avant la validation, que le navigateur refuse tant qu'un
 * champ sort de ses bornes
 */
const SettingsModal = ({ children, onApply, onCancel, onReset }: Props) => {
  const titleId = useId()

  const submit = (event: FormEvent) => {
    event.preventDefault()
    onApply()
  }

  return (
    // Un clic sur le voile, hors de la modale, l'annule comme la touche Échap
    <div className="veil" onClick={event => event.target === event.currentTarget && onCancel()}
         onKeyDown={event => event.key === 'Escape' && onCancel()}>
      {/* tabIndex : un clic sur un texte de la modale y garde le focus, donc la touche Échap */}
      <form className="dialog" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}
            onSubmit={submit}>
        <p className="title" id={titleId}>Paramètres</p>
        {children}
        <div className="buttons">
          <button type="button" className="button ghost reset" onClick={onReset}>Réinitialiser</button>
          <button type="button" className="button ghost" onClick={onCancel}>Annuler</button>
          <button type="submit" className="button primary">Appliquer</button>
        </div>
      </form>
    </div>
  )
}

export default SettingsModal
