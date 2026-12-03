import Link from "next/link";
import React from "react";

export interface TreatmentLinkProps {
  /** Display text for the treatment link */
  children: React.ReactNode;
  /** Destination treatment detail URL (e.g. "/treatments/hifu") */
  href: string;
  /** Visual theme matching the surrounding surface */
  variant?: "dark" | "light";
  /** Optional accessible label */
  ariaLabel?: string;
  className?: string;
}

/**
 * Reusable contextual internal link for treatment keywords.
 * Styled in Skintillatingg's medical-editorial palette (Deep Forest, Warm Cream, Gold).
 */
export function TreatmentLink({
  children,
  href,
  variant = "dark",
  ariaLabel,
  className = "",
}: TreatmentLinkProps) {
  const themeClasses =
    variant === "light"
      ?"text-[#9E7B16] hover:text-[#657A6A]"
      : "text-[#C9A227] hover:text-[#F5F5DC]";

  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      className={`inline font-medium no-underline cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A227] rounded-xs ${themeClasses} ${className}`}
    >
      {children}
    </Link>
  );
}

/**
 * Verified mapping of treatment keywords and natural clinical aliases
 * to their exact existing `/treatments/[slug]` routes.
 */
export const TREATMENT_KEYWORD_MAP: Array<{ keyword: string; slug: string }> = [
  { keyword: "Laser Hair Reduction", slug: "laser-hair-reduction" },
  { keyword: "Exosome Therapy", slug: "exosome-therapy" },
  { keyword: "Microdermabrasion", slug: "microdermabrasion" },
  { keyword: "Permanent Makeup", slug: "permanent-makeup" },
  { keyword: "Cocktail Therapy", slug: "cocktail-therapy" },
  { keyword: "Hair Oxygenation", slug: "hair-oxigenation" },
  { keyword: "Hair Oxigenation", slug: "hair-oxigenation" },
  { keyword: "Hair Transplant", slug: "hair-transplant" },
  { keyword: "Tattoo Removal", slug: "tattoo-removal" },
  { keyword: "Dermal Fillers", slug: "dermal-fillers" },
  { keyword: "Acne Treatment", slug: "acne-and-scars" },
  { keyword: "Acne & Scars", slug: "acne-and-scars" },
  { keyword: "Chemical Peel", slug: "chemical-peel" },
  { keyword: "Microneedling", slug: "microneedling" },
  { keyword: "Derma Roller", slug: "derma-roller" },
  { keyword: "Medi Facial", slug: "medi-facial" },
  { keyword: "Mesotherapy", slug: "mesotherapy" },
  { keyword: "Lip Filler", slug: "lip-filler" },
  { keyword: "Hair Laser", slug: "hair-laser" },
  { keyword: "CO2 Laser", slug: "co2-laser" },
  { keyword: "CO₂ Laser", slug: "co2-laser" },
  { keyword: "Lipolysis", slug: "lipolysis" },
  { keyword: "GFC Hair", slug: "gfc-hair" },
  { keyword: "Hair PRP", slug: "hair-prp" },
  { keyword: "Hairfall", slug: "hairfall" },
  { keyword: "Q Switch", slug: "q-switch" },
  { keyword: "Q-Switch", slug: "q-switch" },
  { keyword: "QR 678", slug: "qr-678" },
  { keyword: "HIFU", slug: "hifu" },
  { keyword: "PRP", slug: "prp" },
];

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Sort longest-first so multi-word names (e.g. "Hair PRP", "Laser Hair Reduction")
// match before shorter substrings (e.g. "PRP").
const SORTED_KEYWORDS = [...TREATMENT_KEYWORD_MAP].sort(
  (a, b) => b.keyword.length - a.keyword.length
);

const KEYWORD_REGEX = new RegExp(
  `\\b(${SORTED_KEYWORDS.map((item) => escapeRegExp(item.keyword)).join("|")})\\b`,
  "gi"
);

const LOWERCASE_TO_SLUG = new Map<string, string>(
  SORTED_KEYWORDS.map((item) => [item.keyword.toLowerCase(), item.slug])
);

export interface ContextualTreatmentTextProps {
  /** Paragraph or description text to enrich with contextual treatment links */
  text: string;
  /** Slug of the current treatment page to avoid self-linking */
  excludeSlug?: string;
  /** Visual theme matching the surrounding surface */
  variant?: "dark" | "light";
}

/**
 * Renders a paragraph with relevant treatment keywords automatically linked
 * to their respective `/treatments/[slug]` detail pages.
 * - Avoids duplicate links for the same treatment within the same paragraph.
 * - Avoids self-linking when `excludeSlug` is provided.
 */
export function ContextualTreatmentText({
  text,
  excludeSlug,
  variant = "dark",
}: ContextualTreatmentTextProps) {
  const parts: React.ReactNode[] = [];
  const seenSlugs = new Set<string>();
  let lastIndex = 0;

  // Reset regex state before iterating
  KEYWORD_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = KEYWORD_REGEX.exec(text)) !== null) {
    const matchedText = match[0];
    const slug = LOWERCASE_TO_SLUG.get(matchedText.toLowerCase());

    if (!slug || slug === excludeSlug || seenSlugs.has(slug)) {
      continue;
    }

    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    seenSlugs.add(slug);
    parts.push(
      <TreatmentLink
        key={`${slug}-${match.index}`}
        href={`/treatments/${slug}`}
        variant={variant}
        ariaLabel={`Learn more about ${matchedText}`}
      >
        {matchedText}
      </TreatmentLink>
    );

    lastIndex = match.index + matchedText.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return <>{parts.length > 0 ? parts : text}</>;
}

export default TreatmentLink;
