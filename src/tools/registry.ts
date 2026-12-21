import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import type { Category } from '../categories.ts'
// Base commune des outils, importée ici et non par chaque outil : chargée avec la page, elle précède toujours
// la feuille d'un outil, chargée à son ouverture, qui peut ainsi la préciser à spécificité égale
import '../shared/app.css'

/** Propriétés communes à tous les outils */
export interface ToolProps {
  /** Vrai sur la page seule de l'outil, faux dans le cadre de la page Artisanat */
  standalone: boolean
}

export type Orientation = 'portrait' | 'landscape'

export interface Tool {
  /** Dossier dans src/tools/, page seule et ancre dans la page Artisanat */
  id: string
  /** Section de la page Artisanat */
  category: Category
  title: string
  description: string
  /** Portrait 9:16 ou paysage 16:9 dans le cadre */
  orientation: Orientation
  /** Adresse de la page seule, réécrite vers /craft/<id>/ par le serveur (.htaccess du site) */
  path: string
  Component: LazyExoticComponent<ComponentType<ToolProps>>
}

export const REPO_URL = 'https://github.com/guillaume-brialon/brialon-craft'

// Ordre d'affichage dans chaque section de la page Artisanat ; chaque outil n'est chargé qu'à l'ouverture
export const TOOLS: Tool[] = [
  {
    id: 'countdown',
    category: 'time',
    title: 'Décompte perpétuel',
    description: 'Le temps restant jusqu\'au prochain quart d\'heure, demi-heure ou heure pile, pour caler une pause ou une time-box.',
    orientation: 'portrait',
    path: '/to/15',
    Component: lazy(() => import('./countdown/Countdown.tsx')),
  },
  {
    id: 'week',
    category: 'time',
    title: 'Progression de la semaine',
    description: 'La part de la semaine déjà écoulée, en ne comptant que les heures entre le lever et le coucher, sur 7 jours ou du lundi au vendredi.',
    orientation: 'portrait',
    path: '/week',
    Component: lazy(() => import('./week/Week.tsx')),
  },
  {
    id: 'chrono',
    category: 'time',
    title: 'Chronomètre',
    description: 'Comptabilisez le temps passé sur vos tâches : ouvrez un chronomètre par sujet, l\'onglet du navigateur montre s\'il tourne.',
    orientation: 'portrait',
    path: '/chrono',
    Component: lazy(() => import('./chrono/Chrono.tsx')),
  },
  {
    id: 'boil',
    category: 'time',
    title: 'Chronomètre à température',
    description: 'Suivez l\'eau qui chauffe jusqu\'à bouillir, ou jusqu\'à 70, 80 ou 90 °C, selon la puissance de la bouilloire, le volume et l\'eau du robinet, qui suit les saisons et la latitude.',
    orientation: 'portrait',
    path: '/boil',
    Component: lazy(() => import('./boil/Boil.tsx')),
  },
  {
    id: 'declination',
    category: 'time',
    title: 'Déclinaison solaire',
    description: 'La course du soleil entre les tropiques sur un an : situez le jour entre solstices et équinoxes, voyez le prochain et faites défiler l\'année.',
    orientation: 'portrait',
    path: '/declination',
    Component: lazy(() => import('./declination/Declination.tsx')),
  },
  {
    id: 'detector',
    category: 'time',
    title: 'Détecteur d\'arrière-plan',
    description: 'Détecte quand le navigateur met la page en veille, en mesurant le retard pris par ses minuteries.',
    orientation: 'portrait',
    path: '/detector',
    Component: lazy(() => import('./detector/Detector.tsx')),
  },
  {
    id: 'quordle',
    category: 'words',
    title: 'Aide au Quordle',
    description: 'Retrouvez les mots de cinq lettres possibles d\'après les lettres déjà placées, celles à garder et celles à écarter.',
    orientation: 'portrait',
    path: '/quordle',
    Component: lazy(() => import('./quordle/Quordle.tsx')),
  },
  {
    id: 'scrambler',
    category: 'words',
    title: 'Lecture cryptée',
    description: 'Vérifiez les capacités cognitives de votre cerveau sur un texte aux lettres mélangées.',
    orientation: 'portrait',
    path: '/scrambler',
    Component: lazy(() => import('./scrambler/Scrambler.tsx')),
  },
  {
    id: 'facts',
    category: 'words',
    title: 'Anecdotes xkcd',
    description: 'Générez un fait aléatoire (en anglais) d\'après un diagramme de xkcd.',
    orientation: 'portrait',
    path: '/facts',
    Component: lazy(() => import('./facts/Facts.tsx')),
  },
  {
    id: 'coffee',
    category: 'practical',
    title: 'Commande de cafés',
    description: 'Notez la commande de toute la tablée, boisson par boisson, puis remettez à zéro.',
    orientation: 'portrait',
    path: '/coffee',
    Component: lazy(() => import('./coffee/Coffee.tsx')),
  },
  {
    id: 'footprint',
    category: 'practical',
    title: 'Revenu éco-compatible',
    description: 'Combien de planètes votre revenu vous permet-il de consommer ?',
    orientation: 'portrait',
    path: '/footprint',
    Component: lazy(() => import('./footprint/Footprint.tsx')),
  },
  {
    id: 'welcome',
    category: 'practical',
    title: 'Nouvel onglet',
    description: 'Une page de nouvel onglet pour Firefox, en thème sombre : raccourcis à vos sites gardés dans le navigateur, progression de la semaine, déclinaison solaire et décompte jusqu\'au prochain quart d\'heure.',
    orientation: 'landscape',
    path: '/welcome',
    Component: lazy(() => import('./welcome/Welcome.tsx')),
  },
  {
    id: 'festival',
    category: 'figures',
    title: 'Festival du film court',
    description: 'Les films en compétition au Festival du film court en plein air de Grenoble depuis 2000 : nombre, durée, pays et réalisateurs les plus sélectionnés.',
    orientation: 'portrait',
    path: '/festival',
    Component: lazy(() => import('./festival/Festival.tsx')),
  },
  {
    id: 'diskr',
    category: 'art',
    title: 'Diskr',
    description: 'Des disques bleus remplissent l\'écran sans se chevaucher, puis dérivent et rebondissent les uns sur les autres. Réglez leur taille et leur vitesse.',
    orientation: 'portrait',
    path: '/diskr',
    Component: lazy(() => import('./diskr/Diskr.tsx')),
  },
  {
    id: 'piet',
    category: 'art',
    title: 'Mondrian infini',
    description: 'Un zoom sans fin vers le centre d\'un tableau à la Mondrian, où se trace chaque fois une nouvelle composition tirée au hasard. Aux bleus du site ou aux couleurs vives du peintre.',
    orientation: 'portrait',
    path: '/piet',
    Component: lazy(() => import('./piet/Piet.tsx')),
  },
]

export const toolById = (id: string | undefined): Tool | undefined => {
  return TOOLS.find(tool => tool.id === id)
}

export const sourceHref = (tool: Tool): string => {
  return `${REPO_URL}/tree/main/src/tools/${tool.id}`
}
