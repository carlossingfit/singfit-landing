import React, { act } from "react";
import { createRoot } from "react-dom/client";

test("Demo and Stripe CTAs emit distinct events once per click", () => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  process.env.REACT_APP_CAREGIVER_STRIPE_CHECKOUT_URL =
    "https://buy.stripe.com/Example?client_reference_id=private";
  const Landing = require("./CaregiverFreeTrialRedesign").default;
  sessionStorage.clear();
  window.history.replaceState(null, "", "/caregiver-free-trial?utm_content=original&utm_source=email");
  window.dataLayer = [];
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  const preventNavigation = event => event.preventDefault();
  document.addEventListener("click", preventNavigation);
  try {
    act(() => root.render(<Landing />));
    act(() => container.querySelector(".sf-menu-button").click());
    const links = [...container.querySelectorAll("a")];
    const demo = links.filter(link => link.pathname === "/demo");
    const checkout = links.filter(link => link.hostname === "buy.stripe.com");
    expect(demo).toHaveLength(2);
    expect(checkout).toHaveLength(5);
    for (const link of [...demo, ...checkout]) {
      act(() => link.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true })));
    }
    const clicks = window.dataLayer.filter(item => item.event.startsWith("click_"));
    expect(clicks.filter(item => item.event === "click_interactive_demo")).toEqual([
      expect.objectContaining({ destination_url: "/demo", cta_location: "hero_primary", utm_content: "original" }),
      expect.objectContaining({ destination_url: "/demo", cta_location: "how_it_works", utm_content: "original" }),
    ]);
    expect(clicks.filter(item => item.checkout_provider === "stripe")).toHaveLength(checkout.length);
    for (const event of clicks.filter(item => item.event === "click_cta")) {
      expect(event).toMatchObject({ checkout_provider: "stripe", destination_url: "https://buy.stripe.com/Example",
        utm_source: "email", utm_content: "original" });
    }
    expect(clicks.filter(item => item.event === "click_interactive_demo").every(item => !item.checkout_provider)).toBe(true);
  } finally {
    document.removeEventListener("click", preventNavigation);
    act(() => root.unmount());
    container.remove();
    delete process.env.REACT_APP_CAREGIVER_STRIPE_CHECKOUT_URL;
    sessionStorage.clear();
    window.history.replaceState(null, "", "/");
  }
});
