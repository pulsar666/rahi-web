"use client";

import { useEffect } from "react";

/**
 * Tells Google Play where an install came from.
 *
 * A visitor who arrives through a tagged link (the Instagram bio link is
 * `https://drivewithrahi.com/?utm_source=instagram&utm_medium=bio`) gets that
 * tag passed on to every "Get it on Google Play" link as Play's own
 * `referrer` parameter, so Play Console's store-performance report can count
 * store installs per source. A visitor without a tag is marked as coming from
 * the website.
 *
 * Privacy: no cookie, no network call, nothing about the visitor. The tag is
 * kept only in this tab (sessionStorage), so it survives moving to /about,
 * and only the four utm_* words travel, restricted to plain characters.
 *
 * Renders nothing; it rewrites hrefs after hydration (and when the phone menu
 * mounts new links), so the page looks exactly the same.
 */
const KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"] as const;
const SAFE = /^[A-Za-z0-9_.-]{1,40}$/;
const STORE = "play.google.com/store/apps/details";

export default function StoreReferrer() {
  useEffect(() => {
    let ref = "";
    try {
      const q = new URLSearchParams(window.location.search);
      const tag = KEYS.filter((k) => SAFE.test(q.get(k) ?? "")).map((k) => `${k}=${q.get(k)}`);
      if (tag.length) window.sessionStorage.setItem("rahi_ref", tag.join("&"));
      ref = window.sessionStorage.getItem("rahi_ref") ?? "";
    } catch {
      /* storage blocked: fall through to the website tag */
    }
    if (!ref) ref = "utm_source=drivewithrahi&utm_medium=website";
    const apply = () =>
      document.querySelectorAll<HTMLAnchorElement>(`a[href*="${STORE}"]`).forEach((a) => {
        if (!a.href.includes("referrer=")) a.href += `&referrer=${encodeURIComponent(ref)}`;
      });
    apply();
    const watch = new MutationObserver(apply);
    watch.observe(document.body, { childList: true, subtree: true });
    return () => watch.disconnect();
  }, []);
  return null;
}
