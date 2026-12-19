import { basketPage } from "./js/basket.js";
import { cart, cartCount, cartLines, cartTotal, saveCart } from "./js/cart.js";
import {
  catalogPage,
  homePage,
  listingPage,
  showCatalogResults,
} from "./js/catalog.js";
import { aboutPage } from "./js/information.js";
import {
  preferences,
  setTheme,
  toggleLanguage,
  translate as t,
} from "./js/preferences.js";
import {
  buttonLink,
  empty,
  layout,
  money,
  pageHeading,
  paymentLabel,
} from "./js/ui.js";

const shell = document.querySelector("#shell");
const notice = document.querySelector("#notice");
const path = location.pathname.replace(/\/$/, "") || "/";
const isCatalog = ["/store", "/cars"].includes(path);
const filters = { search: "", category: "", condition: "", sort: "" };
const response = await fetch("/catalog.json");
const products = response.ok ? await response.json() : [];
const completed = new URLSearchParams(location.search).get("complete") === "1";
let timer;

function announce(message) {
  notice.textContent = message;
  clearTimeout(timer);
  timer = setTimeout(() => (notice.textContent = ""), 3000);
}

function demoCheckout() {
  if (completed)
    return `<div class="wrap workspace">
    ${pageHeading(t("pages.demoComplete"), t("pages.demoCompleteDescription"))}
    ${buttonLink("/store", t("pages.returnToCatalog"))}
  </div>`;
  const lines = cartLines(products);
  if (!lines.length)
    return `<div class="wrap workspace">
    ${pageHeading(t("checkout.checkout"))}
    ${empty(t("checkout.yourCartIsEmpty"))}
    <p>${buttonLink("/store", t("pages.returnToCatalog"))}</p>
  </div>`;
  return `<div class="wrap workspace">
    ${pageHeading(t("checkout.checkout"), t("pages.checkoutDescription"))}
    <form class="panel form" id="preview-checkout">
      <fieldset class="payment-options">
        <legend>${t("checkout.paymentMethod")}</legend>
        <label><input type="radio" name="payment" value="cash" checked> ${paymentLabel("cash")}</label>
        <label><input type="radio" name="payment" value="visa"> ${t("pages.sampleCard")}</label>
      </fieldset>
      <p><strong>${t("checkout.total")} · ${money(cartTotal(lines))}</strong></p>
      <button class="button" type="submit">${t("pages.placeDemoOrder")}</button>
    </form>
  </div>`;
}

function refreshCatalog() {
  showCatalogResults(shell, products, path === "/cars", filters, null);
}

function render() {
  document.documentElement.lang = preferences.language;
  document.documentElement.dir = t("common.direction");
  let content;
  if (isCatalog) content = catalogPage(path === "/cars", filters);
  else if (path === "/") content = homePage(products, null);
  else if (path === "/about") content = aboutPage();
  else if (path === "/cart") content = basketPage(cartLines(products));
  else if (path === "/checkout") content = demoCheckout();
  else
    content = listingPage(
      products.find((item) => path === "/part/" + item.id),
      null,
    );
  shell.innerHTML = layout({ path, user: null, content, preview: true });
  if (isCatalog) refreshCatalog();
}

shell.addEventListener("click", ({ target }) => {
  const button = target.closest("[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === "language") {
    toggleLanguage();
    notice.textContent = "";
    render();
    return;
  }
  if (action === "remove") {
    delete cart[id];
    saveCart();
    render();
    return;
  }
  if (action !== "add") return;
  const product = products.find((item) => item.id === Number(id));
  if (!product || (cart[id] || 0) >= Math.min(product.stock, 999)) return;
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  shell.querySelector(".cart-count").textContent = cartCount();
  announce(t("app.addedToCart"));
});

shell.addEventListener("input", ({ target }) => {
  if (!target.closest(".filters") || !Object.hasOwn(filters, target.id)) return;
  filters[target.id] = target.value;
  refreshCatalog();
});

shell.addEventListener("change", ({ target }) => {
  if (target.id === "appearance") setTheme(target.value);
  if (!target.matches("[data-qty]")) return;
  const product = products.find(
    (item) => item.id === Number(target.dataset.qty),
  );
  if (
    target.checkValidity() &&
    target.value &&
    product &&
    Number(target.value) <= product.stock
  ) {
    cart[target.dataset.qty] = Number(target.value);
    saveCart();
  }
  render();
});

shell.addEventListener("submit", (event) => {
  if (event.target.id !== "preview-checkout") return;
  event.preventDefault();
  for (const id of Object.keys(cart)) delete cart[id];
  saveCart();
  location.assign("/checkout/?complete=1");
});

render();
