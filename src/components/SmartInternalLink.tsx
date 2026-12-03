import React from "react";
import TreatmentLink, { TREATMENT_KEYWORD_MAP } from "@/components/TreatmentLink";
import CIATNLink from "@/components/CIATNLink";

const CIATN_KEYWORDS = [
  "CIATN Institute of Aesthetic, Trichology & Nutrition",
  "CIATN Institute of Aesthetic, Trichology and Nutrition",
  "CIATN Institute",
  "CIATN",
];

type LinkTarget =
  | { type: "ciatn" }
  | { type: "treatment"; slug: string };

const ALL_ENTRIES: Array<{ keyword: string; target: LinkTarget }> = [
  ...CIATN_KEYWORDS.map((keyword) => ({
    keyword,
    target: { type: "ciatn" } as LinkTarget,
  })),
  ...TREATMENT_KEYWORD_MAP.map((item) => ({
    keyword: item.keyword,
    target: { type: "treatment", slug: item.slug } as LinkTarget,
  })),
].sort((a, b) => b.keyword.length - a.keyword.length);

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const COMBINED_REGEX = new RegExp(
  `\\b(${ALL_ENTRIES.map((e) => escapeRegExp(e.keyword)).join("|")})\\b`,
  "gi"
);

const KEYWORD_TARGET_MAP = new Map<string, LinkTarget>(
  ALL_ENTRIES.map((e) => [e.keyword.toLowerCase(), e.target])
);

export interface SmartInternalLinkProps {
  /** Paragraph or description text to enrich with contextual Treatment & CIATN links */
  text: string;
  /** Current treatment slug to avoid self-linking */
  excludeSlug?: string;
  /** Visual theme matching the surrounding surface */
  variant?: "dark" | "light";
}

/**
 * Global reusable contextual linker that automatically turns relevant
 * treatment keywords into internal `/treatments/[slug]` links and
 * CIATN brand mentions into external `https://ciatn.co.in/` links.
 */
export function SmartInternalLink({
  text,
  excludeSlug,
  variant = "dark",
}: SmartInternalLinkProps) {
  const parts: React.ReactNode[] = [];
  const seenKeys = new Set<string>();
  let lastIndex = 0;

  COMBINED_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = COMBINED_REGEX.exec(text)) !== null) {
    const matchedText = match[0];
    const target = KEYWORD_TARGET_MAP.get(matchedText.toLowerCase());
    if (!target) continue;

    const dedupeKey =
      target.type === "ciatn" ? "ciatn" : `treatment:${target.slug}`;

    if (
      (target.type === "treatment" && target.slug === excludeSlug) ||
      seenKeys.has(dedupeKey)
    ) {
      continue;
    }

    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    seenKeys.add(dedupeKey);

    if (target.type === "ciatn") {
      parts.push(
        <CIATNLink key={`ciatn-${match.index}`} variant={variant}>
          {matchedText}
        </CIATNLink>
      );
    } else {
      parts.push(
        <TreatmentLink
          key={`${target.slug}-${match.index}`}
          href={`/treatments/${target.slug}`}
          variant={variant}
          ariaLabel={`Learn more about ${matchedText}`}
        >
          {matchedText}
        </TreatmentLink>
      );
    }

    lastIndex = match.index + matchedText.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return <>{parts.length > 0 ? parts : text}</>;
}

export default SmartInternalLink;
