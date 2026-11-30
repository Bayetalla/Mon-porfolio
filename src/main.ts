import "./styles.css";
import { CONFIG } from "./config";

const root = document.documentElement;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function must<T extends Element = HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`Élément introuvable : ${selector}`);
  return el;
}
const all = <T extends Element = HTMLElement>(selector: string, scope: ParentNode = document): T[] => [
  ...scope.querySelectorAll<T>(selector),
];

/* Contenu configurable */
all<HTMLAnchorElement>("[data-cv]").forEach((a) => (a.href = CONFIG.cv));
all("[data-status]").forEach((el) => {
  el.textContent = CONFIG.statuts[el.dataset.status ?? ""] ?? el.textContent;
});
const urls: Record<string, string> = { ...CONFIG.contacts, ...CONFIG.projets };
all("[data-link]").forEach((el) => {
  const key = el.dataset.link ?? "";
  const url = urls[key];
  const a = el instanceof HTMLAnchorElement ? el : el.querySelector("a");
  if (!url || !a) return;
  a.href = key === "mail" ? `mailto:${url}` : url;
  if (key === "mail") must("[data-text=mail]").textContent = url;
  el.hidden = false;
});
must("#yr").textContent = String(new Date().getFullYear());

/* Thème, avec View Transitions lorsque le navigateur le permet */
const toggleTheme = (): void => {
  const light = root.classList.toggle("light");
  try {
    localStorage.setItem("theme", light ? "light" : "dark");
  } catch {
    /* stockage indisponible : le thème reste valable pour la session */
  }
};
must("#th").addEventListener("click", () => {
  if (!reduceMotion && "startViewTransition" in document) document.startViewTransition(toggleTheme);
  else toggleTheme();
});

/* Menu mobile : API Popover (Échap, clic extérieur et focus gérés par le navigateur) */
const menu = must<HTMLElement>("#mn");
const openBtn = must("#bg");
menu.addEventListener("toggle", (e) => {
  const open = (e as ToggleEvent).newState === "open";
  openBtn.setAttribute("aria-expanded", String(open));
  document.body.style.overflow = open ? "hidden" : "";
});
all("a", menu).forEach((a) => a.addEventListener("click", () => menu.hidePopover()));
matchMedia("(min-width: 1024px)").addEventListener("change", (e) => {
  if (e.matches && menu.matches(":popover-open")) menu.hidePopover();
});

/* Apparition au défilement */
const reveal = new IntersectionObserver(
  (entries) =>
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      reveal.unobserve(entry.target);
    }),
  { threshold: 0.12, rootMargin: "0px 0px -5% 0px" },
);
all(".rv").forEach((el) => reveal.observe(el));

/* En-tête, barre de progression (repli JS), CTA mobile, lien actif */
const header = must("#hd");
const progress = must("#prog");
const cta = must("#mc");
const sections = all<HTMLElement>("main section[id]");
const navLinks = all<HTMLAnchorElement>("#lk a");
const nativeProgress = CSS.supports("animation-timeline", "scroll()");
let queued = false;

function update(): void {
  queued = false;
  const y = scrollY;
  header.classList.toggle("sc", y > 20);
  cta.classList.toggle("on", y > innerHeight * 0.6);
  if (!nativeProgress) {
    const max = root.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  }
  const current = sections.filter((s) => s.getBoundingClientRect().top < innerHeight * 0.4).at(-1)?.id ?? "accueil";
  navLinks.forEach((a) => a.setAttribute("aria-current", String(a.hash === `#${current}`)));
}
addEventListener("scroll", () => {
  if (!queued) {
    queued = true;
    requestAnimationFrame(update);
  }
}, { passive: true });
update();

/* Formulaire */
type FieldId = "nm" | "em" | "sj" | "ms";
const rules: Record<FieldId, (v: string) => string> = {
  nm: (v) => (v.trim() ? "" : "Indiquez votre nom."),
  em: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Saisissez une adresse e-mail valide."),
  sj: (v) => (v.trim() ? "" : "Indiquez un sujet."),
  ms: (v) => (v.trim().length >= 10 ? "" : "Votre message doit contenir au moins 10 caractères."),
};
const ids = Object.keys(rules) as FieldId[];
const field = (id: FieldId) => must<HTMLInputElement | HTMLTextAreaElement>(`#${id}`);

function validate(id: FieldId): boolean {
  const el = field(id);
  const message = rules[id](el.value);
  must(`#e-${id}`).textContent = message;
  el.setAttribute("aria-invalid", String(Boolean(message)));
  return !message;
}
ids.forEach((id) => field(id).addEventListener("blur", () => validate(id)));

const form = must<HTMLFormElement>("#fm");
const status = must("#fs");
const setStatus = (text: string, tone: "text-err" | "text-ac"): void => {
  status.className = `min-h-6 text-sm ${tone}`;
  status.textContent = text;
};
form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!ids.map(validate).every(Boolean)) {
    setStatus("Merci de corriger les champs signalés.", "text-err");
    all<HTMLElement>("[aria-invalid=true]", form)[0]?.focus();
    return;
  }
  const mail = CONFIG.contacts.mail;
  if (!mail) {
    setStatus("L’envoi n’est pas encore configuré. Utilisez un autre moyen de contact.", "text-err");
    return;
  }
  const body = `${field("ms").value}\n\n${field("nm").value} (${field("em").value})`;
  location.href = `mailto:${mail}?subject=${encodeURIComponent(field("sj").value)}&body=${encodeURIComponent(body)}`;
  setStatus("Votre messagerie s’ouvre avec le message prérempli. Il vous suffit de l’envoyer.", "text-ac");
  form.reset();
});
