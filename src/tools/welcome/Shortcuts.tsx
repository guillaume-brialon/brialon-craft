import type { Shortcut } from './shortcuts.ts'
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
  onAdd: () => void
}

/** Grille des raccourcis, terminée par la case d'ajout */
const Shortcuts = ({ shortcuts, menu, newTab, onMenu, onEdit, onRemove, onAdd }: Props) => (
  <section className="card" aria-labelledby="welcome-shortcuts">
    <h2 className="card-title" id="welcome-shortcuts">Raccourcis</h2>
    <ul className="shortcuts">
      {shortcuts.map((shortcut, index) => (
        <Tile key={index} shortcut={shortcut} menuOpen={menu === index} newTab={newTab}
              onToggleMenu={() => onMenu(menu === index ? null : index)} onCloseMenu={() => onMenu(null)}
              onEdit={() => onEdit(index)} onRemove={() => onRemove(index)}/>
      ))}
      <li className="tile-cell">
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

export default Shortcuts
