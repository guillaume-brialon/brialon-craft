import { useState, type DragEvent } from 'react'
import { moved, type Shortcut } from './shortcuts.ts'
import Tile from './Tile.tsx'

interface Props {
  shortcuts: Shortcut[]
  /** Rang du raccourci dont le menu est ouvert */
  menu: number | null
  /** Ouvre les raccourcis dans un nouvel onglet */
  newTab: boolean
  onMenu: (index: number | null) => void
  onEdit: (index: number) => void
  onRemove: (index: number) => void
  onMove: (from: number, to: number) => void
  onAdd: () => void
}

/**
 * Grille des raccourcis, terminée par la case d'ajout : posée sur le fond de la page, sans carte ni titre visible.
 * Un raccourci se déplace en le glissant ; l'ordre n'est enregistré qu'au dépôt dans la grille.
 */
const Shortcuts = ({ shortcuts, menu, newTab, onMenu, onEdit, onRemove, onMove, onAdd }: Props) => {
  // Déplacement en cours : rang du raccourci dans la liste, et rang où il serait déposé
  const [drag, setDrag] = useState<{ from: number, to: number } | null>(null)
  // Rangs de la liste dans l'ordre affiché. Seule la propriété CSS order change pendant le geste : déplacer
  // l'élément saisi dans la page pourrait interrompre le glisser.
  const ranks = shortcuts.map((_, index) => index)
  const shown = drag ? moved(ranks, drag.from, drag.to) : ranks

  const start = (index: number) => {
    onMenu(null)
    setDrag({ from: index, to: index })
  }

  const moveTo = (to: number) => {
    if (drag && drag.to !== to) setDrag({ ...drag, to })
  }

  // À l'entrée sur une case comme au survol : accepter le seul survol perdrait un dépôt fait aussitôt entré
  const accept = (event: DragEvent) => {
    // Sans déplacement en cours (fichier ou lien venu d'ailleurs), le navigateur garde son comportement
    if (!drag) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }

  const leave = (event: DragEvent) => {
    // Hors de la grille, le raccourci reprend sa place : l'y lâcher ne change rien
    if (drag && !event.currentTarget.contains(event.relatedTarget as Node | null)) moveTo(drag.from)
  }

  const drop = (event: DragEvent) => {
    if (!drag) return
    event.preventDefault()
    if (drag.to !== drag.from) onMove(drag.from, drag.to)
    setDrag(null)
  }

  return (
    <section aria-label="Raccourcis">
      <ul className="shortcuts" onDragEnter={accept} onDragOver={accept} onDragLeave={leave}
          onDrop={drop}>
        {shortcuts.map((shortcut, index) => (
          <Tile key={index} shortcut={shortcut} menuOpen={menu === index} newTab={newTab}
                position={shown.indexOf(index)} dragged={drag?.from === index} onDragStart={() => start(index)}
                onDragEnter={() => moveTo(shown.indexOf(index))} onDragEnd={() => setDrag(null)}
                onToggleMenu={() => onMenu(menu === index ? null : index)} onCloseMenu={() => onMenu(null)}
                onEdit={() => onEdit(index)} onRemove={() => onRemove(index)}/>
        ))}
        <li className="tile-cell" style={{ order: shortcuts.length }} onDragEnter={() => moveTo(shortcuts.length - 1)}>
          <button type="button" className="tile add" onClick={onAdd}>
            <span className="tile-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>
            </span>
            <span className="tile-name">Ajouter</span>
          </button>
        </li>
      </ul>
    </section>
  )
}

export default Shortcuts
