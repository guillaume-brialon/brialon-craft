import { use } from 'react'
import { largestIcon } from './icons.ts'
import { faviconFor, siteOf } from './shortcuts.ts'
import TileIcon from './TileIcon.tsx'

interface Props {
  /** Adresse du raccourci */
  url: string
}

/** Icône d'un site : la plus grande qu'il déclare, son /favicon.ico si elle manque ou ne charge pas */
const SiteIcon = ({ url }: Props) => {
  const largest = use(largestIcon(siteOf(url)))
  return <TileIcon sources={[largest, faviconFor(url)]}/>
}

export default SiteIcon
