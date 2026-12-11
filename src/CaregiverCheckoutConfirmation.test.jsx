import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import CaregiverCheckoutConfirmation from "./CaregiverCheckoutConfirmation";

let container, root;
beforeEach(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  global.fetch = jest.fn();
  window.dataLayer = [];
  window.sessionStorage.clear();
  window.history.replaceState(null, "");
  window.localStorage.clear();
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  delete global.fetch;
});
const render = async (search = "") => {
  const ids = new URLSearchParams(search).getAll("session_id");
  if (ids.length === 1) {
    sessionStorage.setItem("caregiverCheckoutSession:test-entry", ids[0]);
    window.history.replaceState({ caregiverCheckoutEntry: "test-entry" }, "");
  }
  await act(async () => root.render(<MemoryRouter initialEntries={[`/caregiver-checkout-confirmation${search}`]}><CaregiverCheckoutConfirmation /></MemoryRouter>));
};
test("direct visit without session_id cannot display success or call API", async () => {
  await render();
  expect(container.textContent).toContain("unable to verify");
  expect(container.textContent).not.toContain("Your 30-day free trial has started!");
  expect(fetch).not.toHaveBeenCalled();
  expect(container.querySelector(".scc-brand").getAttribute("href")).toBe("/caregiver-free-trial");
  expect(container.querySelector(".scc-back").getAttribute("href")).toBe("/caregiver-free-trial");
});
test("invalid session cannot display success or call API", async () => {
  await render("?session_id=invalid");
  expect(fetch).not.toHaveBeenCalled();
  expect(container.querySelector("iframe")).toBeNull();
});
test("loading is neutral; verified response unlocks success, downloads and video", async () => {
  let resolve;
  fetch.mockImplementation(() => new Promise(r => { resolve = r; }));
  await render("?session_id=cs_test_1234567890abc");
  expect(container.textContent).toContain("Checking your checkout");
  expect(container.textContent).not.toContain("Your 30-day free trial has started!");
  await act(async () => resolve({ ok: true, json: async () => ({ verified: true, trial_end: null }) }));
  expect(container.textContent).toContain("Your 30-day free trial has started!");
  expect(container.querySelectorAll(".scc-stores a")).toHaveLength(2);
  expect(container.querySelector("iframe").src).toContain("1175592420?h=b5ad0b8108");
  expect(container.textContent).not.toContain("Checkout verified.");
  expect(container.querySelector(".scc-steps li:nth-child(3) p").textContent).toBe("Once your credentials arrive, open the app, sign in, and begin your first guided singing session.");
  expect(container.querySelector(".scc-video h3").textContent).toBe("Getting Started with SingFit");
  const videoLink = container.querySelector(".scc-video a");
  expect(videoLink.textContent).toBe("Open video on Vimeo");
  expect(videoLink.getAttribute("href")).toBe("https://vimeo.com/1175592420/b5ad0b8108?fl=pl&fe=sh");
  expect(videoLink.target).toBe("_blank");
});
test.each(["rejected", "network", "malformed"])("%s response never shows success", async kind => {
  if (kind === "network") fetch.mockRejectedValue(new Error("offline"));
  else fetch.mockResolvedValue({ ok: kind !== "rejected", json: async () => kind === "malformed" ? {} : { verified: false } });
  await render("?session_id=cs_test_1234567890abc");
  expect(container.textContent).toContain("unable to verify");
  expect(container.textContent).not.toContain("Your 30-day free trial has started!");
});

test("a verified trial emits once across remounts and refreshes with the sanitized URL", async () => {
  const eventId = "cg_trial_" + "a".repeat(64);
  sessionStorage.setItem("caregiverCheckoutSession:test-entry", "cs_test_1234567890abc");
  window.history.replaceState({ caregiverCheckoutEntry: "test-entry" }, "");
  sessionStorage.setItem("caregiverfreetrial_utm_content", "original");
  fetch.mockResolvedValue({ ok: true, json: async () => ({ verified: true, trial_event_id: eventId }) });
  await render("?utm_source=email");
  act(() => root.unmount());
  root = createRoot(container);
  await render("?utm_source=email");
  expect(fetch).toHaveBeenCalledTimes(2);
  expect(fetch).toHaveBeenCalledWith("/api/stripe/verify-checkout", expect.objectContaining({
    headers: { "X-Stripe-Checkout-Session": "cs_test_1234567890abc" }, referrerPolicy: "no-referrer",
  }));
  expect(window.dataLayer).toEqual([{
    event: "caregiver_trial_started", page_id: "caregiver_checkout_confirmation", event_id: eventId,
    offer_type: "30_day_free_trial", value: 0, currency: "USD", utm_source: "email", utm_content: "original",
  }]);
});

test("a verified paid checkout does not emit a trial conversion", async () => {
  fetch.mockResolvedValue({ ok: true, json: async () => ({ verified: true, trial_end: null }) });
  await render("?session_id=cs_test_1234567890abc");
  expect(window.dataLayer).toEqual([]);
});
