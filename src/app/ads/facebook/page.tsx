import type { Metadata } from "next";
import { FacebookLocalizedLanding } from "@/components/FacebookLocalizedLanding";
import { FacebookAdsPixel } from "@/components/FacebookAdsPixel";
import { StructuredData } from "@/components/StructuredData";
import { getGalleryItems, getSiteSettings } from "@/lib/sanity";
import {
  absoluteUrl,
  imageUrl,
  medicalProcedureJsonLd,
  organizationJsonLd,
  physicianJsonLd,
  webPageJsonLd
} from "@/lib/seo";

export const dynamic = "force-dynamic";

const pageSeo = {
  title: 'Natural Rejuvenation Without Looking "Done" | Dr. Xiao 9D Facelift',
  description:
    "Premium doctor-led 9D Facelift assessment by Dr. Xiao in Shanghai for natural-looking rejuvenation and private WhatsApp photo review.",
  path: "/ads/facebook",
  image: "/images/facebook-ads-hero-dr-xiao-portrait.webp"
};

type PageProps = { searchParams: Promise<{ lang?: string }> };

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const zh = (await searchParams).lang === "zh-Hant";
  const title = zh ? "自然，依然是你｜肖忠業醫師・上海 9D 拉提初步評估" : pageSeo.title;
  const description = zh ? "了解肖忠業醫師於上海提供的個人化面部、下顎線與頸部年輕化評估，提供國際患者諮詢與行程支援。" : pageSeo.description;
  const url = absoluteUrl(pageSeo.path + (zh ? "?lang=zh-Hant" : ""));
  return {
    title: { absolute: title }, description,
    alternates: { canonical: url, languages: { en: absoluteUrl(pageSeo.path), "zh-Hant": absoluteUrl(pageSeo.path + "?lang=zh-Hant"), "x-default": absoluteUrl(pageSeo.path) } },
    openGraph: { title, description, url, locale: zh ? "zh_TW" : "en_US", alternateLocale: zh ? ["en_US"] : ["zh_TW"], images: [imageUrl(pageSeo.image)] },
    twitter: { card: "summary_large_image", title, description, images: [imageUrl(pageSeo.image)] }
  };
}

export default async function FacebookAdsShortLandingPage({ searchParams }: PageProps) {
  const initialLocale = (await searchParams).lang === "zh-Hant" ? "zh-Hant" : "en";
  const [settings, galleryItems] = await Promise.all([getSiteSettings(), getGalleryItems()]);

  return (
    <>
      <FacebookAdsPixel />
      <StructuredData
        data={[
          organizationJsonLd(),
          physicianJsonLd(),
          webPageJsonLd({
            name: pageSeo.title,
            description: pageSeo.description,
            path: pageSeo.path,
            image: pageSeo.image
          }),
          medicalProcedureJsonLd({
            name: 'Natural 9D Facelift Without Looking "Done"',
            description: pageSeo.description,
            path: pageSeo.path,
            image: pageSeo.image
          })
        ]}
      />
      <FacebookLocalizedLanding
        initialLocale={initialLocale}
        settings={settings}
        galleryItems={galleryItems}
      />
    </>
  );
}
