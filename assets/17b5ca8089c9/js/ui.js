import { cartCount } from "./cart.js";
import {
  alternateLanguage,
  localized,
  preferences,
  setTheme,
  translate as t,
} from "./preferences.js";

const entities = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
export const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (character) => entities[character]);
export const money = (cents) =>
  new Intl.NumberFormat(t("common.currencyLocale"), {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
export const nameOf = (product) => localized(product.name, product.name_ar);
export const descriptionOf = (product) =>
  localized(product.description, product.description_ar);

export const categories = [
  "Brakes",
  "Engine",
  "Suspension",
  "Electrical",
  "Drivetrain",
  "Lighting",
  "Cars",
];
export const conditions = ["new", "used", "refurbished", "unverified"];
export const categoryLabel = (category) =>
  ({
    Brakes: t("navigation.brakes"),
    Engine: t("navigation.engine"),
    Suspension: t("navigation.suspension"),
    Electrical: t("navigation.electrical"),
    Drivetrain: t("navigation.drivetrain"),
    Lighting: t("navigation.lighting"),
    Cars: t("common.cars"),
  })[category];

export const conditionLabel = (condition) =>
  ({
    new: t("navigation.new"),
    used: t("navigation.used"),
    refurbished: t("navigation.refurbished"),
    unverified: t("navigation.conditionUnverified"),
  })[condition];

export const paymentLabel = (method) =>
  method === "cash" ? t("navigation.cashOnDelivery") : t("navigation.demoVisa");

export const options = (values, label, selected = "") =>
  values
    .map(
      (value) =>
        `<option value="${escapeHtml(value)}" ${value === selected ? "selected" : ""}>${escapeHtml(label(value))}</option>`,
    )
    .join("");

export const field = (label, control, className = "") =>
  `<label class="${className}">${escapeHtml(label)}${control}</label>`;

export const buttonLink = (url, label, style = "") =>
  `<a href="${url}" class="button ${style}">${label}</a>`;
export const empty = (message) =>
  `<div class="empty">${escapeHtml(message)}</div>`;
export const pageHeading = (title, description = "", section = "") => `
  <div class="pagehead">
    ${section ? `<p class="eyebrow">${escapeHtml(section)}</p>` : ""}
    <h1>${escapeHtml(title)}</h1>
    ${description ? `<p>${escapeHtml(description)}</p>` : ""}
  </div>`;

const icons = {
  heart:
    '<path d="M20.8 5.7a5.1 5.1 0 0 0-7.2 0L12 7.3l-1.6-1.6a5.1 5.1 0 1 0-7.2 7.2l1.6 1.6L12 21l7.2-6.5 1.6-1.6a5.1 5.1 0 0 0 0-7.2Z"/>',
  moon: '<path d="M20.8 14.2A9 9 0 0 1 9.8 3.2 9 9 0 1 0 20.8 14.2Z"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  user: '<circle cx="12" cy="8" r="3.3"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',
  bag: '<path d="M4 8h16l1 13H3L4 8Zm4 2V6a4 4 0 0 1 8 0v4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  wrench:
    '<path d="M14 6a5 5 0 0 0-6 6L3 17a2.8 2.8 0 0 0 4 4l5-5a5 5 0 0 0 6-6l-3 3-3-3 2-4Z"/>',
  car: '<path d="M3 14v5m18-5v5M3 15h18v-4l-3-6H6l-3 6v4Zm0-4h18M6 14h2m8 0h2"/>',
  check:
    '<path d="m12 2 8 4v6c0 4-4 8-8 10-4-2-8-6-8-10V6l8-4Zm-4 10 3 3 5-6"/>',
  photo:
    '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1"/><path d="m4 18 6-5 3 2 3-4 4 5"/>',
};

export const icon = (
  name,
) => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none"
  stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;

const brand = `<a class="brand" href="/" aria-label="Apex Parts">
  <svg aria-hidden="true" viewBox="0 0 40 31" fill="currentColor">
    <path d="M0 29 19 2h8L8 29Zm13 0L31 2h5l4 27h-8l-1-10-7 10Z"/>
  </svg><span>APEX <em>PARTS</em></span>
</a>`;

const themeModes = ["system", "light", "dark"];
const themeLabel = (mode) => t(`navigation.${mode}`);

function themeMenu() {
  return `<details class="appearance-control" data-appearance>
    <summary>
      ${icon("moon")} <span>${t("navigation.theme")}</span>
      <span class="theme-current" data-current-theme>${themeLabel(preferences.theme)}</span>
    </summary>
    <div class="theme-options" aria-label="${t("navigation.theme")}" role="group">
      ${themeModes
        .map(
          (mode) => `<button type="button" data-theme-choice="${mode}"
        aria-pressed="${preferences.theme === mode}">${themeLabel(mode)}</button>`,
        )
        .join("")}
    </div>
  </details>`;
}

export function bindAppearance(root) {
  root.addEventListener("click", (event) => {
    const choice = event.target.closest("[data-theme-choice]");
    if (!choice) return;
    const control = choice.closest("[data-appearance]");
    const mode = choice.dataset.themeChoice;
    setTheme(mode);
    control.querySelector("[data-current-theme]").textContent =
      themeLabel(mode);
    for (const button of control.querySelectorAll("[data-theme-choice]")) {
      button.setAttribute("aria-pressed", String(button === choice));
    }
    control.open = false;
    control.querySelector("summary").focus({ preventScroll: true });
  });

  document.addEventListener("pointerdown", (event) => {
    const control = root.querySelector("[data-appearance][open]");
    if (control && !control.contains(event.target)) control.open = false;
  });

  root.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const control = root.querySelector("[data-appearance][open]");
    if (!control || !control.contains(event.target)) return;
    control.open = false;
    control.querySelector("summary").focus({ preventScroll: true });
  });
}

export function layout({ path, user, content, preview = false }) {
  const language = alternateLanguage();
  const menu = [
    ["/", t("navigation.home")],
    ["/store", t("navigation.carParts")],
    ["/cars", t("common.cars")],
    ["/about", t("common.aboutUs")],
  ];
  if (!preview && (!user || user.role === "admin"))
    menu.push(["/admin", t("navigation.admin")]);
  const account =
    preview || user ? t("navigation.account") : t("common.signIn");
  const accountUrl = preview ? "/account/" : "/account";
  const basketUrl = preview ? "/cart/" : "/cart";

  return `
    <div class="top"><div class="wrap">
      <span><b>///</b>${t(preview ? "pages.assignmentPreview" : "navigation.partsVehicles")}</span>
      <div class="utility-controls">
        ${themeMenu()}
        <button type="button" class="language" data-action="language" lang="${language.code}">${language.name}</button>
      </div>
    </div></div>
    <header><div class="wrap nav">
      ${brand}
      <nav aria-label="${t("navigation.mainNavigation")}">
        ${menu.map(([url, label]) => `<a href="${url}" ${path === url ? 'aria-current="page"' : ""}>${label}</a>`).join("")}
      </nav>
      <div class="tools">
        <a href="${accountUrl}" aria-label="${account}" ${path === "/account" ? 'aria-current="page"' : ""}>
          ${icon("user")}<span>${account}</span>
        </a>
        <a href="${basketUrl}" ${path === "/cart" ? 'aria-current="page"' : ""}>
          ${icon("bag")}<span>${t("navigation.cart")}</span>
          <b class="cart-count" aria-live="polite">${cartCount()}</b>
        </a>
      </div>
    </div></header>
    <main id="main">${content}</main>
    <footer><div class="wrap">
      ${brand}
      <small>${t("navigation.websiteByMohammadAljafari")}</small>
      <div class="footer-links">
        <a class="text-link" href="/about">${t("common.aboutUs")}</a>
      </div>
    </div></footer>`;
}
