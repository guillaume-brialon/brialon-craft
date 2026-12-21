import { readStored, writeStored } from '../../shared/storage.ts'

// Script du serveur qui lit une page, puis l'accueil de son site, et renvoie la plus grande icône (public/welcome/icon.php)
const ENDPOINT = '/craft/welcome/icon.php'
const KEY = 'welcome.icons'
// Durée pendant laquelle une icône trouvée est reprise sans nouvelle recherche
const MAX_AGE = 30 * 24 * 3600 * 1000

/** Icône trouvée pour une page, vide si ni elle ni son site n'en déclarent, et date de la recherche */
interface Found {
  icon: string
  date: number
}

// Recherches lancées depuis le chargement, une par page
const requests = new Map<string, Promise<string>>()

/** Icônes gardées dans le localStorage, par page : les entrées mal formées sont écartées */
const parseFound = (value: unknown): Record<string, Found> => {
  if (typeof value !== 'object' || value === null) return {}
  const entries = Object.entries(value as Record<string, Partial<Found> | null>)
  return Object.fromEntries(entries.filter((entry): entry is [string, Found] => (
    typeof entry[1]?.icon === 'string' && typeof entry[1].date === 'number'
  )))
}

/** Garde l'icône trouvée pour une page, et retire celles dont la recherche est trop ancienne */
const remember = (page: string, icon: string) => {
  const now = Date.now()
  const kept = Object.entries(readStored(KEY, parseFound)).filter(([, found]) => now - found.date < MAX_AGE)
  writeStored(KEY, { ...Object.fromEntries(kept), [page]: { icon, date: now } })
}

/** Promesse déjà tenue, marquée comme telle pour que use() rende sa valeur sans suspendre le rendu */
const settled = <T>(value: T): Promise<T> => Object.assign(Promise.resolve(value), { status: 'fulfilled', value })

/** Réponse du script : l'adresse de l'icône, vide si ni la page ni son site n'en déclarent */
const searchIcon = async (page: string): Promise<string> => {
  const response = await fetch(`${ENDPOINT}?url=${encodeURIComponent(page)}`)
  if (!response.ok) throw new Error(`Recherche d'icône : ${response.status}`)
  const { icon } = await response.json()
  return typeof icon === 'string' ? icon : ''
}

/**
 * Plus grande icône déclarée par une page (Google Maps), sinon par l'accueil de son site (Google), en-tête et manifeste
 * compris : cherchée par le serveur puis gardée 30 jours. Vide si aucune n'est déclarée, ou si la recherche échoue,
 * qui sera alors refaite au prochain chargement
 */
export const largestIcon = (page: string): Promise<string> => {
  const pending = requests.get(page)
  if (pending) return pending
  const found = page ? readStored(KEY, parseFound)[page] : { icon: '', date: Date.now() }
  const request = found && Date.now() - found.date < MAX_AGE
    ? settled(found.icon)
    : searchIcon(page).then(icon => {
      remember(page, icon)
      return icon
    }, () => '')
  requests.set(page, request)
  return request
}
