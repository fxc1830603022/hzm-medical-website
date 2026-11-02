"use client";

import { ArrowRight, CheckCircle2, LoaderCircle, LockKeyhole } from "lucide-react";
import { useEffect, useRef } from "react";
import { assessmentCountries } from "@/lib/assessment-countries";
import { traditionalAssessmentError, traditionalCountryNames } from "@/lib/facebook-traditional";
import { FacebookAssessmentSessionProvider, useFacebookAssessmentSession } from "./FacebookAssessmentSession";
import styles from "./FacebookLanguagePreview.module.css";

const concernValues = ["Midface", "Jawline", "Neck", "Eye Area", "Overall Aging"];
const concernLabels = ["中臉與面頰", "下顎線", "頸部", "眼周", "整體老化"];
const zh = true;
const t = (_en: string, tc: string) => tc;

export function FacebookTraditionalAssessmentForm() {
  const session = useFacebookAssessmentSession();
  if (!session) return <FacebookAssessmentSessionProvider><FacebookTraditionalAssessmentForm /></FacebookAssessmentSessionProvider>;
  return <TraditionalFormContent session={session} />;
}

function TraditionalFormContent({ session }: { session: NonNullable<ReturnType<typeof useFacebookAssessmentSession>> }) {
  const { draft, status, error, submit, saveDraft } = session;
  const feedbackRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (error || status === "success") feedbackRef.current?.focus(); }, [error, status]);
  if (status === "success") return <div className={`${styles.form} ${styles.formSuccess}`} role="status"><CheckCircle2 aria-hidden="true" /><h3>已收到你的評估申請。</h3><p ref={feedbackRef} tabIndex={-1}>團隊將檢視你提供的資料，並透過你填寫的聯絡方式與你聯絡。</p><p className={styles.privateNote}><LockKeyhole aria-hidden="true" />你的資料將受到私隱保護。</p></div>;
  return (<form id="facebook-traditional-form" aria-labelledby="facebook-traditional-form-heading" aria-busy={status === "submitting"} className={styles.form} onSubmit={submit} onChange={saveDraft}>
            <h3 id="facebook-traditional-form-heading">{t("Request a Private Assessment", "申請私人初步評估")}</h3><p className={styles.formIntro}>{t("A few details help us understand your needs.", "幾項基本資料，讓我們更了解你的需要。")}</p><p className={styles.requiredNote}>{t("Fields marked * are required", "標有 * 的項目為必填")}</p>
            <fieldset disabled={status === "submitting"} className={styles.liveFields}><div className={styles.formRow}><label>{t("Full Name", "姓名")} <b>*</b><input name="name" defaultValue={draft.name} required maxLength={120} autoComplete="name" placeholder={t("Your name", "請輸入你的姓名")} /></label><label>{t("Country / Region", "國家／地區")} <b>*</b><select name="countryRegion" required defaultValue={draft.countryRegion}><option value="" disabled>{t("Select country / region", "請選擇國家或地區")}</option>{assessmentCountries.map(country => <option key={country} value={country}>{traditionalCountryNames[country] || country}</option>)}</select></label></div>
            <div className={styles.formRow}><label>{t("Age Range", "年齡範圍")} <b>*</b><select name="ageGroup" required defaultValue={draft.ageGroup}><option value="" disabled>{t("Select age range", "請選擇年齡範圍")}</option>{["18-29", "30-39", "40-49", "50-59", "60-69", "70+"].map(age => <option key={age} value={age}>{zh ? age === "70+" ? "70 歲或以上" : `${age.replace("-", "–")} 歲` : age}</option>)}</select></label><label>{t("Treatment Timeline", "預計諮詢／療程時間")}<select name="treatmentTimeline" defaultValue={draft.treatmentTimeline}>{[["Just exploring", "先了解看看"], ["Within 1-3 months", "1–3 個月內"], ["Within 3-6 months", "3–6 個月內"], ["Within 6-12 months", "6–12 個月內"]].map(([en, tc]) => <option key={en} value={en}>{t(en, tc)}</option>)}</select></label></div>
            <fieldset><legend>{t("How can we reach you?", "方便以什麼方式聯絡你？")} <b>*</b></legend><div className={styles.formRow}><label>WhatsApp<input type="tel" name="whatsapp" defaultValue={draft.whatsapp} maxLength={40} autoComplete="tel" placeholder={t("+ Country code and number", "+ 國際區號及電話號碼")} /></label><label>{t("Email", "電子郵件")}<input type="email" name="email" defaultValue={draft.email} maxLength={254} autoComplete="email" placeholder="you@example.com" /></label></div><p className={styles.hint}>{t("Please provide WhatsApp or email.", "WhatsApp 或電子郵件，擇一填寫即可。")}</p></fieldset>
            <fieldset><legend>{t("Main Concerns", "主要關注部位")} <b>*</b></legend><div className={styles.concerns}>{concernValues.map((value, i) => <label key={value}><input type="checkbox" name="facialConcerns" value={value} defaultChecked={draft.facialConcerns.includes(value)} /><span>{zh ? concernLabels[i] : value}</span></label>)}</div></fieldset>
            <label>{t("Additional Notes (optional)", "補充說明（選填）")}<textarea name="additionalNotes" defaultValue={draft.additionalNotes} maxLength={2000} rows={3} placeholder={t("Tell us what matters most to you.", "歡迎說明你最在意的問題，或過往接受的療程。")}/></label>
            <label className={styles.consent}><input type="checkbox" name="consent" defaultChecked={draft.consent} required /><span>{t("I agree to be contacted and understand that online guidance does not replace an in-person consultation.", "我同意團隊就本次評估與我聯絡，並了解線上初評不能取代醫師面診。")}</span></label>
            {error ? <p role="alert" ref={feedbackRef} tabIndex={-1} className={styles.formFeedback}>{traditionalAssessmentError(error)}</p> : null}
            <button className={styles.primary} type="submit" disabled={status === "submitting"}>{status === "submitting" ? <><LoaderCircle className="animate-spin" aria-hidden="true" /><span>正在傳送申請…</span></> : <><span>送出我的評估申請</span><ArrowRight aria-hidden="true" /></>}</button></fieldset><p className={styles.formPreviewNote}><LockKeyhole aria-hidden="true" /> 私人初步評估・無需承諾療程</p>
          </form>);
}
