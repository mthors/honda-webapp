import { dealershipCopy } from '@/content/copy/id';

/**
 * Formats a motorcycle category name for public customer-facing UI.
 * Normalizes legacy "Cub / Bebek" labels to "Cub" without altering database slugs or IDs.
 */
export function formatCategoryName(name: string, slug?: string | null): string {
  const trimmed = name.trim();
  if (slug?.trim().toLowerCase() === 'cub' || /^cub\s*\/\s*bebek$/i.test(trimmed)) {
    return dealershipCopy.catalog.categories.cub;
  }
  return trimmed;
}

/**
 * Formats a motorcycle category description for public customer-facing UI.
 * Removes legacy "bebek" wording for the Cub category while keeping database records intact.
 */
export function formatCategoryDescription(
  description: string | null | undefined,
  slug?: string | null
): string | null {
  if (!description) {
    return description ?? null;
  }

  if (slug?.trim().toLowerCase() === 'cub' || /\bbebek\b/i.test(description)) {
    return description
      .replace(/\bmotor\s+bebek\b/gi, 'Motor Cub')
      .replace(/\bbebek\b/gi, 'Cub');
  }

  return description;
}
