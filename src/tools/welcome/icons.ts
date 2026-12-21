import { readStored, writeStored } from '../../shared/storage.ts'

// Script du serveur qui lit une page, puis l'accueil de son site, et renvoie la plus grande icône (public/welcome/icon.php)
const ENDPOINT = '/craft/welcome/icon.php'
const KEY = 'welcome.icons'
const DAY = 24 * 3600 * 1000
// Une réponse du site est gardée 30 jours ; un site qui refuse le script (protection anti-robots) n'est
// redemandé que le lendemain, plutôt qu'à chaque ouverture d'un nouvel onglet
const FOUND_FOR = 30 * DAY
const UNREACHABLE_FOR = DAY

/** Icône trouvée pour une page, vide si ni elle ni son site n'en déclarent ou s'ils sont injoignables */
interface Found {
  icon: string
  /** Date à laquelle chercher de nouveau, en millisecondes */
  until: number
}

// Recherches lancées depuis le chargement, une par page
const requests = new Map<string, Promise<string>>()

/** Icônes gardées dans le localStorage, par page : les entrées mal formées sont écartées */
const parseFound = (value: unknown): Record<string, Found> => {
  if (typeof value !== 'object' || value === null) return {}
  const entries = Object.entries(value as Record<string, Partial<Found> | null>)
  return Object.fromEntries(entries.filter((entry): entry is [string, Found] => (
    typeof entry[1]?.icon === 'string' && typeof entry[1].until === 'number'
  )))
}

/** Garde l'icône trouvée pour une page jusqu'à `until`, et retire celles qui ont expiré */
const remember = (page: string, found: Found) => {
  const now = Date.now()
  const kept = Object.entries(readStored(KEY, parseFound)).filter(([, entry]) => entry.until > now)
  writeStored(KEY, { ...Object.fromEntries(kept), [page]: found })
}

/** Promesse déjà tenue, marquée comme telle pour que use() rende sa valeur sans suspendre le rendu */
const settled = <T>(value: T): Promise<T> => Object.assign(Promise.resolve(value), { status: 'fulfilled', value })

/**
 * Réponse du script, avec sa durée de validité : l'adresse de l'icône, vide si ni la page ni son site n'en déclarent
 * ou s'ils sont injoignables (502) ; toute autre erreur est rejetée, pour chercher de nouveau au prochain chargement
 */
const searchIcon = async (page: string): Promise<Found> => {
  const response = await fetch(`${ENDPOINT}?url=${encodeURIComponent(page)}`)
  if (response.status === 502) return { icon: '', until: Date.now() + UNREACHABLE_FOR }
  if (!response.ok) throw new Error(`Recherche d'icône : ${response.status}`)
  const { icon } = await response.json()
  return { icon: typeof icon === 'string' ? icon : '', until: Date.now() + FOUND_FOR }
}

/**
 * Plus grande icône déclarée par une page (Google Maps), sinon par l'accueil de son site (Google), en-tête et manifeste
 * compris : cherchée par le serveur puis gardée dans le navigateur. Vide si aucune n'est déclarée ou si la recherche
 * échoue
 */
export const largestIcon = (page: string): Promise<string> => {
  const pending = requests.get(page)
  if (pending) return pending
  const found = page ? readStored(KEY, parseFound)[page] : { icon: '', until: Infinity }
  const request = found && found.until > Date.now()
    ? settled(found.icon)
    : searchIcon(page).then(result => {
      remember(page, result)
      return result.icon
    }, () => '')
  requests.set(page, request)
  return request
}
