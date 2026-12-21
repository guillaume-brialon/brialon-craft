import { use } from 'react'
import { largestIcon } from './icons.ts'
import { faviconFor, pageOf } from './shortcuts.ts'
import TileIcon from './TileIcon.tsx'

interface Props {
  /** Adresse du raccourci */
  url: string
}

/** Icône d'une page : la plus grande que déclare la page ou son site, le /favicon.ico du site si elle manque ou ne charge pas */
const SiteIcon = ({ url }: Props) => {
  const largest = use(largestIcon(pageOf(url)))
  return <TileIcon sources={[largest, faviconFor(url)]}/>
}

export default SiteIcon
