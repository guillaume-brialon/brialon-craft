/** Raccourci de la grille */
export interface Shortcut {
  /** Titre affiché sous l'icône */
  name: string
  /** Adresse complète, avec son protocole */
  url: string
  /** Adresse d'une image choisie, vide pour reprendre l'icône du site */
  icon: string
}

/** Raccourcis lus dans le localStorage : tout ce qui n'a pas la forme attendue est écarté, la liste vide par défaut */
export const parseShortcuts = (value: unknown): Shortcut[] => {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is Shortcut => (
    typeof item?.name === 'string' && typeof item.url === 'string' && typeof item.icon === 'string'
  ))
}

/** Copie de la liste où l'élément de rang `from` est déplacé au rang `to` */
export const moved = <T>(list: T[], from: number, to: number): T[] => (
  list.toSpliced(from, 1).toSpliced(to, 0, list[from])
)

/** Adresse complétée par https:// si elle n'a pas de protocole : « example.com » devient « https://example.com » */
export const withProtocol = (address: string): string => {
  if (!address) return ''
  return /^[a-z][a-z0-9+.-]*:/i.test(address) ? address : `https://${address}`
}

/** Nom d'hôte sans « www. », qui remplace un titre laissé vide */
export const hostName = (url: string): string => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

/** Adresse web lue, null si ce n'est pas celle d'un site (protocole http ou https, nom de domaine) */
const webUrl = (address: string): URL | null => {
  try {
    const url = new URL(withProtocol(address))
    return /^https?:$/.test(url.protocol) && url.hostname.includes('.') ? url : null
  } catch {
    return null
  }
}

/** Page d'une adresse web, sans paramètres ni ancre (« https://www.google.fr/maps »), vide si ce n'est pas un site */
export const pageOf = (address: string): string => {
  const url = webUrl(address)
  return url ? url.origin + url.pathname : ''
}

/** Favicon par défaut d'une adresse web : /favicon.ico à la racine du site, vide si l'adresse n'en a pas */
export const faviconFor = (address: string): string => {
  const url = webUrl(address)
  return url ? `${url.origin}/favicon.ico` : ''
}
