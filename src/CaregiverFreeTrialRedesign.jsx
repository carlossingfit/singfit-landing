import { campaignParams } from "./caregiverAnalytics";
import Player from "@vimeo/player";
import "./CaregiverFreeTrialRedesign.css";
import hero from "./caregiverHero.json";
import { HeartHandshake, Leaf, Monitor, Play, Smartphone, Sun, Waves } from "lucide-react";
import React, { useEffect, useMemo, useRef, useState } from "react";

const PAGE_ID = "caregiverfreetrial";
const VIDEO_NAME = "caregiver_free_trial_session_video"; // Retained for existing Vimeo reports
const EXPLAINER_VIDEO_NAME = "caregiver_lyric_coach_explainer";
const CHECKOUT_URL = process.env.REACT_APP_CAREGIVER_STRIPE_CHECKOUT_URL;
const INTERACTIVE_DEMO_URL = "/demo";
const HERO_VIDEO_URL = "https://player.vimeo.com/video/1251859443";
const TOUCH_HERO_URL = HERO_VIDEO_URL + "?muted=0";
const DESKTOP_HERO_URL = HERO_VIDEO_URL + "?autoplay=1";
const QA_HERO_URL = HERO_VIDEO_URL +
  "?autoplay=0&muted=0&playsinline=1&preload=none&controls=1" +
  "&play_button_position=center&progress_bar=1&volume=1&fullscreen=1" +
  "&colors=10243a,6394a6,ffffff,10243a";

const goals = [
  ["Reduce Anxiety", HeartHandshake],
  ["Increase Energy", Sun],
  ["Promote Relaxation", Leaf],
  ["Reduce Agitation", Waves],
];

const ATTRIBUTION_PARAMS = [
  "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid",
];

function readAttribution() {
  const currentParams = new URLSearchParams(window.location.search);
  const attribution = new URLSearchParams();
  ATTRIBUTION_PARAMS.forEach((param) => {
    const candidate = currentParams.get(param);
    const current = candidate && /^[A-Za-z0-9_-]{1,250}$/.test(candidate) ? candidate : null;
    let value = current;
    try {
      const key = "caregiverfreetrial_" + param;
      if (current) sessionStorage.setItem(key, current);
      else value = sessionStorage.getItem(key);
    } catch {
      // Campaign values on the current URL still work without session storage.
    }
    if (value && /^[A-Za-z0-9_-]{1,250}$/.test(value)) attribution.set(param, value);
  });
  return attribution;
}

function buildCheckoutUrl(attribution) {
  try {
    const target = new URL(CHECKOUT_URL?.trim());
    if (target.origin !== "https://buy.stripe.com" || target.username || target.password ||
        !/^\/[A-Za-z0-9]+\/?$/.test(target.pathname)) return null;
    attribution.forEach((value, key) => {
      if (key.startsWith("utm_") && /^[A-Za-z0-9_-]{1,150}$/.test(value)) {
        target.searchParams.set(key, value);
      }
    });
    return target.href;
  } catch {
    return null;
  }
}

function pushDataLayer(eventName, params = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: eventName, page_id: PAGE_ID, ...params });
}

function trackCta(buttonText, destinationUrl, ctaLocation, attribution) {
  pushDataLayer("click_cta", {
    button_text: buttonText,
    destination_url: new URL(destinationUrl).origin + new URL(destinationUrl).pathname,
    checkout_provider: "stripe",
    ...campaignParams(attribution),
    cta_location: ctaLocation,
    offer_type: "30_day_free_trial",
    price_after_trial: 11.99,
  });
}

const faqs = [
  ["Do I need to have a musical background?", "No. Caregiver is designed for everyday caregivers. The Lyric Coach speaks upcoming lyrics to help you sing without needing to remember every word."],
  ["Can I try SingFit without starting a subscription?", "Yes. You can explore a small sample of SingFit Caregiver's music and features directly in your browser without creating an account or providing a payment method. The 30-day free trial is separate and gives you full access to the SingFit Caregiver mobile app."],
  ["What happens after I start my free trial?", "After subscribing online, download the app, log in, and begin your first guided music session. The first 30 days are free, then the subscription automatically renews at $11.99 per month unless canceled."],
  ["Can I cancel?", "Yes. Cancel anytime. Cancel before your trial ends to avoid the first charge. A payment method is required to start the trial. We'll remind you before your trial ends."],
];

export default function CaregiverFreeTrial() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [heroQA] = useState(() => new URLSearchParams(window.location.search).get("heroVideoQA") === "1");
  const [heroSrc, setHeroSrc] = useState(() => {
    // Temporary mobile QA: let the visitor tap Vimeo's own Play control.
    if (heroQA && window.matchMedia?.("(pointer: coarse)").matches) {
      return QA_HERO_URL;
    }
    return null;
  });
  const [videoUnavailable, setVideoUnavailable] = useState(false);
  const [captionLog, setCaptionLog] = useState([]);
  const desktopPlaybackQA = heroQA && heroSrc === DESKTOP_HERO_URL && !videoUnavailable;
  const [posterReady, setPosterReady] = useState(false);
  const vimeoRef = useRef(null);
  const explainerRef = useRef(null);
  const vimeoStarted = useRef(false);
  const vimeoProgress = useRef(new Set());
  const explainerStarted = useRef(false);
  const explainerProgress = useRef(new Set());
  const attribution = useMemo(readAttribution, []);
  const checkoutUrl = useMemo(() => buildCheckoutUrl(attribution), [attribution]);
  const demoUrl = attribution.toString() ? INTERACTIVE_DEMO_URL + "?" + attribution : INTERACTIVE_DEMO_URL;

  useEffect(() => {
    if (!window.IntersectionObserver) {
      setPosterReady(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setPosterReady(true);
      observer.disconnect();
    }, { rootMargin: "400px 0px" });
    observer.observe(vimeoRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    pushDataLayer("landing_page_view", { page_path: window.location.pathname, ...campaignParams(attribution) });
  }, [attribution]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const escape = (event) => { if (event.key === "Escape") setMenuOpen(false); };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [menuOpen]);

  useEffect(() => {
    const onMessage = (event) => {
      if (event.origin !== "https://player.vimeo.com") return;
      if (event.source !== vimeoRef.current?.contentWindow) return;
      let payload = event.data;
      if (typeof payload === "string") {
        try { payload = JSON.parse(payload); } catch { return; }
      }
      if (!payload || typeof payload !== "object") return;
      if (payload.event === "play" && !vimeoStarted.current) {
        vimeoStarted.current = true;
        pushDataLayer("video_start", { video_name: VIDEO_NAME });
      }
      if (payload.event === "timeupdate" && payload.data) {
        const percent = Math.floor((payload.data.percent || 0) * 100);
        [25, 50, 75].forEach((milestone) => {
          if (percent >= milestone && !vimeoProgress.current.has(milestone)) {
            vimeoProgress.current.add(milestone);
            pushDataLayer("video_progress", { video_name: VIDEO_NAME, percent: milestone });
          }
        });
      }
      if (payload.event === "ended") {
        pushDataLayer("video_complete", { video_name: VIDEO_NAME, percent: 100 });
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const registerVimeoListeners = () => {
    if (!vimeoRef.current?.contentWindow) return;
    ["play", "timeupdate", "ended"].forEach((name) => {
      vimeoRef.current.contentWindow.postMessage(
        JSON.stringify({ method: "addEventListener", value: name }),
        "https://player.vimeo.com"
      );
    });
  };

  useEffect(() => {
    if (!heroSrc || videoUnavailable) return undefined;
    const player = new Player(explainerRef.current);
    let active = true;
    // Temporary mobile QA. Reserve each row before the asynchronous SDK read.
    const inspectCaptions = heroSrc === QA_HERO_URL;
    const rows = [];
    const describe = track => track?.kind ? `${track.label} (${track.language}, ${track.kind})` : "off";
    const record = (message, index = rows.length) => {
      if (!active) return;
      rows[index] = message;
      setCaptionLog([...rows]);
    };
    const snapshot = async phase => {
      if (!active || !inspectCaptions) return;
      const index = rows.length;
      record(`${phase} — reading tracks…`);
      try {
        const tracks = await player.getTextTracks();
        const current = describe(tracks.find(track => track.mode === "showing"));
        const available = tracks.map(describe).join(", ") || "none";
        record(`${phase} — active: ${current}; available: ${available}`, index);
      } catch {
        record(`${phase} — unable to read tracks`, index);
      }
    };
    const onTrackChange = track => record(`texttrackchange — ${describe(track)}`);
    if (inspectCaptions) player.on("texttrackchange", onTrackChange);
    player.on("play", () => {
      if (inspectCaptions) snapshot("Play");
      if (explainerStarted.current) return;
      explainerStarted.current = true;
      pushDataLayer("video_start", { video_name: EXPLAINER_VIDEO_NAME });
    });
    player.on("timeupdate", ({ percent }) => {
      [25, 50, 75].forEach((milestone) => {
        if (percent * 100 >= milestone && !explainerProgress.current.has(milestone)) {
          explainerProgress.current.add(milestone);
          pushDataLayer("video_progress", { video_name: EXPLAINER_VIDEO_NAME, percent: milestone });
        }
      });
    });
    player.on("ended", () => pushDataLayer("video_complete", { video_name: EXPLAINER_VIDEO_NAME, percent: 100 }));
    const showFallback = () => { if (active) setVideoUnavailable(true); };
    const handleError = error => {
      if (inspectCaptions && error?.method === "getTextTracks") return;
      if (error?.name !== "NotAllowedError") showFallback();
    };
    player.on("error", handleError);
    player.ready().then(() => snapshot("Ready"), showFallback);
    // The embed URL alone doesn't guarantee the player's initial mute state.
    // Leave native Play available if Vimeo can't start with sound.
    if (heroSrc === TOUCH_HERO_URL) {
      player.setMuted(false).catch(() => true).then(muted => {
        if (active && muted === false) return player.play();
      }).catch(handleError);
    }
    return () => {
      active = false;
      if (inspectCaptions) player.off("texttrackchange", onTrackChange);
      ["play", "timeupdate", "ended", "error"].forEach((event) => player.off(event));
    };
  }, [heroSrc, videoUnavailable]);

  const trialLink = (label, location, variant = "primary") => checkoutUrl ? (
    <a className={'sf-btn sf-btn-' + variant} href={checkoutUrl}
      onClick={() => {
        trackCta(label, checkoutUrl, location, attribution);
        if (location === "mobile_drawer") setMenuOpen(false);
      }}>{label}</a>
  ) : (
    <span className={'sf-btn sf-btn-' + variant + ' sf-btn-disabled'}
      aria-disabled="true">{label}</span>
  );

  const demoLink = (label, location, variant = "primary") => (
    <a className={'sf-btn sf-btn-' + variant} href={demoUrl}
      onClick={() => pushDataLayer("click_interactive_demo", {
        button_text: label, destination_url: INTERACTIVE_DEMO_URL, cta_location: location,
        ...campaignParams(attribution),
      })}>{label}</a>
  );

  const thumbnail = (
    <img src="/caregiver-hero-1280.webp" srcSet={hero.srcSet} sizes={hero.sizes}
      fetchpriority="high" alt="" />
  );

  return (
    <main className="sf-caregiver-redesign" id="main-content">
      <a className="sf-skip" href="#sf-hero">Skip to content</a>
      <header className="sf-header">
        <a href="#sf-hero" className="sf-brand" aria-label="SingFit Caregiver home">
          <img src="/asset-01.png" alt="SingFit" />
          <span>Caregiver</span>
        </a>
        <nav className="sf-nav" aria-label="Primary navigation">
          <a href="#how-it-works">How it works</a>
          <a href="#pricing">Using SingFit</a>
          <a href="#stories">Caregiver stories</a>
          {trialLink("Start 30-Day Free Trial", "desktop_nav", "nav")}
        </nav>
        <button className="sf-menu-button" type="button" aria-expanded={menuOpen}
          aria-controls="sf-mobile-nav" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? "Close" : "Menu"}
        </button>
      </header>
      {menuOpen && <nav className="sf-mobile-nav" id="sf-mobile-nav" aria-label="Mobile navigation">
        {[ ["How it works", "#how-it-works"], ["Using SingFit", "#pricing"], ["Caregiver stories", "#stories"] ].map(([label, href]) => (
          <a href={href} key={href} onClick={() => setMenuOpen(false)}>{label}</a>
        ))}
        {trialLink("Start 30-Day Free Trial", "mobile_drawer", "nav")}
      </nav>}

      {/* 1. Establish who the product is for and invite hands-on discovery. */}
      <section className="sf-container sf-hero" id="sf-hero" aria-labelledby="sf-hero-title">
        <div className="sf-hero-copy">
          <h1 id="sf-hero-title">Turn favorite songs into your caregiving superpower</h1>
          <p className="sf-hero-lead">SingFit Caregiver helps caregivers of older adults, including those with dementia, turn difficult moments into joyful connections.</p>
          <div className="sf-hero-actions">
            <div className="sf-hero-action">
              <Monitor aria-hidden="true" />
              {demoLink("Experience How It Works", "hero_primary")}
              <p>Explore a sample of the app in your browser. No account or payment method required.</p>
            </div>
            <div className="sf-hero-action">
              <Smartphone aria-hidden="true" />
              {trialLink("Start 30-Day Free Trial", "hero_secondary", "outline")}
              <p>Get full access to the mobile app. 30 days free, then $11.99/month.<small>Payment method required. Cancel anytime.</small></p>
            </div>
          </div>
        </div>
        <div className={desktopPlaybackQA ? "sf-hero-media sf-hero-desktop-qa" : "sf-hero-media"}>
          {heroSrc && !videoUnavailable ? (
            <iframe ref={explainerRef} src={heroSrc}
              style={heroSrc === QA_HERO_URL ? { aspectRatio: "16 / 9" } : undefined}
              title="SingFit Caregiver video" allow="autoplay; fullscreen; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
          ) : videoUnavailable ? (
            <>
              {thumbnail}
              <p className="sf-hero-video-status" role="status">
                This video is currently unavailable here.{" "}
                <a href="https://vimeo.com/1251859443" target="_blank" rel="noreferrer">Watch on Vimeo</a>
              </p>
            </>
          ) : (
            <button className="sf-hero-thumbnail" type="button" aria-label="Play SingFit Caregiver video"
              onClick={() => setHeroSrc(window.matchMedia?.("(pointer: coarse)").matches
                ? TOUCH_HERO_URL : DESKTOP_HERO_URL)}>
              {thumbnail}
              <span className="sf-hero-play"><Play aria-hidden="true" fill="currentColor" /></span>
            </button>
          )}
        </div>
      </section>

      {heroSrc === QA_HERO_URL && (
        <aside className="sf-container" aria-label="Vimeo caption diagnostics">
          <strong>Vimeo captions · mobile QA</strong>
          {captionLog.length === 0 && <p>Waiting for Vimeo…</p>}
          <ol>{captionLog.map((line, index) => <li key={index}>{line}</li>)}</ol>
        </aside>
      )}

      {/* 2. Explain the mechanism before asking for payment details. */}
      <section className="sf-section sf-how" id="how-it-works" aria-labelledby="sf-how-title">
        <div className="sf-container">
          <div className="sf-feature-strip" aria-label="Three ways SingFit makes music interactive">
            <div className="sf-feature"><span className="sf-feature-icon"><svg viewBox="0 0 64 64" fill="none" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="var(--sf-mist)"/><path stroke="var(--sf-orange)" d="M27 42V21l18-4v22M27 28l18-4"/><ellipse stroke="var(--sf-orange)" cx="21" cy="43" rx="6" ry="4.5"/><ellipse stroke="var(--sf-orange)" cx="39" cy="40" rx="6" ry="4.5"/><path stroke="var(--sf-teal)" d="M14 24c-2 3-2 7 0 10M9 21c-4 5-4 11 0 16"/></svg></span><h3>Favorite Songs</h3><p>Music you recognize and enjoy together.</p></div>
            <div className="sf-feature"><span className="sf-feature-icon"><svg viewBox="0 0 64 64" fill="none" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="var(--sf-mist)"/><path stroke="var(--sf-teal)" d="M50 37c3-3 4-7 4-11 0-10-9-16-21-16S12 17 12 27c0 6 3 11 8 14l-3 11 13-8c8 1 15-1 20-7Z"/><path stroke="var(--sf-orange)" d="M23 23h20M23 30h15M23 37h10"/></svg></span><h3>Lyric Coach</h3><p>Spoken lyric prompts help your loved one sing with ease.</p></div>
            <div className="sf-feature"><span className="sf-feature-icon"><svg viewBox="0 0 64 64" fill="none" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="var(--sf-mist)"/><path stroke="var(--sf-orange)" d="M32 49 16 33C3 20 21 8 32 21 43 8 61 20 48 33Z"/><path stroke="var(--sf-teal)" d="m26 34 3-3a4 4 0 0 1 6 6l-2 2m5-9-3 3a4 4 0 0 1-6-6l2-2"/></svg></span><h3>Meaningful Moments</h3><p>Conversational prompts keep you connected and on track.</p></div>
          </div>
          <div className="sf-explainer-layout">
            <div className="sf-explainer-copy">
              <p className="sf-eyebrow">Experience SingFit</p>
              <h2 id="sf-how-title">Discover a different way to sing together</h2>
              <p>Choose a goal, explore familiar songs and experience how SingFit's unique Lyric Coach gets everyone singing without needing to read or remember the words.</p>
              <p>Click below to experience a small sample of the SingFit Caregiver app in your browser. When you're ready, start your 30-day free trial.</p>
              {demoLink("Experience How It Works", "how_it_works")}
              <p className="sf-small-note">No account, download or payment method required.</p>
            </div>
            <div className="sf-goal-preview">
              <p className="sf-eyebrow">A Taste of SingFit Caregiver</p>
              <h3>Explore four musical goals</h3>
              <ul>
                {goals.map(([label, Icon]) => (
                  <li key={label}>
                    <span className="sf-goal-icon"><Icon aria-hidden="true" /></span>
                    {label}
                  </li>
                ))}
              </ul>
              <p className="sf-goal-caption">Experience three familiar songs per goal in this browser sample. Discover even more music in the full mobile app.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Present the full product immediately after the interactive sample. */}
      <section className="sf-section sf-full-app" id="pricing" aria-labelledby="sf-pricing-title">
        <div className="sf-container">
          <div className="sf-offer-copy">
            <div className="sf-section-heading">
              <p className="sf-eyebrow">The full SingFit Caregiver app</p>
              <h2 id="sf-pricing-title">Make the most of your 30-day free trial</h2>
              <p>Explore the full SingFit Caregiver app with an extensive library of familiar songs, ready-made and customizable playlists, and tools to help you make singing part of your daily caregiving routine.</p>
            </div>
            <ul className="sf-app-benefits">
              <li><strong>You can start small.</strong> Even one song can help turn things around.</li>
              <li><strong>Try a late-afternoon song break.</strong> A short session before dinner can make the evening routine feel easier.</li>
              <li><strong>Explore the goals</strong> that fit your in-the-moment challenges: Reduce Agitation, Reduce Anxiety, Increase Energy or Promote Relaxation.</li>
              <li><strong>You can also invite family or friends to join in.</strong> Singing is a great way to bring everyone together.</li>
            </ul>
            <div className="sf-integrated-offer">
              <p className="sf-offer-terms"><strong>30 days free</strong>, then $11.99/month. Cancel anytime.</p>
              {trialLink("Start 30-Day Free Trial", "pricing_card")}
              <p className="sf-offer-note">Payment method required. Automatically renews unless canceled.<br />We'll remind you before your trial ends.</p>
            </div>
          </div>
          <div className="sf-product-visual">
            <img className="sf-app-image" src="/asset-03.webp" alt="Genuine SingFit app screens showing music selection and conversation prompts" loading="lazy" />
          </div>
        </div>
      </section>

      {/* 3. Real-life use cases and genuine caregiver evidence. */}
      <section className="sf-section sf-stories" id="stories" aria-labelledby="sf-stories-title">
        <div className="sf-container">
          <div className="sf-proof">
            <div className="sf-proof-copy">
              <p className="sf-eyebrow">Real caregiver experiences</p>
              <h2 id="sf-stories-title">See what connection looks like</h2>
              <p>Watch Laina and her mother share how singing together creates moments of joy and connection.</p>
            </div>
            <div className="sf-testimonial-video" style={posterReady ? { "--sf-testimonial-poster": "url('/caregiver-laina.webp')" } : undefined}>
              <iframe ref={vimeoRef} id="singfit-session-video"
                src="https://player.vimeo.com/video/1194167243?api=1&badge=0&autopause=0&player_id=singfit-session-video&app_id=58479"
                title="Laina shares her experience using SingFit with her mother"
                loading="lazy" referrerPolicy="strict-origin-when-cross-origin"
                allow="fullscreen; picture-in-picture; clipboard-write; encrypted-media"
                allowFullScreen onLoad={registerVimeoListeners} />
            </div>
          </div>
        </div>
      </section>

      <section className="sf-faq-section" id="questions" aria-labelledby="sf-faq-title">
        <div className="sf-container sf-faq-container">
          <h2 id="sf-faq-title">Questions before you begin</h2>
          <div className="sf-faq-list">
            {faqs.map(([question, answer]) => (
              <details key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <aside className="sf-disclaimer" aria-label="Legal disclaimer">
        SingFit Caregiver is designed to support engagement and shared musical experiences. It does not provide medical, therapeutic, or caregiving advice and is not intended to diagnose, treat, cure, or prevent any disease or health condition.
      </aside>
      <footer className="sf-footer">
        <div className="sf-footer-brand">
          <img src="/asset-01.png" alt="SingFit" />
          <span>Caregiver</span>
        </div>
        <p>©2026 Musical Health Technologies. All Rights Reserved.<br />1010 Wilshire Blvd. Los Angeles, CA 90017</p>
        <nav aria-label="Legal links">
          <a href="https://musicismedicine.singfit.com/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>
          <a href="https://musicismedicine.singfit.com/terms" target="_blank" rel="noopener noreferrer">Terms of Service</a>
          <a href="https://musicismedicine.singfit.com/accessibility" target="_blank" rel="noopener noreferrer">Accessibility Statement</a>
        </nav>
        {trialLink("Start 30-Day Free Trial", "footer")}
      </footer>
    </main>
  );
}
