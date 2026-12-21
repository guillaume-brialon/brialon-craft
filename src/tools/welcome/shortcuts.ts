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

/** Origine d'une adresse web (« https://www.youtube.com »), vide si l'adresse n'est pas celle d'un site */
export const siteOf = (address: string): string => {
  try {
    const url = new URL(withProtocol(address))
    return /^https?:$/.test(url.protocol) && url.hostname.includes('.') ? url.origin : ''
  } catch {
    return ''
  }
}

/** Favicon par défaut d'une adresse web : /favicon.ico à la racine du site, vide si l'adresse n'en a pas */
export const faviconFor = (address: string): string => {
  const site = siteOf(address)
  return site && `${site}/favicon.ico`
}
