import { withoutOversizedDeep } from "@/lib/fit-wording";
import { cacheLife, cacheTag } from "next/cache";
import { ApiError, apiRequest, catalogBase } from "@/lib/api";
import { faqCategories, faqItems, type FaqCategory, type FaqItem } from "@/data/faq";
import { legalDocs, type LegalDoc, type LegalSection } from "@/data/legal";
import { sizeCharts, sweatpantsChart } from "@/data/size-guide";
import { UI_ONLY } from "@/lib/ui-mode";

export type CmsSection = {
  type: string;
  sort_order: number;
  config: Record<string, unknown>;
};

export type CmsPage = {
  slug: string;
  title: string;
  seo_title: string | null;
  seo_description: string | null;
  sections: CmsSection[];
};

async function cachedCmsPage(slug: string): Promise<CmsPage | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("cms");
  try {
    const { data } = await apiRequest<{ data?: CmsPage }>(
      catalogBase(),
      `/content/pages/${encodeURIComponent(slug)}`,
    );
    const page = data.data;
    if (!page?.slug) return null;
    return {
      slug: page.slug,
      title: page.title,
      seo_title: page.seo_title ?? null,
      seo_description: page.seo_description ?? null,
      sections: Array.isArray(page.sections) ? page.sections : [],
    };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function getCmsPage(slug: string): Promise<CmsPage | null> {
  if (UI_ONLY) return null;
  return cachedCmsPage(slug);
}

function sectionConfig(page: CmsPage | null, type: string) {
  return page?.sections.find((section) => section.type === type)?.config ?? null;
}

export async function getFaqContent(): Promise<{
  categories: { id: FaqCategory; label: string }[];
  items: FaqItem[];
}> {
  const page = await getCmsPage("faq").catch(() => null);
  const config = sectionConfig(page, "faq");
  if (!config) return { categories: faqCategories, items: faqItems };

  const categories = Array.isArray(config.categories)
    ? (config.categories as { id: FaqCategory; label: string }[])
    : faqCategories;
  const items = Array.isArray(config.items) ? (config.items as FaqItem[]) : faqItems;
  return withoutOversizedDeep({ categories, items });
}

export async function getLegalContent(doc: LegalDoc): Promise<{
  title: string;
  updated: string;
  intro?: string;
  sections: LegalSection[];
}> {
  // The Terms & Conditions are maintained in code (src/data/legal.ts). An older
  // CMS revision on the backend still holds short draft terms, so the code copy
  // is the source of truth for /terms.
  if (doc === "terms") return legalDocs.terms;
  const page = await getCmsPage(doc).catch(() => null);
  const config = sectionConfig(page, "legal");
  if (!config) return legalDocs[doc];

  return {
    title: page?.title || legalDocs[doc].title,
    updated: typeof config.updated === "string" ? config.updated : legalDocs[doc].updated,
    intro: typeof config.intro === "string" ? config.intro : legalDocs[doc].intro,
    sections: Array.isArray(config.sections)
      ? (config.sections as LegalSection[])
      : legalDocs[doc].sections,
  };
}

export async function getSizeCharts() {
  const page = await getCmsPage("size-guide").catch(() => null);
  const config = sectionConfig(page, "size_charts");
  const charts =
    !config || !config.charts || typeof config.charts !== "object"
      ? sizeCharts
      : (config.charts as typeof sizeCharts);
  // The sweatpants chart always comes from the official NFR size chart in code.
  return { ...charts, sweatpants: sweatpantsChart };
}
