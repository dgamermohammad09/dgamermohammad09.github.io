import { translate as t } from "./preferences.js";
import {
  buttonLink,
  categories,
  categoryLabel,
  conditionLabel,
  conditions,
  descriptionOf,
  empty,
  escapeHtml as escape,
  icon,
  money,
  nameOf,
  options,
  pageHeading,
} from "./ui.js";

function photo(product, url = "") {
  const crop =
    /\/(plugs|turbo|piston|headlight)\.webp$/.exec(product.image)?.[1] ?? "";
  const content = `${icon("photo")}
    ${product.image ? `<img src="${escape(product.image)}" alt="${escape(nameOf(product))}" loading="lazy">` : ""}
    <span class="condition">${conditionLabel(product.condition)}</span>`;
  return url
    ? `<a href="${url}" class="photo ${crop}">${content}</a>`
    : `<div class="photo ${crop}">${content}</div>`;
}

function favoriteButton(product, favorites) {
  if (!favorites) return "";
  const saved = favorites.has(product.id);
  const label = t("catalog.favorite");
  const title = saved
    ? t("catalog.removeFromFavorites")
    : t("catalog.saveToFavorites");
  return `<button class="favorite-button" type="button" data-action="favorite" data-id="${product.id}"
    aria-pressed="${saved}" aria-label="${escape(`${label}: ${nameOf(product)}`)}"
    title="${title}">${icon("heart")}</button>`;
}

function listingCard(product, favorites) {
  const url = `/part/${product.id}`;
  const label = escape(`${t("catalog.addToCart")}: ${nameOf(product)}`);
  return `<article class="card">
    ${photo(product, url)}
    <div class="cardbody">
      <span class="meta">${categoryLabel(product.category)} / ${escape(product.sku)}</span>
      <h3><a href="${url}">${escape(nameOf(product))}</a></h3>
      <p>${escape(descriptionOf(product))}</p>
      <div class="cardfoot">
        <b>${money(product.price)}</b>
        <div class="card-actions">
          ${favoriteButton(product, favorites)}
          <button class="add" type="button" data-action="add" data-id="${product.id}"
            aria-label="${label}" ${product.stock ? "" : "disabled"}>${icon("plus")}</button>
        </div>
      </div>
    </div>
  </article>`;
}

function homeSection({
  title,
  eyebrow = "",
  products,
  url,
  linkLabel,
  vehicles = false,
  favorites,
}) {
  if (!products.length) return "";
  return `<section class="wrap section ${vehicles ? "home-vehicles" : ""}">
    <div class="section-head">
      <div>${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ""}<h2>${title}</h2></div>
      <a class="text-link" href="${url}">${linkLabel} ${icon("arrow")}</a>
    </div>
    <div class="grid ${vehicles ? "vehicle-grid" : ""}">${products.map((product) => listingCard(product, favorites)).join("")}</div>
  </section>`;
}

export function homePage(products, favorites) {
  const parts = products
    .filter((item) => item.category !== "Cars" && item.featured)
    .slice(0, 8);
  const cars = products.filter((item) => item.category === "Cars").slice(0, 3);
  return `<section class="hero">
    <img class="hero-image" src="/images/porsche.webp" alt="">
    <div class="wrap">
      <div class="hero-content">
        <p class="eyebrow">${t("catalog.theAutomotivePartsStore")}</p>
        <h1>${t("catalog.heroTitle")}<span>${t("catalog.heroTitleEnd")}</span></h1>
        <p>${t("catalog.heroDescription")}</p>
        <div class="actions">
          ${buttonLink("/store", t("catalog.shopCarParts") + icon("arrow"))}
          ${buttonLink("/cars", t("catalog.browseCars"), "outline")}
        </div>
      </div>
      <a class="hero-caption" href="/cars">Porsche 911 Carrera / 964</a>
    </div>
  </section>
  <div class="strip"><div class="wrap">
    <a href="/store">${icon("wrench")}${t("catalog.shopBySystem")}</a>
    <a href="/cars">${icon("car")}${t("catalog.browseVehicleListings")}</a>
    <a href="/store">${icon("check")}${t("catalog.conditionOnEveryListing")}</a>
  </div></div>
  ${homeSection({
    title: t("catalog.featuredParts"),
    eyebrow: t("catalog.fromTheCatalog"),
    products: parts,
    favorites,
    url: "/store",
    linkLabel: t("catalog.viewAllParts"),
  })}
  ${homeSection({
    title: t("catalog.carsForSale"),
    products: cars,
    favorites,
    url: "/cars",
    linkLabel: t("catalog.viewAllCars"),
    vehicles: true,
  })}`;
}

export function catalogPage(cars, filters) {
  const title = cars ? t("common.cars") : t("common.carParts");
  return `<div class="wrap workspace">
    ${pageHeading(title, "", t("catalog.apexCatalog"))}
    <div class="filters">
      <input id="search" type="search" aria-label="${t("catalog.searchListings")}"
        placeholder="${t("catalog.searchByNameOrSku")}" value="${escape(filters.search)}">
      ${
        cars
          ? ""
          : `<select id="category" aria-label="${t("common.category")}">
        <option value="">${t("catalog.allCategories")}</option>
        ${options(
          categories.filter((item) => item !== "Cars"),
          categoryLabel,
          filters.category,
        )}
      </select>`
      }
      <select id="condition" aria-label="${t("common.condition")}">
        <option value="">${t("catalog.allConditions")}</option>
        ${options(conditions, conditionLabel, filters.condition)}
      </select>
      <select id="sort" aria-label="${t("catalog.sort")}">
        ${options(
          ["", "asc", "desc"],
          (key) =>
            ({
              "": t("catalog.catalogOrder"),
              asc: t("catalog.priceLowToHigh"),
              desc: t("catalog.priceHighToLow"),
            })[key],
          filters.sort,
        )}
      </select>
    </div>
    <p class="results-count" role="status" id="results-count"></p>
    <div class="grid ${cars ? "vehicle-grid" : ""}" id="results"></div>
  </div>`;
}

export function showCatalogResults(outlet, products, cars, filters, favorites) {
  const query = filters.search.trim().toLocaleLowerCase();
  const results = products.filter((product) => {
    if ((product.category === "Cars") !== cars) return false;
    if (filters.category && product.category !== filters.category) return false;
    if (filters.condition && product.condition !== filters.condition)
      return false;
    return [
      product.name,
      product.name_ar,
      product.sku,
      product.description,
      product.description_ar,
    ].some((value) => value.toLocaleLowerCase().includes(query));
  });
  if (filters.sort)
    results.sort(
      (a, b) => (a.price - b.price) * (filters.sort === "asc" ? 1 : -1),
    );
  const count = new Intl.NumberFormat(t("common.languageCode")).format(
    results.length,
  );
  outlet.querySelector("#results-count").textContent = t(
    results.length === 1 ? "catalog.singleResult" : "catalog.resultCount",
    { count },
  );
  outlet.querySelector("#results").innerHTML =
    results.map((product) => listingCard(product, favorites)).join("") ||
    empty(t("catalog.noListingsMatchYourFilters"));
}

export function listingPage(product, favorites) {
  if (!product)
    return `<div class="wrap workspace">
    ${pageHeading(t("catalog.listingUnavailable"))}
    ${buttonLink("/store", t("catalog.browseParts"))}
  </div>`;
  return `<div class="wrap workspace detail">
    ${photo(product)}
    <div>
      <a class="text-link" href="${product.category === "Cars" ? "/cars" : "/store"}">${t("catalog.backToListings")}</a>
      <span class="meta">${categoryLabel(product.category)} / ${escape(product.sku)}</span>
      <h1>${escape(nameOf(product))}</h1>
      <p>${escape(descriptionOf(product))}</p>
      <p><strong>${t("common.condition")}</strong> · ${conditionLabel(product.condition)}</p>
      <p>${t("catalog.available")} · ${product.stock}</p>
      <div class="price">${money(product.price)}</div>
      <div class="actions listing-actions">
        <button class="button" data-action="add" data-id="${product.id}" ${product.stock ? "" : "disabled"}>
          ${icon("bag")}${t("catalog.addToCart")}
        </button>
        ${favoriteButton(product, favorites)}
      </div>
    </div>
  </div>`;
}

export function favoritesGrid(products, favorites) {
  const byId = new Map(products.map((product) => [product.id, product]));
  const saved = Array.from(favorites, (id) => byId.get(id)).filter(Boolean);
  if (!saved.length) return empty(t("catalog.emptyFavorites"));
  return `<section class="grid" aria-label="${t("catalog.savedListings")}">
    ${saved.map((product) => listingCard(product, favorites)).join("")}
  </section>`;
}
