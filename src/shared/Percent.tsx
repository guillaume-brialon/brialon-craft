import './percent.css'

interface Props {
  /** Nombre déjà mis en forme, sans son signe : « 20,7 », « +24 », « −24 » */
  value: string
}

/**
 * Pourcentage dans une fonte à chasse fixe : la virgule et l'espace y prendraient la largeur d'un chiffre, si bien que
 * la virgule est resserrée et qu'une marge fine remplace l'espace avant le signe. La taille et la fonte des chiffres
 * viennent de l'élément parent.
 */
const Percent = ({ value }: Props) => {
  const [integer, decimal] = value.split(',')
  return (
    <span className="percent">
      {integer}
      {decimal !== undefined && <><span className="comma">,</span>{decimal}</>}
      <span className="unit">%</span>
    </span>
  )
}

export default Percent
