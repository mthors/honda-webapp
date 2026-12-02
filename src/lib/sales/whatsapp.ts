import { normalizeIndonesianPhone } from '@/lib/formatters';

const MIN_WHATSAPP_DIGITS = 9;

/**
 * Validates and normalizes an Indonesian WhatsApp phone number.
 * Returns empty string if the normalized number is too short to be valid.
 */
export function resolveValidWhatsAppPhone(rawPhone: string | null | undefined): string {
  if (!rawPhone || typeof rawPhone !== 'string') {
    return '';
  }

  const normalized = normalizeIndonesianPhone(rawPhone.trim());
  if (!/^\d+$/.test(normalized) || normalized.length < MIN_WHATSAPP_DIGITS) {
    return '';
  }

  return normalized;
}

/**
 * Cleans redundant parenthetical type suffixes (e.g. "Kabupaten Sidoarjo (Kabupaten)" -> "Kabupaten Sidoarjo")
 * so prefilled WhatsApp messages read naturally.
 */
function formatRegencyForMessage(regencyName: string): string {
  const trimmed = regencyName.trim();
  if (/^kabupaten\s+/i.test(trimmed)) {
    return trimmed.replace(/\s*\(kabupaten\)$/i, '').trim();
  }
  if (/^kota\s+/i.test(trimmed)) {
    return trimmed.replace(/\s*\(kota\)$/i, '').trim();
  }
  return trimmed;
}

/**
 * Builds the prefilled WhatsApp message for contacting a salesperson.
 */
export function buildSalesWhatsAppMessage(salesName: string, regencyName: string): string {
  const cleanName = salesName.trim();
  const cleanRegency = formatRegencyForMessage(regencyName);
  return `Halo ${cleanName}, saya berdomisili di ${cleanRegency} dan ingin menanyakan informasi motor Honda.`;
}

/**
 * Builds a https://wa.me/ URL for a specific salesperson using their database WhatsApp number.
 * Returns null if the phone number cannot be normalized into a valid WhatsApp target.
 */
export function buildSalesWhatsAppUrl(
  salesName: string,
  rawPhone: string | null | undefined,
  regencyName: string
): string | null {
  const normalizedPhone = resolveValidWhatsAppPhone(rawPhone);
  if (!normalizedPhone) {
    return null;
  }

  const message = buildSalesWhatsAppMessage(salesName, regencyName);
  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}

/**
 * Builds a https://wa.me/ URL for a dealership-level WhatsApp fallback.
 * Returns null if the dealership does not have a valid WhatsApp number.
 */
export function buildDealershipWhatsAppUrl(
  dealershipName: string,
  rawPhone: string | null | undefined,
  regencyName: string
): string | null {
  const normalizedPhone = resolveValidWhatsAppPhone(rawPhone);
  if (!normalizedPhone) {
    return null;
  }

  const message = `Halo ${dealershipName.trim()}, saya berdomisili di ${formatRegencyForMessage(regencyName)} dan ingin menanyakan informasi motor Honda.`;
  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}
