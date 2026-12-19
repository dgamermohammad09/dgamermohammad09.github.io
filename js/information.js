import { translate as t } from "./preferences.js";
import { icon } from "./ui.js";

const companyEmail = "apexparts@bussins.com";

export function aboutPage() {
  return `<div class="wrap workspace company-page">
    <section class="company-cover">
      <div class="company-heading">
        <p class="eyebrow">Apex Parts</p>
        <h1>${t("common.aboutUs")}</h1>
        <p>${t("about.introduction")}</p>
        <a class="text-link" href="#contact">${t("about.contactApexParts")} ${icon("arrow")}</a>
      </div>
      <figure class="company-photo">
        <img src="/images/nissan.webp" alt="${t("about.nissan350zShownInTheApexParts")}">
      </figure>
    </section>

    <div class="company-details">
      <section class="company-copy">
        <h2>${t("about.browsingTheCatalog")}</h2>
        <p>${t("about.catalogOverview")}</p>
        <p>${t("about.vehicleOverview")}</p>
        <div class="company-links">
          <a class="text-link" href="/store">${t("common.carParts")} ${icon("arrow")}</a>
          <a class="text-link" href="/cars">${t("common.cars")} ${icon("arrow")}</a>
        </div>
      </section>

      <aside class="company-contact" id="contact">
        <h2>${t("about.contact")}</h2>
        <p>${t("about.contactInstructions")}</p>
        <a class="text-link" href="mailto:${companyEmail}" dir="ltr">${companyEmail}</a>
        <div class="company-author">
          <span>${t("about.websiteBy")}</span>
          <strong>${t("about.mohammadAljafari")}</strong>
        </div>
      </aside>
    </div>
  </div>`;
}
