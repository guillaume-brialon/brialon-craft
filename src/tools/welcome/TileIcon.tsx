import { useState } from 'react'

interface Props {
  /** Adresses d'image par ordre de préférence, vides ignorées : la suivante est essayée si une image ne charge pas */
  sources: string[]
}

/** Case de l'icône d'un raccourci : la première image qui charge, ou un globe si aucune ne charge */
const TileIcon = ({ sources }: Props) => {
  // Images en échec : une autre adresse est de nouveau essayée
  const [failed, setFailed] = useState<string[]>([])
  const src = sources.find(source => source && !failed.includes(source))

  return (
    <span className="tile-icon" aria-hidden="true">
      {src ? (
        <img key={src} src={src} alt="" width="32" height="32" referrerPolicy="no-referrer"
             onError={() => setFailed(list => [...list, src])}/>
      ) : (
        <svg className="globe" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="9"/>
          <path d="M3 12h18"/>
          <path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18"/>
        </svg>
      )}
    </span>
  )
}

export default TileIcon
