import React, { act } from "react";
import { createRoot } from "react-dom/client";
import hero from "./caregiverHero.json";
import Player from "@vimeo/player";

jest.mock("@vimeo/player", () => jest.fn());

beforeAll(() => {
  process.env.REACT_APP_CAREGIVER_STRIPE_CHECKOUT_URL =
    "https://buy.stripe.com/Example?client_reference_id=private";
});

test.each([
  ["img", false], ["svg", false], ["img", true],
])("hero %s starts one player through the same accessible button (muted=%s)", async (target, muted) => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  const Landing = require("./CaregiverFreeTrialRedesign").default;
  const events = {};
  const originalMedia = window.matchMedia;
  const touch = target === "img";
  window.matchMedia = query => ({ matches: touch && query === "(pointer: coarse)" });
  const play = jest.fn().mockResolvedValue(undefined);
  const setMuted = jest.fn().mockResolvedValue(muted);
  Player.mockImplementation(() => ({
    setMuted,
    play,
    on: (name, callback) => { events[name] = callback; },
    off: jest.fn(),
    ready: () => Promise.resolve(),
  }));
  window.dataLayer = [];
  const container = document.createElement("div");
  const root = createRoot(container);
  try {
    act(() => root.render(<Landing />));
    const media = container.querySelector(".sf-hero-media");
    const button = media.querySelector("button");
    expect(button.getAttribute("aria-label")).toBe("Play SingFit Caregiver video");
    expect(button.tabIndex).toBe(0);
    expect(button.querySelector("button, a, iframe")).toBeNull();
    await act(async () => {
      button.querySelector(target).dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    expect(Player).toHaveBeenCalledTimes(1);
    expect(Player).toHaveBeenCalledWith(media.querySelector("iframe"));
    const frame = media.querySelector("iframe");
    expect(frame.hasAttribute("style")).toBe(false);
    expect(new URL(frame.src).search).toBe(touch ? "?muted=0" : "?autoplay=1");
    expect(setMuted).toHaveBeenCalledTimes(touch ? 1 : 0);
    if (touch) expect(setMuted).toHaveBeenCalledWith(false);
    expect(play).toHaveBeenCalledTimes(touch && !muted ? 1 : 0);
    act(() => events.error({ name: "NotAllowedError" }));
    expect(media.querySelector("iframe")).toBe(frame);
    expect(media.querySelector("button")).toBeNull();
    events.play();
    events.play();
    expect(window.dataLayer.filter(item => item.event === "video_start")).toHaveLength(1);
    act(() => events.error());
    expect(media.querySelector("a").hostname).toBe("vimeo.com");
    expect(media.querySelector("button")).toBeNull();
  } finally {
    act(() => root.unmount());
    window.matchMedia = originalMedia;
  }
});

test.each([
  ["?utm_source=test&heroVideoQA=1", true, true],
  ["?heroVideoQA=1", false, false],
  ["", false, false],
  ["?heroVideoQA=0", true, false],
  ["", true, false],
])("native hero QA isolation: %s, touch=%s", async (search, touch, native) => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  const Landing = require("./CaregiverFreeTrialRedesign").default;
  const previousUrl = window.location.href;
  const previousMedia = window.matchMedia;
  window.history.replaceState(null, "", "/caregiver-free-trial" + search);
  window.matchMedia = () => ({ matches: touch });
  const english = { label: "English", language: "en", kind: "subtitles" };
  const player = {
    getTextTracks: jest.fn().mockResolvedValueOnce([{ ...english, mode: "disabled" }])
      .mockResolvedValueOnce([{ ...english, mode: "showing" }]),
    on: jest.fn(), off: jest.fn(), ready: () => Promise.resolve(),
    play: jest.fn(), setMuted: jest.fn(),
  };
  Player.mockImplementation(() => player);
  const container = document.createElement("div");
  const root = createRoot(container);
  try {
    await act(async () => { root.render(<Landing />); });
    const media = container.querySelector(".sf-hero-media");
    const frame = media.querySelector("iframe");
    const log = container.querySelector('[aria-label="Vimeo caption diagnostics"]');
    expect(media.classList.contains("sf-hero-desktop-qa")).toBe(false);
    if (native) {
      expect(media.querySelector("button, img")).toBeNull();
      expect(frame.style.aspectRatio).toBe("16 / 9");
      expect(Object.fromEntries(new URL(frame.src).searchParams)).toEqual({
        autoplay: "0", muted: "0", playsinline: "1", preload: "none", controls: "1",
        play_button_position: "center", progress_bar: "1", volume: "1", fullscreen: "1",
        colors: "10243a,6394a6,ffffff,10243a",
      });
      expect(player.on).toHaveBeenCalledWith("play", expect.any(Function));
      expect(log.textContent).toContain("Ready — active: off; available: English (en, subtitles)");
      const events = Object.fromEntries(player.on.mock.calls);
      await act(async () => {
        events.play();
        events.texttrackchange(english);
        events.texttrackchange({ label: null, kind: null, language: null });
      });
      expect(Array.from(log.querySelectorAll("li"), row => row.textContent).slice(1)).toEqual([
        "Play — active: English (en, subtitles); available: English (en, subtitles)",
        "texttrackchange — English (en, subtitles)",
        "texttrackchange — off",
      ]);
      player.getTextTracks.mockRejectedValueOnce(new Error("Unavailable"));
      await act(async () => {
        events.play();
        events.error({ method: "getTextTracks" });
      });
      expect(log.textContent).toContain("Play — unable to read tracks");
      expect(media.querySelector("iframe")).toBe(frame);
    } else {
      expect(log).toBeNull();
      expect(frame).toBeNull();
      expect(media.querySelector("button img")).not.toBeNull();
      if (!touch) {
        expect(media.querySelector(".sf-hero-play")).not.toBeNull();
        await act(async () => { media.querySelector("button").click(); });
        expect(media.querySelector("iframe").src).toBe("https://player.vimeo.com/video/1251859443?autoplay=1");
        expect(media.classList.contains("sf-hero-desktop-qa")).toBe(search === "?heroVideoQA=1");
      }
      expect(player.getTextTracks).not.toHaveBeenCalled();
      expect(player.on).not.toHaveBeenCalledWith("texttrackchange", expect.any(Function));
    }
    expect(player.play).not.toHaveBeenCalled();
    expect(player.setMuted).not.toHaveBeenCalled();
  } finally {
    act(() => root.unmount());
    window.matchMedia = previousMedia;
    window.history.replaceState(null, "", previousUrl);
  }
});

test("hero loads eagerly and the testimonial poster appears near the viewport without replacing Vimeo", () => {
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
    const player = video.querySelector("iframe");
    expect(observer.observe).toHaveBeenCalledWith(player);
    act(() => notify([{ isIntersecting: false }]));
    expect(video.style.getPropertyValue("--sf-testimonial-poster")).toBe("");
    act(() => notify([{ isIntersecting: true }]));
    expect(video.style.getPropertyValue("--sf-testimonial-poster")).toContain("caregiver-laina.webp");
    expect(video.querySelector("iframe")).toBe(player);
    expect(observer.disconnect).toHaveBeenCalled();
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
