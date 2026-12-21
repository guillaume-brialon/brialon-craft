import { useMemo, useSyncExternalStore } from 'react'

// Clés de l'artisanat dans le localStorage du site, partagé avec les autres pages de brialon.com
const PREFIX = 'craft:'

// Composants abonnés dans cet onglet : l'événement storage ne prévient que les autres onglets
const listeners = new Set<() => void>()

/** Valeur brute d'une clé, null si elle est absente ou si le navigateur refuse le stockage */
const readRaw = (key: string): string | null => {
  try {
    return localStorage.getItem(PREFIX + key)
  } catch {
    return null
  }
}

/** Chaîne brute décodée puis lue par `parse`, qui reçoit undefined si elle est absente ou n'est pas du JSON */
const parseRaw = <T>(raw: string | null, parse: (value: unknown) => T): T => {
  if (raw === null) return parse(undefined)
  try {
    return parse(JSON.parse(raw))
  } catch {
    return parse(undefined)
  }
}

/** Valeur d'une clé lue hors d'un composant, par `parse` comme pour useStored */
export const readStored = <T>(key: string, parse: (value: unknown) => T): T => parseRaw(readRaw(key), parse)

/** Enregistre une valeur en JSON ; sans stockage possible (navigation privée stricte), elle n'est pas gardée */
export const writeStored = (key: string, value: unknown) => {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // Rien à faire : la page continue avec la valeur en mémoire jusqu'au rechargement
  }
  listeners.forEach(notify => notify())
}

const subscribe = (notify: () => void) => {
  listeners.add(notify)
  // Une modification faite dans un autre onglet du site (un autre nouvel onglet ouvert) s'applique ici aussi
  window.addEventListener('storage', notify)
  return () => {
    listeners.delete(notify)
    window.removeEventListener('storage', notify)
  }
}

/**
 * Valeur gardée dans le localStorage sous `key`, lue par `parse` qui reçoit le JSON décodé (undefined si la clé est
 * absente ou illisible) et rend une valeur valable, celle par défaut au besoin
 */
export const useStored = <T>(key: string, parse: (value: unknown) => T): [T, (value: T) => void] => {
  // La chaîne brute sert d'instantané : stable tant qu'elle ne change pas, sans cache à tenir
  const raw = useSyncExternalStore(subscribe, () => readRaw(key))
  const value = useMemo(() => parseRaw(raw, parse), [raw, parse])
  return [value, (next: T) => writeStored(key, next)]
}
