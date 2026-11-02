"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { GalleryItem, SiteSettings } from "@/lib/site-types";
import { AdsLandingPageView } from "./AdsLandingPageView";
import { FacebookAssessmentSessionProvider } from "./FacebookAssessmentSession";
import styles from "./FacebookLanguageSwitcher.module.css";

const TraditionalLanding = dynamic(() => import("./FacebookLanguagePreview").then(module => module.FacebookLanguagePreview));
type Locale = "en" | "zh-Hant";

export function FacebookLocalizedLanding({ initialLocale, settings, galleryItems }: { initialLocale: Locale; settings: SiteSettings; galleryItems: GalleryItem[] }) {
  const [locale, setLocale] = useState<Locale>(initialLocale);

  useEffect(() => {
    const previous = document.documentElement.lang;
    document.documentElement.lang = locale;
    return () => { document.documentElement.lang = previous; };
  }, [locale]);

  useEffect(() => {
    const handleHistory = () => setLocale(new URL(location.href).searchParams.get("lang") === "zh-Hant" ? "zh-Hant" : "en");
    window.addEventListener("popstate", handleHistory);
    return () => window.removeEventListener("popstate", handleHistory);
  }, []);

  function changeLanguage(next: Locale) {
    if (next === locale) return;
    const url = new URL(location.href);
    if (next === "en") url.searchParams.delete("lang");
    else url.searchParams.set("lang", next);
    // Preserve campaign attribution and anchors. Direct visits without lang always use English.
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
    setLocale(next);
  }

  const languageControl = <div className={styles.switcher} role="group" aria-label="Page language / 網頁語言">
    <button type="button" lang="en" aria-pressed={locale === "en"} onClick={() => changeLanguage("en")}>English</button>
    <button type="button" lang="zh-Hant" aria-pressed={locale === "zh-Hant"} onClick={() => changeLanguage("zh-Hant")}>繁體中文</button>
  </div>;

  return <FacebookAssessmentSessionProvider><div lang={locale}>
    {locale === "en" ? <AdsLandingPageView variant="facebook" settings={settings} galleryItems={galleryItems} facebookReferencePreview facebookLanguageControl={languageControl} /> : <TraditionalLanding initialLocale="zh-Hant" live onLocaleChange={changeLanguage} />}
  </div></FacebookAssessmentSessionProvider>;
}
