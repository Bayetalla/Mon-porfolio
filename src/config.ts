/** Seul fichier à modifier pour renseigner vos informations réelles. */
export interface SiteConfig {
  /** Chemin du CV, placé dans le dossier public/ */
  cv: string;
  /** Un lien vide reste masqué sur la page. */
  contacts: { mail: string; li: string; gh: string; wa: string };
  /** En développement, Terminé ou Déployé */
  statuts: Record<string, string>;
  projets: Record<string, string>;
}

export const CONFIG: SiteConfig = {
  cv: "/cv-baye-talla-thiam.pdf",
  contacts: { mail: "", li: "", gh: "", wa: "" },
  statuts: { p1: "En développement", p2: "En développement" },
  projets: { "p1-live": "", "p1-git": "", "p2-live": "", "p2-git": "" },
};
