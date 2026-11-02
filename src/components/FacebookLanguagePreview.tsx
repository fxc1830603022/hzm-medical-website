"use client";

import Image from "next/image";
import { ArrowRight, Camera, Check, ChevronDown, Globe2, Layers3, LockKeyhole, MapPin, MessageCircle, Plane, ShieldCheck, Stethoscope, UserRoundCheck, X } from "lucide-react";
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { FacebookTraditionalAssessmentForm } from "./FacebookTraditionalAssessmentForm";
import { TrackedWhatsAppLink } from "./TrackedWhatsAppLink";
import { FacebookCaseCollection } from "./FacebookCaseCollection";
import { WeChatBrandIcon } from "./FacebookWeChatContact";
import { validateFacebookAssessment } from "@/lib/facebook-assessment";
import { facebookAdsWhatsAppNumber, facebookAdsWhatsAppDisplayNumber } from "@/lib/facebook-ads";
import styles from "./FacebookLanguagePreview.module.css";

type Locale = "en" | "zh-Hant";
const concernValues = ["Midface", "Jawline", "Neck", "Eye Area", "Overall Aging"];
const concernLabels = ["中臉與面頰", "下顎線", "頸部", "眼周", "整體老化"];
const countries = [["China", "中國大陸"], ["Hong Kong SAR China", "香港"], ["Taiwan", "台灣"], ["Macao SAR China", "澳門"], ["Malaysia", "馬來西亞"], ["Singapore", "新加坡"], ["United States", "美國"], ["Canada", "加拿大"], ["Australia", "澳洲"], ["United Kingdom", "英國"], ["Japan", "日本"], ["Other", "其他國家／地區"]];
const photoGuide = [
  ["Front", "正面", "/images/international-photo-guide-01.webp"],
  ["Side", "側面", "/images/international-photo-guide-03.webp"],
  ["45-degree", "45 度側面", "/images/international-photo-guide-04.webp"],
  ["Smile", "微笑", "/images/international-photo-guide-05.webp"],
  ["Neck", "頸部", "/images/international-photo-guide-07.webp"]
];
const landmarks = [[37.5, 40], [41.6, 44.3], [52, 67], [68.7, 35], [64.5, 51], [64.5, 57.5]];

export function FacebookLanguagePreview({ initialLocale, live = false, onLocaleChange }: { initialLocale: Locale; live?: boolean; onLocaleChange?: (locale: Locale) => void }) {
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [formMessage, setFormMessage] = useState<"" | "preview" | "contact" | "concerns" | "invalid">("");
  const [expandedImage, setExpandedImage] = useState<"" | "wechat">("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const feedbackRef = useRef<HTMLParagraphElement>(null);
  const zh = locale === "zh-Hant";
  const t = (en: string, tc: string) => zh ? tc : en;
  const whatsappUrl = `https://wa.me/${facebookAdsWhatsAppNumber.replace(/\D/g, "")}?text=${encodeURIComponent(t("Hello, I would like to learn about Dr. Xiao’s private facial assessment.", "你好，我想了解肖醫師的私人面部評估。"))}`;

  useEffect(() => {
    if (live) return;
    const original = document.documentElement.lang;
    document.documentElement.lang = locale;
    return () => { document.documentElement.lang = original; };
  }, [locale, live]);

  useEffect(() => {
    // A horizontal hidden overflow on body would become the sticky header's scroll container.
    const html = document.documentElement;
    const body = document.body;
    const original = { htmlX: html.style.overflowX, bodyX: body.style.overflowX, behavior: html.style.scrollBehavior };
    html.style.overflowX = "clip";
    body.style.overflowX = "clip";
    html.style.scrollBehavior = "auto";
    return () => {
      html.style.overflowX = original.htmlX;
      body.style.overflowX = original.bodyX;
      html.style.scrollBehavior = original.behavior;
    };
  }, []);

  useEffect(() => {
    if (live) return;
    const handleHistory = () => setLocale(new URL(location.href).searchParams.get("lang") === "en" ? "en" : "zh-Hant");
    window.addEventListener("popstate", handleHistory);
    return () => window.removeEventListener("popstate", handleHistory);
  }, [live]);

  useEffect(() => {
    if (!expandedImage) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.showModal();
    return () => { dialogRef.current?.close(); document.body.style.overflow = previous; };
  }, [expandedImage]);

  useEffect(() => { if (formMessage) feedbackRef.current?.focus(); }, [formMessage]);

  function changeLanguage(next: Locale) {
    if (onLocaleChange) { onLocaleChange(next); return; }
    setLocale(next);
    const url = new URL(location.href);
    url.searchParams.set("lang", next);
    history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }

  function previewSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!data.getAll("facialConcerns").length) { setFormMessage("concerns"); return; }
    if (!data.get("email") && !data.get("whatsapp")) { setFormMessage("contact"); return; }
    const validation = validateFacebookAssessment({
      name: data.get("name"), countryRegion: data.get("countryRegion"), ageGroup: data.get("ageGroup"),
      treatmentTimeline: data.get("treatmentTimeline"), email: data.get("email"), whatsapp: data.get("whatsapp"),
      facialConcerns: data.getAll("facialConcerns"), additionalNotes: data.get("additionalNotes"), consent: data.get("consent") === "on"
    });
    setFormMessage(validation.ok ? "preview" : "invalid");
  }

  const primary = (label?: string) => <a href="#private-assessment" className={styles.primary}><MessageCircle aria-hidden="true" /><span>{label || t("Start My Private Assessment", "開始我的私人評估")}</span><ArrowRight aria-hidden="true" /></a>;
  const eyebrow = (en: string, tc: string) => <p className={styles.eyebrow}>{t(en, tc)}</p>;
  const heading = (en: string, tc: string) => <h2 className={styles.sectionTitle}>{t(en, tc)}</h2>;
  const journey = [
    { icon: Camera, title: t("Online assessment", "線上初步評估"), text: t("Share photos and key concerns privately.", "私下提供照片與主要關注部位，了解初步評估方向。") },
    { icon: Plane, title: t("Travel planning", "赴滬行程規劃"), text: t("Discuss consultation timing before your visit.", "出發前討論面診時間與行程安排。") },
    { icon: Stethoscope, title: t("Shanghai consultation", "上海醫師面診"), text: t("Meet Dr. Xiao and confirm your personalized plan.", "由肖醫師面診，確認適合你的個人化方案。") },
    { icon: ShieldCheck, title: t("Recovery support", "恢復與回診支援"), text: t("Receive guidance for early recovery and follow-up.", "提供早期恢復指引與回診安排協助。") }
  ];
  const patterns = [
    ["Cheek support", "面頰支撐", "Changes in cheek support may make the midface look flatter or less lifted.", "面頰容積與支撐的變化，可能讓中臉顯得較扁平或下移。"],
    ["Nasolabial folds", "法令紋", "Creases from the nose toward the mouth corners may become more visible when smiling.", "從鼻翼延伸至嘴角附近的摺痕，微笑時可能更明顯。"],
    ["Neck skin & contour", "頸部肌膚與輪廓", "Skin creases and laxity below the chin are assessed separately from the jawline.", "下巴下方的皮膚紋理與鬆弛，會與下顎線分開評估。"],
    ["Crow’s feet", "魚尾紋", "Fine lines at the outer corners of the eyes often become clearer when smiling.", "眼尾細紋通常在微笑時更為明顯。"],
    ["Marionette lines", "木偶紋", "Lines below the mouth corners extend toward the chin, apart from nasolabial folds.", "由嘴角下方向下巴延伸的紋路，與法令紋屬不同區域。"],
    ["Jawline definition", "下顎線清晰度", "The lower jaw border is reviewed for contour changes near the chin and cheek.", "觀察下巴與下臉附近的輪廓，評估下顎邊界的變化。"]
  ];
  const faqs = [
    ["Is the 9D Facelift the same as a thread lift?", "9D 拉提和埋線拉提一樣嗎？", "No. 9D is Dr. Xiao’s personalized surgical planning approach across facial regions and tissue layers. The appropriate technique is confirmed through medical assessment.", "不一樣。9D 是肖醫師依不同面部區域與組織層次進行的個人化手術規劃。實際採用的技術，需經醫療評估後確認。"],
    ["Who may be suitable for a 9D Facelift?", "哪些人可以考慮 9D 拉提？", "Concerns may include cheek descent, deepened folds, jowls, loss of jawline definition or neck laxity. Suitability depends on anatomy, skin quality, medical history and in-person evaluation.", "若關注面頰下移、摺痕加深、下臉鬆弛、下顎線或頸部輪廓變化，可先諮詢。是否適合仍取決於面部結構、皮膚狀態、病史與面診評估。"],
    ["Will I look pulled or different?", "會不會看起來緊繃，或不像自己？", "The planning goal is to restore support while preserving recognizable features and natural expression. Every plan is individual; a specific result cannot be guaranteed.", "規劃目標是在改善支撐的同時，保留個人特徵與自然表情。每個人的條件與反應不同，無法保證特定外觀或效果。"],
    ["Can I start before traveling to Shanghai?", "前往上海之前，可以先做評估嗎？", "Yes. Share front, side, 45-degree, smile and neck photos along with your age, concerns and previous treatments. Final recommendations require an in-person consultation.", "可以。先提供正面、側面、45 度側面、微笑及頸部照片，並說明年齡、主要關注與過往療程。最終建議仍需經醫師面診確認。"],
    ["What should I expect during recovery?", "恢復期需要注意什麼？", "Recovery depends on the procedure and the individual. Swelling, bruising, tightness, temporary numbness and activity restrictions may occur. Discuss your recovery and follow-up plan with the doctor.", "恢復情況因手術與個人條件而異，可能出現腫脹、瘀青、緊繃、暫時麻木或活動限制。具體恢復與回診安排需與醫師討論。"],
    ["How long should I stay in Shanghai?", "需要在上海停留多久？", "The recommended stay depends on the treatment plan, recovery progress and follow-up schedule. The team can discuss an initial itinerary after reviewing your case.", "建議停留時間會依療程、恢復進度與回診需求調整。團隊可在了解你的情況後，協助討論初步行程。"]
  ];

  return (
    <div className={styles.preview} lang={locale} data-language-preview>
      <header className={styles.topbar}>
        <a className={styles.brand} href="#facebook-hero" aria-label={t("Dr. Xiao — back to top", "肖醫師・回到頁首")}><strong>DR. XIAO</strong><span>{t("9D LIFTING SYSTEM · SHANGHAI", "9D 拉提系統・上海")}</span></a>
        <nav className={styles.topnav} aria-label={t("Page navigation", "頁面導覽")}><a href="#real-results">{t("Comparisons", "對比圖集")}</a><a href="#patient-journey">{t("Your journey", "就診流程")}</a></nav>
        <div className={styles.language} role="group" aria-label="語言 / Language"><Globe2 aria-hidden="true" /><button type="button" lang="en" aria-pressed={!zh} onClick={() => changeLanguage("en")}>English</button><span aria-hidden="true" /><button type="button" lang="zh-Hant" aria-pressed={zh} onClick={() => changeLanguage("zh-Hant")}>繁體中文</button></div>
      </header>

      <main>
        <section id="facebook-hero" className={styles.hero}>
          <div className={`${styles.container} ${styles.heroGrid}`}>
            <div className={styles.heroCopy}>
              {eyebrow("9D FACELIFT · DR. XIAO · SHANGHAI", "9D 面部拉提・肖醫師・上海")}
              <h1 className={styles.heroTitle}>{t("A More Defined", "輪廓更清晰，")}<br className={styles.englishBreak} />{t(" Jawline.", "")}<span>{t("Still Naturally You.", "自然，依然是你。")}</span></h1>
              <p className={styles.heroDescription}>{t("Explore a personalized approach to lower-face and neck rejuvenation with Dr. Xiao in Shanghai—planned around your facial anatomy and goals.", "從下臉到頸部輪廓，與上海肖醫師一起探索適合自己的年輕化方向。以你的面部結構與期望為起點，規劃個人化方案。")}</p>
              <div className={styles.shortRule} />
              <div className={styles.heroServices}>{[[UserRoundCheck, t("Personalized planning", "個人化規劃")], [MapPin, t("Shanghai consultation", "上海醫師面診")], [Globe2, t("International patient support", "國際患者支援")]].map(([Icon, label], index) => { const ServiceIcon = Icon as typeof UserRoundCheck; return <div key={index}><ServiceIcon aria-hidden="true" /><span>{label as string}</span></div>; })}</div>
              <div className={styles.heroActions}>{primary()}<a href="#real-results" className={styles.textLink}>{t("View the comparisons", "瀏覽對比圖集")}<ArrowRight aria-hidden="true" /></a></div>
              <p className={styles.hint}>{t("Start with your concerns. Our team will guide you through the next steps.", "先說說你的關注，讓我們陪你釐清下一步。")}</p>
              <button type="button" className={styles.wechatLink} onClick={() => setExpandedImage("wechat")}><WeChatBrandIcon /><span>{t("Prefer WeChat? Connect with our team", "習慣使用微信？聯絡我們的團隊")}</span></button>
            </div>
            <figure className={styles.heroPortrait}>
              <Image src="/images/facebook-ads-hero-dr-xiao-portrait.webp" alt={t("Dr. Xiao Zhongye in a white coat", "肖忠業醫師白袍肖像")} fill priority quality={92} sizes="(min-width: 1100px) 480px, (min-width: 700px) 42vw, 90vw" />
              <figcaption><strong>{t("DR. XIAO ZHONGYE", "肖忠業 醫師")}</strong><span>{t("9D Lifting System · Shanghai", "9D 拉提系統・上海")}</span></figcaption>
            </figure>
          </div>
        </section>

        <section className={styles.trustbar}><div className={styles.container}>{[["27+", t("Years of experience", "年臨床經驗")], ["9D", t("Lifting system", "拉提系統")], [t("Global", "國際"), t("Patient support", "患者服務支援")], [t("Doctor", "醫師"), t("Led assessment", "親自評估規劃")]].map(([value, label]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div></section>

        <Section className={styles.white}>
          <div className={styles.videoIntro}>
            <video controls playsInline preload="none" poster="/videos/dr-xiao-9d-methodology-poster.jpg" aria-label={t("9D method introduction video", "9D 方法介紹影片")}><source src="/videos/dr-xiao-9d-methodology-mobile-v2.mp4" type="video/mp4" /></video>
            <div>{eyebrow("AFTER THE VIDEO, YOUR NEXT STEP", "看過影片之後，從了解自己開始")}{heading("Understand what your face actually needs.", "先了解你的面部，\n再決定適合的方向。")}
              <p className={styles.body}>{t("Every face ages differently. A private photo assessment helps review structure, expression and suitability before choosing a plan.", "每張臉的老化方式都不同。透過私人照片評估，先了解面部結構、表情與適合度，再討論下一步。")}</p>
              <div className={styles.chips}>{[t("Facial structure", "面部結構"), t("Natural expression", "自然表情"), t("Personalized planning", "個人化規劃")].map(item => <span key={item}><Check aria-hidden="true" />{item}</span>)}</div>{primary(t("Explore my assessment", "了解我的評估方向"))}
            </div>
          </div>
        </Section>

        <Section id="facial-aging-patterns">
          <div className={styles.centered}>{eyebrow("FACIAL AGING PATTERNS", "面部老化的常見表現")}{heading("Where facial aging often becomes visible", "你在意的變化，\n可能從這些部位開始。")}
            <p className={styles.body}>{t("Dr. Xiao reviews cheek support, expression lines, the jawline and neck together before recommending a treatment direction.", "肖醫師會綜合觀察面頰支撐、表情紋路、下顎線與頸部輪廓，再討論適合的處理方向。")}</p>
          </div>
          <div className={styles.agingGrid}>
            <div className={styles.patternList}>{patterns.slice(0, 3).map((p, i) => <Pattern key={i} number={i + 1} title={t(p[0], p[1])} text={t(p[2], p[3])} />)}</div>
            <figure className={styles.agingPortrait}><Image src="/images/facebook-facial-assessment-portrait-20261020.webp" alt={t("Facial assessment areas on a smiling portrait", "微笑肖像與面部評估區域示意")} fill sizes="(max-width: 700px) 90vw, 390px" />{landmarks.map(([left, top], i) => <span key={i} className={styles.landmark} style={{ left: `${left}%`, top: `${top}%` }}>{i + 1}</span>)}</figure>
            <div className={styles.patternList}>{patterns.slice(3).map((p, i) => <Pattern key={i} number={i + 4} title={t(p[0], p[1])} text={t(p[2], p[3])} />)}</div>
          </div>
          <p className={styles.footnote}>{t("Smiling can accentuate facial lines. This illustration is educational and is not a medical diagnosis.", "微笑可能讓部分紋路更明顯，評估時也會觀察放鬆表情。本圖僅作部位說明，並非醫療診斷。")}</p>
        </Section>

        <Section className={styles.white}><div className={styles.split}>
          <figure className={styles.methodPhoto}><Image src="/images/facebook-9d-method-case-20261013.webp" alt={t("Original 9D facial rejuvenation comparison", "9D 面部年輕化原始對比照片")} fill sizes="(max-width: 700px) 90vw, 550px" className={styles.contain} /></figure>
          <div>{eyebrow("WHAT IS 9D FACELIFT?", "什麼是 9D 面部拉提？")}{heading("Multi-layer planning. Your natural identity.", "多層次規劃，\n保留你的自然神韻。")}<p className={styles.body}>{t("9D is Dr. Xiao’s personalized, doctor-led approach to facial rejuvenation. The plan considers different facial regions and tissue layers, with the technique confirmed after medical assessment.", "9D 是由肖醫師主導的個人化面部年輕化規劃，綜合考慮不同面部區域與組織層次。是否需要深層結構支撐及採用何種方式，需經醫療評估後確認。")}</p>
            <div className={styles.detailLine}><Layers3 aria-hidden="true" /><div><h3>{t("Not a thread lift", "與埋線拉提不同")}</h3><p>{t("The approach and appropriate tissue layers depend on your anatomy and treatment goals.", "評估範圍、組織層次與處理方式，會依你的面部結構與期望調整。")}</p></div></div>{primary()}
          </div>
        </div></Section>

        <FacebookCaseCollection locale={locale} />

        <Section className={styles.white}><div className={styles.split}>
          <div>{eyebrow("DOCTOR-LED PLANNING", "由醫師主導的個人化規劃")}{heading("Why patients choose Dr. Xiao", "從醫師評估開始，\n找到適合自己的方式。")}
            <p className={styles.body}>{t("A natural-looking result begins with an individual assessment of structure, aging pattern and expression.", "以自然外觀為目標的規劃，從了解面部結構、老化表現與個人神情開始。")}</p>
            <div className={styles.pointList}>{[[t("Founder of the 9D Lifting System", "9D 拉提系統創始人"), t("A planning approach centered on facial anatomy and natural expression.", "以面部結構與自然表情為核心的規劃理念。")], [t("Doctor-led assessment", "醫師親自評估"), t("Treatment direction follows an individual medical review.", "透過個別醫療評估，確認處理方向。")], [t("International patient support", "國際患者支援"), t("Guidance for consultation, travel timing and recovery in Shanghai.", "協助面診、赴滬時程與恢復期間的安排。")]].map(([title, body]) => <div key={title}><ShieldCheck aria-hidden="true" /><div><h3>{title}</h3><p>{body}</p></div></div>)}</div>
          </div><figure className={styles.doctorPortrait}><Image src="/images/facebook-ads-hero-dr-xiao-portrait.webp" alt={t("Dr. Xiao Zhongye", "肖忠業醫師")} fill sizes="(max-width: 700px) 90vw, 440px" /><figcaption>{t("DR. XIAO ZHONGYE · SHANGHAI", "肖忠業 醫師・上海")}</figcaption></figure>
        </div></Section>

        <Section className={styles.hospital}>{eyebrow("YOUR CARE IN SHANGHAI", "在上海，安心展開你的旅程")}{heading("Where your 9D journey becomes real.", "從面診到恢復，\n在專業環境中獲得照護。")}
          <p className={styles.body}>{t("Shanghai Shengya Medical Beauty Hospital provides the setting for consultation, treatment planning and recovery care in Shanghai.", "上海聖婭醫療美容醫院提供面診、療程規劃與恢復照護的醫療環境，讓每個階段的安排更清楚。")}</p>
          <video className={styles.hospitalVideo} controls playsInline preload="none" poster="/images/shengya-hospital-trust-poster.webp" aria-label={t("Hospital environment video", "醫院環境影片")}><source src="/videos/shengya-hospital-trust.mp4" type="video/mp4" /></video>
          <div className={styles.threeColumns}>{[t("Professional medical environment", "專業醫療環境"), t("Doctor-led care", "醫師主導照護"), t("International patient support", "國際患者支援")].map((item, i) => <div key={item}><span className={styles.number}>0{i + 1}</span><h3>{item}</h3></div>)}</div>
        </Section>

        <Section>{eyebrow("REAL MOMENTS OF CARE", "真實照護的每個片刻")}{heading("Doctor-led care, seen up close.", "從初次見面，\n到每一次關心。")}
          <p className={styles.body}>{t("From consultation and planning to follow-up, care continues through the patient journey.", "從私人諮詢與規劃，到恢復追蹤，讓照護延續在就診旅程的每個階段。")}</p>
          <div className={styles.careGrid}>{[["/images/facebook-care-real-moments-main.webp", t("Personal care in Shanghai", "在上海，感受親切照護")], ["/images/facebook-care-consultation.webp", t("Private consultation", "私人面診")], ["/images/facebook-care-recovery-checkin.webp", t("Recovery check-in", "恢復關懷")]].map(([src, label]) => <figure key={src}><Image src={src} alt={label} fill sizes="(max-width: 700px) 90vw, 600px" /><figcaption>{label}</figcaption></figure>)}</div>
        </Section>

        <Section id="patient-journey" className={styles.white}><div className={styles.split}><div>{eyebrow("INTERNATIONAL PATIENT JOURNEY", "國際患者就診流程")}{heading("From online assessment to Shanghai visit.", "從線上了解，\n到上海面診。")}
          <p className={styles.body}>{t("Online assessment, travel planning and recovery guidance help make your next step more organized.", "透過線上評估、行程討論與恢復支援，讓前往上海的每一步更有方向。")}</p>
          <div className={styles.journeyGrid}>{journey.map(({ icon: Icon, title, text }) => <article key={title}><Icon aria-hidden="true" /><h3>{title}</h3><p>{text}</p></article>)}</div>
        </div><figure className={styles.consultationPhoto}><Image src="/images/facebook-in-person-consultation.webp" alt={t("Dr. Xiao reviewing a patient in consultation", "肖醫師於面診時進行面部評估")} fill sizes="(max-width: 700px) 90vw, 580px" /></figure></div></Section>

        <Section><div className={styles.centered}>{eyebrow("FIND YOUR DIRECTION", "先評估，再了解適合的方向")}{heading("Which plan may fit you?", "哪一種方向，\n更適合現在的你？")}<p className={styles.body}>{t("Your anatomy and concerns guide the discussion. A photo review is the first step.", "讓面部條件與你的關注，成為討論的起點。先做照片初步評估，再由醫師面診確認。")}</p></div>
          <div className={styles.planGrid}>{[[t("9D Facelift", "9D 面部拉提"), t("Discuss early lower-face heaviness, folds and changes in the jawline.", "討論早期下臉鬆弛、摺痕與下顎線變化。")], [t("Not sure where to start?", "還不確定如何選擇？"), t("Share your concerns and photos before choosing a treatment direction.", "先分享關注部位與照片，讓評估帶你找到方向。")], [t("9D Deep Plane Facelift", "9D 深層面部拉提"), t("Discuss more pronounced descent and neck laxity with the doctor.", "若有較明顯的組織下移或頸部鬆弛，可與醫師討論深層處理方式。")]].map(([title, text], i) => <article key={title} className={i === 1 ? styles.featuredPlan : ""}><span className={styles.number}>0{i + 1}</span><h3>{title}</h3><p>{text}</p>{i === 1 ? <a href="#private-assessment" className={styles.textLink}>{t("Start with an assessment", "從私人評估開始")}<ArrowRight aria-hidden="true" /></a> : null}</article>)}</div>
        </Section>

        <Section className={styles.white}><div className={styles.centered}>{eyebrow("PRIVATE PHOTO REVIEW", "照片評估，讓下一步更清楚")}{heading("What happens after you share your photos?", "提供照片後，\n接下來會怎麼進行？")}</div>
          <div className={styles.threeColumns}>{[[t("Private photo review", "私人照片初評"), t("Share your age, concerns and previous treatments for initial guidance.", "提供年齡、關注部位與過往療程，協助初步了解你的情況。")], [t("Discuss a plan direction", "討論初步方向"), t("Understand which approach or consultation may be appropriate.", "了解可能適合討論的方式，以及是否需要進一步面診。")], [t("Plan your next step", "安排下一步"), t("Discuss consultation timing, travel and in-person evaluation.", "討論面診時間、行程與醫師現場評估安排。")]].map(([title, text], i) => <article key={title}><span className={styles.number}>0{i + 1}</span><h3>{title}</h3><p>{text}</p></article>)}</div>
          <div className={styles.photoGuideHeader}>{eyebrow("PHOTO ASSESSMENT GUIDE", "私人評估拍照指引")}<p className={styles.body}>{t("Include these five views, plus your age, country, main concerns and previous treatments.", "請準備以下五種角度的照片，並附上年齡、所在地、主要關注及過往療程。")}</p></div>
          <div className={styles.photoGuide}>{photoGuide.map(([en, tc, src]) => <figure key={src}><div><Image src={src} alt={t(`${en} assessment example`, `${tc}評估照片示意`)} fill sizes="(max-width: 700px) 42vw, 240px" /></div><figcaption>{t(en, tc)}</figcaption></figure>)}</div>
        </Section>

        <Section id="questions"><div className={styles.faqGrid}><div>{eyebrow("FREQUENTLY ASKED QUESTIONS", "評估之前，你可能想了解")}{heading("Questions before your private assessment.", "讓你的疑問，\n都被好好回應。")}<p className={styles.body}>{t("About suitability, planning, recovery and your visit to Shanghai.", "關於適合度、方案規劃、恢復與赴滬安排，先從這裡了解。")}</p></div><div>{faqs.map(([enQ, tcQ, enA, tcA], i) => <details key={enQ} className={styles.faq}><summary><span className={styles.number}>0{i + 1}</span><span>{t(enQ, tcQ)}</span><ChevronDown aria-hidden="true" /></summary><p>{t(enA, tcA)}</p></details>)}</div></div></Section>

        <Section id="private-assessment" className={styles.assessmentSection}><div className={styles.assessmentGrid}><div>{eyebrow("PRIVATE ONLINE ASSESSMENT", "私人線上初步評估")}{heading("Your next step, made personal.", "你的下一步，\n從專屬評估開始。")}
          <p className={styles.body}>{t("Speak with our team or share a few details for a private assessment with Dr. Xiao.", "聯絡我們的團隊，或留下幾項基本資料，開始與肖醫師的私人初步評估。")}</p>
          <TrackedWhatsAppLink href={whatsappUrl} placement="final" label="Traditional private assessment" className={styles.primary}><MessageCircle aria-hidden="true" /><span>{t("Chat on WhatsApp", "透過 WhatsApp 諮詢")}</span><ArrowRight aria-hidden="true" /></TrackedWhatsAppLink><p className={styles.hint}>{facebookAdsWhatsAppDisplayNumber}</p>
          <button type="button" className={styles.secondary} onClick={() => setExpandedImage("wechat")}><WeChatBrandIcon />{t("Connect on WeChat", "透過微信聯絡")}<ArrowRight aria-hidden="true" /></button><p className={styles.hint}>{t("WeChat ID", "微信號")}：Hzm69968</p>
          <ol className={styles.assessmentSteps}>{[t("Share your concerns", "分享你的關注"), t("Receive a private review", "獲得私人初步評估"), t("Discuss your next step", "討論下一步安排")].map((step, i) => <li key={step}><span>0{i + 1}</span>{step}</li>)}</ol>
          <p className={styles.privateNote}><LockKeyhole aria-hidden="true" />{t("Your details stay private.", "你的資料將受到私隱保護。")}</p>
        </div>
          <div>{live ? <FacebookTraditionalAssessmentForm /> : (<form id="preview-form" className={styles.form} onSubmit={previewSubmit}>
            <h3>{t("Request a Private Assessment", "申請私人初步評估")}</h3><p className={styles.formIntro}>{t("A few details help us understand your needs.", "幾項基本資料，讓我們更了解你的需要。")}</p><p className={styles.requiredNote}>{t("Fields marked * are required", "標有 * 的項目為必填")}</p>
            <div className={styles.formRow}><label>{t("Full Name", "姓名")} <b>*</b><input name="name" required maxLength={120} autoComplete="name" placeholder={t("Your name", "請輸入你的姓名")} /></label><label>{t("Country / Region", "國家／地區")} <b>*</b><select name="countryRegion" required defaultValue=""><option value="" disabled>{t("Select country / region", "請選擇國家或地區")}</option>{countries.map(([en, tc]) => <option key={en} value={en}>{t(en, tc)}</option>)}</select></label></div>
            <div className={styles.formRow}><label>{t("Age Range", "年齡範圍")} <b>*</b><select name="ageGroup" required defaultValue=""><option value="" disabled>{t("Select age range", "請選擇年齡範圍")}</option>{["18-29", "30-39", "40-49", "50-59", "60-69", "70+"].map(age => <option key={age} value={age}>{zh ? age === "70+" ? "70 歲或以上" : `${age.replace("-", "–")} 歲` : age}</option>)}</select></label><label>{t("Treatment Timeline", "預計諮詢／療程時間")}<select name="treatmentTimeline" defaultValue="Just exploring">{[["Just exploring", "先了解看看"], ["Within 1-3 months", "1–3 個月內"], ["Within 3-6 months", "3–6 個月內"], ["Within 6-12 months", "6–12 個月內"]].map(([en, tc]) => <option key={en} value={en}>{t(en, tc)}</option>)}</select></label></div>
            <fieldset><legend>{t("How can we reach you?", "方便以什麼方式聯絡你？")} <b>*</b></legend><div className={styles.formRow}><label>WhatsApp<input type="tel" name="whatsapp" maxLength={40} autoComplete="tel" placeholder={t("+ Country code and number", "+ 國際區號及電話號碼")} /></label><label>{t("Email", "電子郵件")}<input type="email" name="email" maxLength={254} autoComplete="email" placeholder="you@example.com" /></label></div><p className={styles.hint}>{t("Please provide WhatsApp or email.", "WhatsApp 或電子郵件，擇一填寫即可。")}</p></fieldset>
            <fieldset><legend>{t("Main Concerns", "主要關注部位")} <b>*</b></legend><div className={styles.concerns}>{concernValues.map((value, i) => <label key={value}><input type="checkbox" name="facialConcerns" value={value} /><span>{zh ? concernLabels[i] : value}</span></label>)}</div></fieldset>
            <label>{t("Additional Notes (optional)", "補充說明（選填）")}<textarea name="additionalNotes" maxLength={2000} rows={3} placeholder={t("Tell us what matters most to you.", "歡迎說明你最在意的問題，或過往接受的療程。")}/></label>
            <label className={styles.consent}><input type="checkbox" name="consent" required /><span>{t("I agree to be contacted and understand that online guidance does not replace an in-person consultation.", "我同意團隊就本次評估與我聯絡，並了解線上初評不能取代醫師面診。")}</span></label>
            {formMessage ? <p role={formMessage === "preview" ? "status" : "alert"} ref={feedbackRef} tabIndex={-1} className={styles.formFeedback}>{formMessage === "preview" ? t("Preview complete. Your entries are valid; this preview does not send or save an assessment.", "預覽體驗完成，填寫格式正確。此預覽不會傳送或儲存評估資料。") : formMessage === "contact" ? t("Please provide a WhatsApp number or email address.", "請填寫 WhatsApp 號碼或電子郵件，方便團隊聯絡。") : formMessage === "concerns" ? t("Please select at least one main concern.", "請至少選擇一項主要關注部位。") : t("Please check your contact details and try again.", "請確認聯絡資料的格式後再試一次。")}</p> : null}
            <button className={styles.primary} type="submit"><span>{t("Preview My Assessment", "預覽我的評估申請")}</span><ArrowRight aria-hidden="true" /></button><p className={styles.formPreviewNote}>{t("Layout preview only · No data is sent", "排版體驗預覽・不傳送資料")}</p>
          </form>)}<p className={styles.footnote}>{t("Online assessment provides initial guidance only. Final recommendations require an in-person medical evaluation.", "線上評估僅提供初步方向。最終建議與療程適合度，需經醫師面診評估確認。")}</p></div>
        </div></Section>
      </main>
      <footer className={styles.footer}><div className={styles.container}><strong>DR. XIAO</strong><p>{t("9D Lifting System · Shanghai", "9D 拉提系統・上海")}</p><p>{t("Individual results and recovery vary. A treatment plan requires medical evaluation.", "每個人的效果與恢復情況不同，療程方案需經醫療評估。")}</p>{!live ? <span>{t("Local multilingual layout preview", "多語言本地排版預覽")}</span> : null}</div></footer>

      <dialog className={styles.wechatDialog} ref={dialogRef} onCancel={() => setExpandedImage("")} onClose={() => setExpandedImage("")} onClick={event => { if (event.target === event.currentTarget) setExpandedImage(""); }}>
        <button type="button" className={styles.closeDialog} onClick={() => setExpandedImage("")} aria-label={t("Close WeChat contact", "關閉微信聯絡視窗")} autoFocus><X aria-hidden="true" /></button>
        {eyebrow("PRIVATE WECHAT CONTACT", "私人微信聯絡")}
        <h2>{t("Continue privately on WeChat.", "透過微信，繼續私人諮詢。")}</h2><Image src="/images/facebook-wechat-qr-hzm69968.jpg" alt={t("WeChat contact QR code", "微信聯絡二維碼")} width={260} height={340} className={styles.qrImage} unoptimized /><p>{t("WeChat ID", "微信號")}：<strong>Hzm69968</strong></p><p className={styles.hint}>{t("Open WeChat and scan the code to add our team.", "開啟微信掃描二維碼，即可添加我們的團隊。")}</p>
      </dialog>
    </div>
  );
}

function Section({ children, id, className = "" }: { children: ReactNode; id?: string; className?: string }) {
  return <section id={id} className={`${styles.section} ${className}`}><div className={styles.container}>{children}</div></section>;
}
function Pattern({ number, title, text }: { number: number; title: string; text: string }) {
  return <article className={styles.pattern}><span className={styles.number}>0{number}</span><div><h3>{title}</h3><p>{text}</p></div></article>;
}
