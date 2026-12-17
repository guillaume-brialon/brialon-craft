import { useState } from 'react'

interface Props {
  /** Adresse de l'image, vide s'il n'y en a pas */
  src: string
}

/** Case de l'icône d'un raccourci : l'image, ou un globe si elle manque ou ne charge pas */
const TileIcon = ({ src }: Props) => {
  // Dernière image en échec : une autre adresse est de nouveau essayée
  const [failed, setFailed] = useState<string | null>(null)
  const shown = src && src !== failed

  return (
    <span className="tile-icon" aria-hidden="true">
      {shown ? (
        <img src={src} alt="" width="32" height="32" referrerPolicy="no-referrer" onError={() => setFailed(src)}/>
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
