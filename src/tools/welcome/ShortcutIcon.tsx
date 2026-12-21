import { Suspense } from 'react'
import { faviconFor } from './shortcuts.ts'
import SiteIcon from './SiteIcon.tsx'
import TileIcon from './TileIcon.tsx'

interface Props {
  /** Adresse d'une image choisie, vide pour l'icône du site */
  icon: string
  /** Adresse du raccourci */
  url: string
}

/** Icône d'un raccourci : l'image choisie, sinon celle de son site, avec son /favicon.ico le temps de la chercher */
const ShortcutIcon = ({ icon, url }: Props) => {
  if (icon) return <TileIcon sources={[icon]}/>
  return (
    <Suspense fallback={<TileIcon sources={[faviconFor(url)]}/>}>
      <SiteIcon url={url}/>
    </Suspense>
  )
}

export default ShortcutIcon
