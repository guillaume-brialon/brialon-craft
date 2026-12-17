/** Raccourci de la grille */
export interface Shortcut {
  /** Titre affiché sous l'icône */
  name: string
  /** Adresse complète, avec son protocole */
  url: string
  /** Adresse d'une image choisie, vide pour reprendre le favicon du site */
  icon: string
}

/** Raccourcis lus dans le localStorage : tout ce qui n'a pas la forme attendue est écarté, la liste vide par défaut */
export const parseShortcuts = (value: unknown): Shortcut[] => {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is Shortcut => (
    typeof item?.name === 'string' && typeof item.url === 'string' && typeof item.icon === 'string'
  ))
}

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

/** Favicon par défaut d'une adresse web : /favicon.ico à la racine du site, vide si l'adresse n'en a pas */
export const faviconFor = (address: string): string => {
  try {
    const url = new URL(withProtocol(address))
    return /^https?:$/.test(url.protocol) && url.hostname.includes('.') ? `${url.origin}/favicon.ico` : ''
  } catch {
    return ''
  }
}

/** Image d'un raccourci : celle choisie, le favicon de son site sinon */
export const iconFor = (shortcut: Shortcut): string => {
  return shortcut.icon || faviconFor(shortcut.url)
}

/**
 * Destination d'une saisie dans le champ de recherche : l'adresse elle-même si elle en a l'air (sans espace, avec un
 * protocole ou un nom de domaine), une recherche Google sinon
 */
export const searchTarget = (query: string): string => {
  const isAddress = !/\s/.test(query) && /^([a-z][a-z0-9+.-]*:\/\/|[^/]+\.[a-z]{2,}(\/|$))/i.test(query)
  return isAddress ? withProtocol(query) : `https://www.google.com/search?q=${encodeURIComponent(query)}`
}
