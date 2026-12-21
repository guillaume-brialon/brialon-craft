import { readStored, writeStored } from '../../shared/storage.ts'

// Script du serveur qui lit la page d'un site et renvoie sa plus grande icône (public/welcome/icon.php)
const ENDPOINT = '/craft/welcome/icon.php'
const KEY = 'welcome.icons'
// Durée pendant laquelle une icône trouvée est reprise sans nouvelle recherche
const MAX_AGE = 30 * 24 * 3600 * 1000

/** Icône trouvée pour un site, vide s'il n'en déclare pas, et date de la recherche */
interface Found {
  icon: string
  date: number
}

// Recherches de cette page, une par site
const requests = new Map<string, Promise<string>>()

/** Icônes gardées dans le localStorage, par origine : les entrées mal formées sont écartées */
const parseFound = (value: unknown): Record<string, Found> => {
  if (typeof value !== 'object' || value === null) return {}
  const entries = Object.entries(value as Record<string, Partial<Found> | null>)
  return Object.fromEntries(entries.filter((entry): entry is [string, Found] => (
    typeof entry[1]?.icon === 'string' && typeof entry[1].date === 'number'
  )))
}

/** Garde l'icône trouvée pour un site, et retire celles dont la recherche est trop ancienne */
const remember = (site: string, icon: string) => {
  const now = Date.now()
  const kept = Object.entries(readStored(KEY, parseFound)).filter(([, found]) => now - found.date < MAX_AGE)
  writeStored(KEY, { ...Object.fromEntries(kept), [site]: { icon, date: now } })
}

/** Promesse déjà tenue, marquée comme telle pour que use() rende sa valeur sans suspendre le rendu */
const settled = <T>(value: T): Promise<T> => Object.assign(Promise.resolve(value), { status: 'fulfilled', value })

/** Réponse du script : l'adresse de l'icône, vide si le site n'en déclare pas */
const searchIcon = async (site: string): Promise<string> => {
  const response = await fetch(`${ENDPOINT}?site=${encodeURIComponent(site)}`)
  if (!response.ok) throw new Error(`Recherche d'icône : ${response.status}`)
  const { icon } = await response.json()
  return typeof icon === 'string' ? icon : ''
}

/**
 * Plus grande icône déclarée par un site (page d'accueil et manifeste), cherchée par le serveur puis gardée 30 jours ;
 * vide si le site n'en déclare pas, ou si la recherche échoue, qui sera alors refaite au prochain chargement
 */
export const largestIcon = (site: string): Promise<string> => {
  const pending = requests.get(site)
  if (pending) return pending
  const found = site ? readStored(KEY, parseFound)[site] : { icon: '', date: Date.now() }
  const request = found && Date.now() - found.date < MAX_AGE
    ? settled(found.icon)
    : searchIcon(site).then(icon => {
      remember(site, icon)
      return icon
    }, () => '')
  requests.set(site, request)
  return request
}
