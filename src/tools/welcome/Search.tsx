import type { FormEvent } from 'react'
import { searchTarget } from './shortcuts.ts'

interface Props {
  /** En page seule, la destination s'ouvre dans l'onglet et le champ prend le focus à l'arrivée */
  standalone: boolean
}

/** Champ de recherche : Entrée ouvre l'adresse saisie ou lance une recherche Google */
const Search = ({ standalone }: Props) => {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const query = String(new FormData(event.currentTarget).get('q') ?? '').trim()
    if (!query) return
    const target = searchTarget(query)
    if (standalone) location.assign(target)
    else window.open(target, '_blank', 'noopener')
  }

  return (
    <form className="search" role="search" onSubmit={submit}>
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <circle cx="11" cy="11" r="7"/>
        <path d="m20 20-3.5-3.5"/>
      </svg>
      {/* La barre d'adresse du navigateur garde le focus d'un nouvel onglet : ce champ ne le prend qu'à défaut */}
      <input type="search" name="q" aria-label="Rechercher ou saisir une adresse"
             placeholder="Rechercher ou saisir une adresse" autoComplete="off" spellCheck={false}
             autoFocus={standalone}/>
    </form>
  )
}

export default Search
