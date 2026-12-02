interface Props<T> {
  values: T[]
  value: T
  /** Texte d'un choix, la valeur elle-même par défaut */
  format?: (value: T) => string
  /** Donne le focus au choix en cours, à l'ouverture de la modale */
  autoFocus?: boolean
  onChange: (value: T) => void
}

/** Choix exclusif en boutons de même largeur */
const Choices = <T extends string | number>({ values, value, format = String, autoFocus, onChange }: Props<T>) => (
  <div className="segmented">
    {values.map(choice => (
      <button key={choice} type="button" aria-pressed={choice === value} autoFocus={autoFocus && choice === value}
              onClick={() => onChange(choice)}>
        {format(choice)}
      </button>
    ))}
  </div>
)

export default Choices
