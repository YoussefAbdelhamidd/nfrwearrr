"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import { lookupArabic, shouldKeepLatin } from "./translations";

export type Lang = "en" | "ar";

const STORAGE_KEY = "nfr_lang";
const COOKIE_KEY = "nfr_lang";
const listeners = new Set<() => void>();

function readStoredLang(): Lang {
  if (typeof window === "undefined") return "en";
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "ar" || stored === "en") return stored;
  } catch {
    /* storage blocked */
  }
  const match = document.cookie.match(/(?:^|;\s*)nfr_lang=(en|ar)(?:;|$)/);
  return match?.[1] === "ar" ? "ar" : "en";
}

function applyDocumentLang(lang: Lang) {
  const root = document.documentElement;
  root.lang = lang;
  root.dir = lang === "ar" ? "rtl" : "ltr";
}

function persistLang(lang: Lang) {
  try {
    window.localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* storage blocked */
  }
  document.cookie = `${COOKIE_KEY}=${lang}; path=/; max-age=31536000; samesite=lax`;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/* ------------------------------------------------------------------ */
/* DOM translation layer                                               */
/* English is the source of truth in the markup. In Arabic we swap the  */
/* rendered text/attribute values; in English we restore the originals, */
/* so the English UI is always exactly what the components rendered.    */
/* ------------------------------------------------------------------ */

type TextRecord = { original: string; applied: string };
type AttrRecord = Record<string, { original: string; applied: string }>;

const textRecords = new WeakMap<Text, TextRecord>();
const attrRecords = new WeakMap<Element, AttrRecord>();
const touchedText = new Set<Text>();
const touchedAttrs = new Set<Element>();

const TRANSLATABLE_ATTRS = [
  "placeholder",
  "aria-label",
  "title",
  "alt",
  "aria-placeholder",
  "aria-description",
  "aria-valuetext",
];

const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "TEXTAREA"]);

let currentLang: Lang = "en";
let observer: MutationObserver | null = null;

function isAdminPath() {
  return window.location.pathname === "/admin" || window.location.pathname.startsWith("/admin/");
}

function skipElement(el: Element | null): boolean {
  let node: Element | null = el;
  while (node) {
    if (SKIP_TAGS.has(node.tagName)) return true;
    if (node.hasAttribute("data-no-translate")) return true;
    node = node.parentElement;
  }
  return false;
}

function translateCore(core: string): string | null {
  const hit = lookupArabic(core);
  if (hit !== null && hit !== core) return hit;
  // Currency code anywhere in a short UI string, e.g. "EGP 1,250" or "Price (EGP)".
  if (/\bEGP\b/.test(core)) return core.replace(/\bEGP\b/g, "ج.م");
  return null;
}

/** Translate a rendered string, preserving surrounding whitespace. Returns null if unchanged. */
export function translateString(value: string): string | null {
  const m = value.match(/^(\s*)([\s\S]*?)(\s*)$/);
  if (!m) return null;
  const core = m[2];
  if (!core || !/[A-Za-z]/.test(core)) return null;
  const translated = translateCore(core);
  if (translated === null) return null;
  return m[1] + translated + m[3];
}

function processText(node: Text) {
  const parent = node.parentElement;
  const value = node.nodeValue ?? "";
  const rec = textRecords.get(node);

  if (currentLang === "en") {
    if (rec && value === rec.applied) node.nodeValue = rec.original;
    if (rec) {
      textRecords.delete(node);
      touchedText.delete(node);
    }
    return;
  }

  if (!parent || skipElement(parent)) return;
  if (shouldKeepLatin(parent)) return;

  // If React (or anything else) changed the node since we last wrote it, treat the new value as the English source.
  const original = rec && value === rec.applied ? rec.original : value;
  const translated = translateString(original);
  if (translated === null) {
    if (rec && value !== original) {
      /* already English */
    }
    textRecords.delete(node);
    touchedText.delete(node);
    return;
  }
  textRecords.set(node, { original, applied: translated });
  touchedText.add(node);
  if (value !== translated) node.nodeValue = translated;
}

function processAttrs(el: Element) {
  const rec = attrRecords.get(el) ?? {};

  if (currentLang === "en") {
    for (const attr of Object.keys(rec)) {
      if (el.getAttribute(attr) === rec[attr].applied) el.setAttribute(attr, rec[attr].original);
    }
    attrRecords.delete(el);
    touchedAttrs.delete(el);
    return;
  }

  if (skipElement(el)) return;
  let any = false;
  for (const attr of TRANSLATABLE_ATTRS) {
    if (!el.hasAttribute(attr)) continue;
    if (attr === "alt" && shouldKeepLatin(el)) continue;
    const value = el.getAttribute(attr) ?? "";
    const prev = rec[attr];
    const original = prev && value === prev.applied ? prev.original : value;
    const translated = translateString(original);
    if (translated === null) {
      delete rec[attr];
      continue;
    }
    rec[attr] = { original, applied: translated };
    any = true;
    if (value !== translated) el.setAttribute(attr, translated);
  }
  // Submit/button inputs carry their label in value.
  if (el instanceof HTMLInputElement && (el.type === "submit" || el.type === "button")) {
    const attr = "value";
    const value = el.getAttribute(attr) ?? "";
    const prev = rec[attr];
    const original = prev && value === prev.applied ? prev.original : value;
    const translated = translateString(original);
    if (translated !== null) {
      rec[attr] = { original, applied: translated };
      any = true;
      if (value !== translated) el.setAttribute(attr, translated);
    }
  }
  if (any) {
    attrRecords.set(el, rec);
    touchedAttrs.add(el);
  } else {
    attrRecords.delete(el);
    touchedAttrs.delete(el);
  }
}

function walk(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) {
    processText(root as Text);
    return;
  }
  if (!(root instanceof Element) && !(root instanceof Document) && !(root instanceof DocumentFragment)) return;
  if (root instanceof Element) processAttrs(root);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  let n: Node | null = walker.nextNode();
  while (n) {
    if (n.nodeType === Node.TEXT_NODE) processText(n as Text);
    else if (n instanceof Element) processAttrs(n);
    n = walker.nextNode();
  }
}

function restoreAll() {
  for (const node of touchedText) {
    const rec = textRecords.get(node);
    if (rec && node.nodeValue === rec.applied) node.nodeValue = rec.original;
    textRecords.delete(node);
  }
  touchedText.clear();
  for (const el of touchedAttrs) {
    const rec = attrRecords.get(el);
    if (rec) {
      for (const attr of Object.keys(rec)) {
        if (el.getAttribute(attr) === rec[attr].applied) el.setAttribute(attr, rec[attr].original);
      }
    }
    attrRecords.delete(el);
  }
  touchedAttrs.clear();
}

function runTranslation() {
  if (typeof document === "undefined" || !document.body) return;
  observer?.disconnect();
  if (isAdminPath()) {
    restoreAll();
  } else if (currentLang === "ar") {
    walk(document.body);
    // Document title
    const title = document.title;
    const rec = titleRecord;
    const original = rec && title === rec.applied ? rec.original : title;
    const translated = translateTitle(original);
    titleRecord = translated ? { original, applied: translated } : null;
    if (translated && title !== translated) document.title = translated;
  } else {
    restoreAll();
    if (titleRecord) {
      if (document.title === titleRecord.applied) document.title = titleRecord.original;
      titleRecord = null;
    }
  }
  startObserver();
}

let titleRecord: { original: string; applied: string } | null = null;

function translateTitle(title: string): string | null {
  // Titles look like "Shop · NFR" — translate the page part, keep the brand.
  const parts = title.split(" · ");
  let changed = false;
  const out = parts.map((p) => {
    const t = lookupArabic(p.trim());
    if (t) {
      changed = true;
      return t;
    }
    return p;
  });
  return changed ? out.join(" · ") : null;
}

function startObserver() {
  if (typeof MutationObserver === "undefined" || !document.body) return;
  if (!observer) {
    observer = new MutationObserver((mutations) => {
      if (currentLang !== "ar" || isAdminPath()) {
        // Still restore titles set by Next after navigation when in English.
        if (currentLang === "en") return;
      }
      observer?.disconnect();
      const roots = new Set<Node>();
      for (const m of mutations) {
        if (m.type === "childList") {
          m.addedNodes.forEach((n) => roots.add(n));
          // Text nodes can be split/merged; re-check the parent.
          if (m.target) roots.add(m.target);
        } else if (m.type === "characterData" || m.type === "attributes") {
          roots.add(m.target);
        }
      }
      roots.forEach((r) => {
        if (r.nodeType === Node.ELEMENT_NODE && (r as Element).tagName === "TITLE") return;
        walk(r);
      });
      if (currentLang === "ar") {
        const title = document.title;
        const original = titleRecord && title === titleRecord.applied ? titleRecord.original : title;
        const translated = translateTitle(original);
        titleRecord = translated ? { original, applied: translated } : null;
        if (translated && title !== translated) document.title = translated;
      }
      startObserver();
    });
  }
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: [...TRANSLATABLE_ATTRS, "value"],
  });
  const head = document.head;
  if (head) observer.observe(head, { childList: true, subtree: true, characterData: true });
}

function setLangGlobal(lang: Lang) {
  currentLang = lang;
  applyDocumentLang(lang);
  persistLang(lang);
  runTranslation();
  listeners.forEach((l) => l());
}

type I18nValue = {
  lang: Lang;
  dir: "ltr" | "rtl";
  isArabic: boolean;
  setLang: (lang: Lang) => void;
  toggle: () => void;
  /** Translate an English string (for values computed in JS). */
  t: (text: string) => string;
};

const I18nContext = createContext<I18nValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore<Lang>(subscribe, readStoredLang, () => "en");

  useEffect(() => {
    currentLang = lang;
    applyDocumentLang(lang);
    // Wait until streamed Suspense boundaries have hydrated before touching text
    // nodes, otherwise React reports a hydration mismatch and re-renders.
    let cancelled = false;
    const start = () => {
      if (cancelled) return;
      window.setTimeout(() => {
        if (!cancelled) runTranslation();
      }, 500);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", start);
    };
  }, [lang]);

  const setLang = useCallback((next: Lang) => setLangGlobal(next), []);
  const toggle = useCallback(() => setLangGlobal(readStoredLang() === "ar" ? "en" : "ar"), []);
  const t = useCallback(
    (text: string) => (lang === "ar" ? (translateString(text) ?? text) : text),
    [lang],
  );

  const value = useMemo<I18nValue>(
    () => ({ lang, dir: lang === "ar" ? "rtl" : "ltr", isArabic: lang === "ar", setLang, toggle, t }),
    [lang, setLang, toggle, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    return {
      lang: "en",
      dir: "ltr",
      isArabic: false,
      setLang: () => {},
      toggle: () => {},
      t: (s) => s,
    };
  }
  return ctx;
}
