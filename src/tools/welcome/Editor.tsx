import { useId, useState, type FormEvent, type MouseEvent } from 'react'
import { faviconFor, hostName, withProtocol, type Shortcut } from './shortcuts.ts'
import TileIcon from './TileIcon.tsx'

interface Props {
  /** Raccourci modifié, absent pour un ajout */
  shortcut?: Shortcut
  onSave: (shortcut: Shortcut) => void
  onCancel: () => void
}

/**
 * Ouvre la modale dès son insertion, la referme à son retrait : le navigateur donne alors le focus au premier champ,
 * puis le rend à l'élément qui l'avait avant l'ouverture
 */
const showModal = (dialog: HTMLDialogElement | null) => {
  if (!dialog) return
  dialog.showModal()
  return () => dialog.close()
}

/** Modale d'ajout ou de modification d'un raccourci */
const Editor = ({ shortcut, onSave, onCancel }: Props) => {
  const [name, setName] = useState(shortcut?.name ?? '')
  const [url, setUrl] = useState(shortcut?.url ?? '')
  const [icon, setIcon] = useState(shortcut?.icon ?? '')
  const titleId = useId()
  const favicon = faviconFor(url.trim())
  const preview = icon.trim() ? withProtocol(icon.trim()) : favicon

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const address = withProtocol(url.trim())
    onSave({
      name: name.trim() || hostName(address),
      url: address,
      icon: icon.trim() ? withProtocol(icon.trim()) : '',
    })
  }

  // Un clic sur le voile, hors du formulaire qui remplit la modale, l'annule comme la touche Échap
  const clickOutside = (event: MouseEvent) => {
    if (event.target === event.currentTarget) onCancel()
  }

  return (
    <dialog ref={showModal} className="editor" aria-labelledby={titleId} onCancel={onCancel} onClick={clickOutside}>
      <form onSubmit={submit}>
        <h2 id={titleId}>{shortcut ? 'Modifier le raccourci' : 'Ajouter un raccourci'}</h2>
        <label className="field">
          Titre
          <input type="text" value={name} placeholder="Nom affiché sous l'icône"
                 onChange={event => setName(event.target.value)}/>
        </label>
        <label className="field">
          Adresse web
          {/* Un champ texte et non url : « example.com », sans protocole, est accepté puis complété */}
          <input type="text" inputMode="url" required value={url} placeholder="https://" spellCheck={false}
                 onChange={event => setUrl(event.target.value)}/>
        </label>
        <div className="icon-row">
          <TileIcon src={preview}/>
          <label className="field">
            Icône
            <input type="text" inputMode="url" value={icon} placeholder={favicon || 'https://…/icone.png'}
                   spellCheck={false} onChange={event => setIcon(event.target.value)}/>
          </label>
        </div>
        <p className="help">Laissez l'icône vide pour reprendre le favicon du site, ou saisissez l'adresse d'une image.</p>
        <div className="dialog-buttons">
          <button type="button" className="button ghost" onClick={onCancel}>Annuler</button>
          <button type="submit" className="button primary">Enregistrer</button>
        </div>
      </form>
    </dialog>
  )
}

export default Editor
