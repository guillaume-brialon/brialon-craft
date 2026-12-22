import { useId, useRef, type DragEvent, type KeyboardEvent, type MouseEvent } from 'react'
import type { Shortcut } from './shortcuts.ts'
import ShortcutIcon from './ShortcutIcon.tsx'

interface Props {
  shortcut: Shortcut
  menuOpen: boolean
  /** Ouvre le lien dans un nouvel onglet */
  newTab: boolean
  /** Rang affiché, différent du rang dans la liste pendant un déplacement */
  position: number
  dragged: boolean
  onDragStart: () => void
  /** Un raccourci déplacé arrive sur celui-ci */
  onDragEnter: () => void
  onDragEnd: () => void
  onToggleMenu: () => void
  onCloseMenu: () => void
  onEdit: () => void
  onRemove: () => void
}

/** Raccourci : son lien, à glisser pour le déplacer, et le bouton « … » qui ouvre le menu Modifier / Supprimer */
const Tile = ({
  shortcut, menuOpen, newTab, position, dragged,
  onDragStart, onDragEnter, onDragEnd, onToggleMenu, onCloseMenu, onEdit, onRemove,
}: Props) => {
  const menuId = useId()
  const more = useRef<HTMLButtonElement>(null)

  // Les clics du bouton et du menu ne remontent pas jusqu'à l'outil, qui fermerait le menu
  const handle = (action: () => void) => (event: MouseEvent) => {
    event.stopPropagation()
    action()
  }

  const keyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !menuOpen) return
    onCloseMenu()
    more.current?.focus()
  }

  const edit = () => {
    // Le focus revient au bouton « … » avant l'ouverture de la modale, qui le lui rendra à sa fermeture
    more.current?.focus()
    onEdit()
  }

  const dragStart = (event: DragEvent<HTMLAnchorElement>) => {
    const link = event.currentTarget
    const box = link.getBoundingClientRect()
    const data = event.dataTransfer
    // Le lien reste aussi déposable ailleurs, dans la barre personnelle par exemple
    data.effectAllowed = 'all'
    data.setData('text/uri-list', shortcut.url)
    data.setData('text/plain', shortcut.url)
    data.setDragImage(link, event.clientX - box.left, event.clientY - box.top)
    // Le focus pris au clic resterait à l'ancienne place du raccourci, qui paraîtrait survolée
    link.blur()
    onDragStart()
  }

  return (
    <li className={dragged ? 'tile-cell dragged' : 'tile-cell'} style={{ order: position }} onKeyDown={keyDown}
        onDragEnter={onDragEnter}>
      <a className="tile" href={shortcut.url} target={newTab ? '_blank' : undefined} onDragStart={dragStart}
         onDragEnd={onDragEnd}>
        <ShortcutIcon icon={shortcut.icon} url={shortcut.url}/>
        <span className="tile-name">{shortcut.name}</span>
      </a>
      <button ref={more} type="button" className="more" aria-label={`Options du raccourci ${shortcut.name}`}
              aria-expanded={menuOpen} aria-controls={menuOpen ? menuId : undefined} onClick={handle(onToggleMenu)}>
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <circle cx="5" cy="12" r="1.8"/>
          <circle cx="12" cy="12" r="1.8"/>
          <circle cx="19" cy="12" r="1.8"/>
        </svg>
      </button>
      {menuOpen && (
        <div className="menu" id={menuId}>
          <button type="button" autoFocus onClick={handle(edit)}>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M12 20h9"/>
              <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>
            </svg>
            Modifier
          </button>
          <button type="button" onClick={handle(onRemove)}>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M3 6h18"/>
              <path d="M8 6V4h8v2"/>
              <path d="M19 6l-1 14H6L5 6"/>
            </svg>
            Supprimer
          </button>
        </div>
      )}
    </li>
  )
}

export default Tile
