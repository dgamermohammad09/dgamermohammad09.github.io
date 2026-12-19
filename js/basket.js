import { cartTotal } from "./cart.js";
import { translate as t } from "./preferences.js";
import {
  buttonLink,
  empty,
  escapeHtml as escape,
  icon,
  money,
  nameOf,
  pageHeading,
} from "./ui.js";

export function basketPage(lines) {
  const heading = pageHeading(t("checkout.yourCart"));
  if (!lines.length)
    return `<div class="wrap workspace">
    ${heading}${empty(t("checkout.yourCartIsEmpty"))}
    <p>${buttonLink("/store", t("checkout.browseCarParts"))}</p>
  </div>`;

  return `<div class="wrap workspace">
    ${heading}
    <section class="panel cart-panel" aria-label="${t("checkout.yourCart")}">
      <div class="cart-column-headings" aria-hidden="true">
        <span>${t("common.listing")}</span><span>${t("checkout.quantity")}</span><span>${t("checkout.subtotal")}</span>
      </div>
      <ul class="cart-lines">${lines
        .map(
          ({ id, product, quantity }) => `<li class="cart-line">
        <div class="cart-line-item">
          ${
            product?.image
              ? `<a class="cart-thumbnail" href="/part/${id}" tabindex="-1" aria-hidden="true">
            <img src="${escape(product.image)}" alt="" width="70" height="52" loading="lazy"></a>`
              : ""
          }
          <div>
            ${product ? `<a href="/part/${id}">${escape(nameOf(product))}</a>` : t("checkout.listingRemoved")}
            ${product && product.stock < quantity ? `<p class="error">${t("checkout.insufficientStock")}</p>` : ""}
          </div>
        </div>
        <label class="cart-quantity">
          <span class="cart-line-label">${t("checkout.quantity")}</span>
          <input type="number" min="1" max="999" value="${quantity}" data-qty="${id}"
            aria-label="${t("checkout.quantity")}${product ? " · " + escape(nameOf(product)) : ""}">
        </label>
        <div class="cart-subtotal">
          <span class="cart-line-label">${t("checkout.subtotal")}</span>
          <strong>${product ? money(product.price * quantity) : "—"}</strong>
        </div>
        <button class="button outline cart-remove" data-action="remove" data-id="${id}">${t("checkout.remove")}</button>
      </li>`,
        )
        .join("")}</ul>
    </section>
    <div class="panel summary">
      <h2>${t("checkout.orderTotal")} · ${money(cartTotal(lines))}</h2>
      <p>${t("checkout.demoCheckoutNoPaymentWillBeCollected")}</p>
      ${buttonLink("/checkout", t("checkout.proceedToCheckout") + icon("arrow"))}
    </div>
  </div>`;
}
