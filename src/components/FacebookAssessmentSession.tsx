"use client";

import { createContext, type FormEvent, type ReactNode, useContext, useRef, useState } from "react";
import { type FacebookAssessment, validateFacebookAssessment } from "@/lib/facebook-assessment";
import { createAssessmentRequestId } from "@/lib/assessment-request-id";
import { trackFacebookAssessmentSubmit } from "@/lib/tracking";

const emptyDraft: FacebookAssessment = { name: "", countryRegion: "", ageGroup: "", treatmentTimeline: "Just exploring", whatsapp: "", email: "", facialConcerns: [], additionalNotes: "", consent: false };

function readDraft(form: HTMLFormElement): FacebookAssessment {
  const data = new FormData(form);
  const text = (key: string) => String(data.get(key) || "");
  return { name: text("name"), countryRegion: text("countryRegion"), ageGroup: text("ageGroup"), treatmentTimeline: text("treatmentTimeline"), whatsapp: text("whatsapp"), email: text("email"), facialConcerns: data.getAll("facialConcerns").map(String), additionalNotes: text("additionalNotes"), consent: data.get("consent") === "on" };
}

function useAssessmentSession() {
  const [draft, setDraft] = useState<FacebookAssessment>(emptyDraft);
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [error, setError] = useState("");
  const submittingRef = useRef(false);
  const submissionRef = useRef({ fingerprint: "", requestId: "" });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;
    const form = new FormData(event.currentTarget);
    const validation = validateFacebookAssessment({
      name: form.get("name"),
      countryRegion: form.get("countryRegion"),
      ageGroup: form.get("ageGroup"),
      treatmentTimeline: form.get("treatmentTimeline"),
      whatsapp: form.get("whatsapp"),
      email: form.get("email"),
      facialConcerns: form.getAll("facialConcerns"),
      additionalNotes: form.get("additionalNotes"),
      consent: form.get("consent") === "on"
    });
    if (!validation.ok) {
      setError(validation.error);
      return;
    }
    submittingRef.current = true;
    setError("");
    setStatus("submitting");
    let requestTimeout: ReturnType<typeof setTimeout> | undefined;
    try {
      const fingerprint = JSON.stringify(validation.data);
      if (submissionRef.current.fingerprint !== fingerprint) {
        submissionRef.current = { fingerprint, requestId: createAssessmentRequestId() };
      }
      const controller = new AbortController();
      requestTimeout = setTimeout(() => controller.abort(), 30000);
      const response = await fetch("/api/facebook-assessment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ ...validation.data, requestId: submissionRef.current.requestId })
      });
      const result: unknown = await response.json().catch(() => null);
      const data = result && typeof result === "object" ? result as Record<string, unknown> : null;
      if (!response.ok || data?.ok !== true) {
        throw new Error(typeof data?.error === "string" ? data.error : "We could not save your assessment. Please try again or contact us on WhatsApp.");
      }
      setStatus("success");
      // A tracking failure must never turn a saved assessment into an apparent failed submission.
      try { trackFacebookAssessmentSubmit(); } catch { /* Storage already succeeded. */ }
    } catch (issue) {
      setError(issue instanceof Error && issue.name === "AbortError"
        ? "We could not confirm your submission in time. Please try again or contact us on WhatsApp."
        : issue instanceof TypeError
          ? "Please check your connection and try again, or contact us on WhatsApp."
          : issue instanceof Error ? issue.message : "Please check your connection and try again.");
      setStatus("idle");
    } finally {
      if (requestTimeout !== undefined) clearTimeout(requestTimeout);
      submittingRef.current = false;
    }
  }

  return { draft, status, error, submit, saveDraft: (event: FormEvent<HTMLFormElement>) => setDraft(readDraft(event.currentTarget)) };
}

const AssessmentContext = createContext<ReturnType<typeof useAssessmentSession> | null>(null);

// Keep drafts and in-flight request IDs in memory across language changes; never persist personal data in browser storage.
export function FacebookAssessmentSessionProvider({ children }: { children: ReactNode }) {
  const session = useAssessmentSession();
  return <AssessmentContext.Provider value={session}>{children}</AssessmentContext.Provider>;
}

export function useFacebookAssessmentSession() { return useContext(AssessmentContext); }
