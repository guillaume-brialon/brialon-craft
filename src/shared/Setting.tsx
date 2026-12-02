import { useId, type ReactNode } from 'react'

interface Props {
  /** Libellé, avec l'unité entre parenthèses : « Puissance (W) » */
  label: string
  /** Identifiant du champ unique que nomme le libellé ; sans lui, le libellé nomme un groupe (choix, curseurs) */
  htmlFor?: string
  /** Valeur affichée à droite du libellé, comme celle de deux curseurs */
  aside?: ReactNode
  children: ReactNode
}

/** Un réglage de la modale des paramètres : son libellé au-dessus du champ */
const Setting = ({ label, htmlFor, aside, children }: Props) => {
  const nameId = useId()
  return (
    <div className="setting" role={htmlFor ? undefined : 'group'} aria-labelledby={htmlFor ? undefined : nameId}>
      <div className="setting-head">
        {htmlFor
          ? <label className="setting-name" htmlFor={htmlFor}>{label}</label>
          : <span className="setting-name" id={nameId}>{label}</span>}
        {aside && <span className="setting-aside">{aside}</span>}
      </div>
      {children}
    </div>
  )
}

export default Setting
