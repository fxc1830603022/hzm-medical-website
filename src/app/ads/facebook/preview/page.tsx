import type { Metadata } from "next";
import { FacebookLanguagePreview } from "@/components/FacebookLanguagePreview";

export const metadata: Metadata = {
  title: { absolute: "繁體中文・English 排版預覽 | Dr. Xiao" },
  robots: { index: false, follow: false }
};

export default async function FacebookPreviewPage({ searchParams }: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const params = await searchParams;
  return <FacebookLanguagePreview initialLocale={params.lang === "en" ? "en" : "zh-Hant"} />;
}
