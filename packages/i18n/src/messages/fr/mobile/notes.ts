import type { PartialTranslation } from "../../../message";
import type { messages as source } from "../../en/mobile/notes";

export const messages = {
  "mobile.notes.title": "Notes",
  "mobile.notes.search": "Rechercher des notes",
  "mobile.notes.empty.title": "Aucune note pour l'instant",
  "mobile.notes.empty.text":
    "Les agents écrivent ici ce qu'ils apprennent et le relient avec [[nom de la note]]. Tous les agents de ce serveur peuvent lire et modifier ces notes.",
  "mobile.notes.noMatch": "Aucune note ne correspond à la recherche.",
  "mobile.notes.backlinks": "Liée depuis",
  "mobile.notes.truncated": "Seules les notes les plus récentes s'affichent ici.",
  "mobile.notes.cut": "Cette note est trop longue pour être affichée en entier.",
  "mobile.notes.error.list": "Impossible de charger les notes.",
  "mobile.notes.error.read": "Impossible d'ouvrir la note.",
  "mobile.notes.new": "Nouvelle note",
  "mobile.notes.name": "Nom de la note",
  "mobile.notes.body": "Texte de la note",
  "mobile.notes.linkHint": "Liez une autre note avec [[nom de la note]].",
  "mobile.notes.graph": "Graphe",
  "mobile.notes.graphLabel": "Graphe des notes liées",
  "mobile.notes.fit": "Afficher toutes les notes",
  "mobile.notes.error.save": "Impossible d'enregistrer la note.",
  "mobile.notes.offline": "Connectez-vous à ce serveur pour voir ses notes.",
  "mobile.notes.links": "Liens vers",
} as const satisfies PartialTranslation<typeof source>;
