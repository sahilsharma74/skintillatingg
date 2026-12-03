import React from "react";

export interface CIATNLinkProps {
  /** Display text (e.g. "CIATN", "CIATN Institute", etc.) */
  children?: React.ReactNode;
  /** Visual theme matching the surrounding surface */
  variant?: "dark" | "light";
  className?: string;
}

export const CIATN_URL = "https://ciatn.co.in/";

/**
 * Reusable external link for CIATN brand mentions.
 * Opens https://ciatn.co.in/ in a new tab with noopener noreferrer.
 */
export function CIATNLink({
  children = "CIATN",
  variant = "dark",
  className = "",
}: CIATNLinkProps) {
  const themeClasses =
    variant === "light"
      ?"text-[#9E7B16] hover:text-[#657A6A]"
      : "text-[#C9A227] hover:text-[#F5F5DC]";

  return (
    <a
      href={CIATN_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${typeof children === "string" ? children : "CIATN"} (opens in a new tab)`}
      className={`inline font-medium no-underline cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#C9A227] rounded-xs ${themeClasses} ${className}`}
    >
      {children}
    </a>
  );
}

export default CIATNLink;
