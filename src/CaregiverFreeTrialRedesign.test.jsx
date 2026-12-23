import React, { act } from "react";
import { createRoot } from "react-dom/client";
import hero from "./caregiverHero.json";
import Player from "@vimeo/player";

jest.mock("@vimeo/player", () => jest.fn());

beforeAll(() => {
  process.env.REACT_APP_CAREGIVER_STRIPE_CHECKOUT_URL =
    "https://buy.stripe.com/Example?client_reference_id=private";
});

test.each(["mobile", "desktop"])("%s hero uses one player and preserves video analytics", async device => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  const Landing = require("./CaregiverFreeTrialRedesign").default;
  const originalMedia = window.matchMedia;
  const mobile = device === "mobile";
  window.matchMedia = query => ({ matches: mobile && query === "(pointer: coarse)" });
  const events = {};
  const player = {
    on: (name, callback) => { events[name] = callback; },
    off: jest.fn(),
    ready: () => Promise.resolve(),
    play: jest.fn(),
    setMuted: jest.fn(),
  };
  Player.mockImplementation(() => player);
  window.dataLayer = [];
  const container = document.createElement("div");
  const root = createRoot(container);
  try {
    await act(async () => { root.render(<Landing />); });
    const media = container.querySelector(".sf-hero-media");
    if (mobile) {
      expect(media.querySelector("button, img")).toBeNull();
    } else {
      expect(Player).not.toHaveBeenCalled();
      expect(media.querySelector("iframe")).toBeNull();
      const button = media.querySelector("button");
      expect(button.getAttribute("aria-label")).toBe("Play SingFit Caregiver video");
      expect(button.tabIndex).toBe(0);
      expect(button.querySelector("img")).not.toBeNull();
      await act(async () => {
        button.querySelector(".sf-hero-play svg").dispatchEvent(new MouseEvent("click", { bubbles: true }));
      });
    }
    const frame = media.querySelector("iframe");
    expect(Player).toHaveBeenCalledTimes(1);
    expect(Player).toHaveBeenCalledWith(frame);
    expect(media.classList.contains("sf-hero-desktop-playback")).toBe(!mobile);
    const url = new URL(frame.src);
    expect(url.origin + url.pathname).toBe("https://player.vimeo.com/video/1251859443");
    expect(Object.fromEntries(url.searchParams)).toEqual(mobile ? {
      autoplay: "0", muted: "0", playsinline: "1", preload: "none", controls: "1",
      play_button_position: "center", progress_bar: "1", volume: "1", fullscreen: "1",
      colors: "10243a,6394a6,ffffff,10243a",
    } : { autoplay: "1" });
    expect(player.play).not.toHaveBeenCalled();
    expect(player.setMuted).not.toHaveBeenCalled();
    act(() => events.error({ name: "NotAllowedError" }));
    expect(media.querySelector("iframe")).toBe(frame);
    events.play();
    events.play();
    events.timeupdate({ percent: 0.5 });
    events.timeupdate({ percent: 0.8 });
    events.ended();
    expect(window.dataLayer.filter(item => item.video_name === "caregiver_lyric_coach_explainer")
      .map(({ event, percent }) => [event, percent])).toEqual([
      ["video_start", undefined], ["video_progress", 25], ["video_progress", 50],
      ["video_progress", 75], ["video_complete", 100],
    ]);
    act(() => events.error());
    expect(media.querySelector("a").href).toBe("https://vimeo.com/1251859443");
    expect(media.querySelector("button, iframe")).toBeNull();
  } finally {
    act(() => root.unmount());
    window.matchMedia = originalMedia;
  }
});

test("desktop hero loads eagerly and the testimonial mounts once within 400px of the viewport", () => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  const Landing = require("./CaregiverFreeTrialRedesign").default;
  const original = window.IntersectionObserver;
  let notify;
  const observer = { observe: jest.fn(), disconnect: jest.fn() };
  window.IntersectionObserver = jest.fn(callback => {
    notify = callback;
    return observer;
  });
  const container = document.createElement("div");
  const root = createRoot(container);
  try {
    act(() => root.render(<Landing />));
    const image = container.querySelector(".sf-hero-media img");
    expect(image.getAttribute("fetchpriority")).toBe("high");
    expect(image.getAttribute("srcset")).toBe(hero.srcSet);
    expect(image.getAttribute("sizes")).toBe(hero.sizes);
    expect(image.getAttribute("loading")).not.toBe("lazy");
    const video = container.querySelector(".sf-testimonial-video");
    expect(video.querySelector("iframe")).toBeNull();
    expect(window.IntersectionObserver).toHaveBeenCalledWith(expect.any(Function), { rootMargin: "400px 0px" });
    expect(observer.observe).toHaveBeenCalledWith(video);
    act(() => notify([{ isIntersecting: false }]));
    expect(video.querySelector("iframe")).toBeNull();
    expect(video.style.getPropertyValue("--sf-testimonial-poster")).toBe("");
    act(() => notify([{ isIntersecting: true }]));
    expect(video.style.getPropertyValue("--sf-testimonial-poster")).toContain("caregiver-laina.webp");
    expect(observer.disconnect).toHaveBeenCalled();
    const player = video.querySelector("iframe");
    expect(player.src).toContain("https://player.vimeo.com/video/1194167243?");
    expect(player.hasAttribute("loading")).toBe(false);
    expect(player.title).toBe("Laina shares her experience using SingFit with her mother");
    const postMessage = jest.fn();
    Object.defineProperty(player, "contentWindow", { value: { postMessage } });
    act(() => player.dispatchEvent(new Event("load")));
    expect(postMessage.mock.calls).toEqual(["play", "timeupdate", "ended"].map(value => [
      JSON.stringify({ method: "addEventListener", value }), "https://player.vimeo.com",
    ]));
    act(() => notify([{ isIntersecting: false }]));
    act(() => root.render(<Landing />));
    expect(video.querySelector("iframe")).toBe(player);
  } finally {
    act(() => root.unmount());
    window.IntersectionObserver = original;
  }
});

test("testimonial and poster load immediately without IntersectionObserver", () => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  const Landing = require("./CaregiverFreeTrialRedesign").default;
  const original = window.IntersectionObserver;
  window.IntersectionObserver = undefined;
  const container = document.createElement("div");
  const root = createRoot(container);
  try {
    act(() => root.render(<Landing />));
    const video = container.querySelector(".sf-testimonial-video");
    expect(video.querySelector("#singfit-session-video").src).toContain("/video/1194167243?");
    expect(video.style.getPropertyValue("--sf-testimonial-poster")).toContain("caregiver-laina.webp");
  } finally {
    act(() => root.unmount());
    window.IntersectionObserver = original;
  }
});

test("Demo and Stripe CTAs emit distinct events once per click", () => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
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
    const actions = container.querySelector(".sf-hero-actions");
    expect(actions.textContent).toContain("30 days free, then $11.99/month.");
    expect(actions.querySelector("small").textContent).toBe("Payment method required. Cancel anytime.");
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
