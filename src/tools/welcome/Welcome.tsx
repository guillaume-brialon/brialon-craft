import { useState } from 'react'
import type { ToolProps } from '../registry.ts'
import { usePeriodicTimestamp } from '../../shared/clock.ts'
import { useStored } from '../../shared/storage.ts'
import { parseShortcuts, type Shortcut } from './shortcuts.ts'
import Search from './Search.tsx'
import Shortcuts from './Shortcuts.tsx'
import Editor from './Editor.tsx'
import WeekCard from './WeekCard.tsx'
import SunCard from './SunCard.tsx'
import './welcome.css'

const REFRESH_MS = 10_000

/**
 * Page « Nouvel onglet » de Firefox : logo, recherche, raccourcis et deux cartes (semaine, soleil), toujours en thème
 * sombre. En page seule, les liens et la recherche s'ouvrent dans l'onglet ; dans le cadre de la page Artisanat, dans
 * un nouvel onglet, pour ne pas la quitter.
 */
const Welcome = ({ standalone }: ToolProps) => {
  const [shortcuts, setShortcuts] = useStored('welcome.shortcuts', parseShortcuts)
  // Raccourci dont le menu est ouvert, et raccourci modifié (son rang ; la longueur de la liste pour un ajout)
  const [menu, setMenu] = useState<number | null>(null)
  const [editing, setEditing] = useState<number | null>(null)
  const now = usePeriodicTimestamp(REFRESH_MS)

  const edit = (index: number) => {
    setMenu(null)
    setEditing(index)
  }

  const remove = (index: number) => {
    setMenu(null)
    setShortcuts(shortcuts.toSpliced(index, 1))
  }

  const save = (shortcut: Shortcut) => {
    // Remplace le raccourci modifié, ou ajoute le nouveau en fin de liste
    setShortcuts(shortcuts.toSpliced(editing!, 1, shortcut))
    setEditing(null)
  }

  return (
    // Un clic ailleurs que sur le bouton « … » ferme le menu ouvert
    <div className="app welcome" data-theme="dark" onClick={() => menu !== null && setMenu(null)}>
      <div className="inner">
        <header>
          <a className="welcome-logo" href="https://brialon.com/" aria-label="Guillaume Brialon, accueil"
             target={standalone ? undefined : '_blank'}/>
        </header>
        <h1 className="sr-only">Nouvel onglet</h1>
        <Search standalone={standalone}/>
        <Shortcuts shortcuts={shortcuts} menu={menu} newTab={!standalone} onMenu={setMenu} onEdit={edit}
                   onRemove={remove} onAdd={() => edit(shortcuts.length)}/>
        <div className="cards">
          <WeekCard now={now}/>
          <SunCard now={now}/>
        </div>
      </div>
      {editing !== null && (
        <Editor shortcut={shortcuts[editing]} onSave={save} onCancel={() => setEditing(null)}/>
      )}
    </div>
  )
}

export default Welcome
