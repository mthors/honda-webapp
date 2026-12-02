import { describe, it, expect } from 'vitest';
import {
  resolveValidWhatsAppPhone,
  buildSalesWhatsAppMessage,
  buildSalesWhatsAppUrl,
  buildDealershipWhatsAppUrl,
} from './whatsapp';

describe('Sales WhatsApp Utilities', () => {
  describe('resolveValidWhatsAppPhone', () => {
    it('normalizes 08..., +62..., spaces, dashes, and parentheses into digits starting with 62', () => {
      expect(resolveValidWhatsAppPhone('0812-3456-7890')).toBe('6281234567890');
      expect(resolveValidWhatsAppPhone('+62 851-2345-5678')).toBe('6285123455678');
      expect(resolveValidWhatsAppPhone('(+62) 896 5416 7287')).toBe('6289654167287');
      expect(resolveValidWhatsAppPhone('628577361812736')).toBe('628577361812736');
    });

    it('returns empty string for missing, empty, or too-short numbers', () => {
      expect(resolveValidWhatsAppPhone(null)).toBe('');
      expect(resolveValidWhatsAppPhone(undefined)).toBe('');
      expect(resolveValidWhatsAppPhone('')).toBe('');
      expect(resolveValidWhatsAppPhone('12345')).toBe('');
    });
  });

  describe('buildSalesWhatsAppMessage', () => {
    it('builds the Indonesian prefilled message with salesperson name and selected regency', () => {
      const msg = buildSalesWhatsAppMessage('Budi', 'Kabupaten Sidoarjo');
      expect(msg).toBe(
        'Halo Budi, saya berdomisili di Kabupaten Sidoarjo dan ingin menanyakan informasi motor Honda.'
      );
      expect(buildSalesWhatsAppMessage('Budi', 'Kabupaten Sidoarjo (Kabupaten)')).toBe(
        'Halo Budi, saya berdomisili di Kabupaten Sidoarjo dan ingin menanyakan informasi motor Honda.'
      );
      expect(buildSalesWhatsAppMessage('Dewi', 'Kota Surabaya (Kota)')).toBe(
        'Halo Dewi, saya berdomisili di Kota Surabaya dan ingin menanyakan informasi motor Honda.'
      );
    });
  });

  describe('buildSalesWhatsAppUrl', () => {
    it('generates a valid wa.me URL with normalized digits and URL-encoded prefilled message', () => {
      const url = buildSalesWhatsAppUrl('Budi', '+62 851-2345-5678', 'Kabupaten Sidoarjo');
      expect(url).not.toBeNull();
      expect(url).toMatch(/^https:\/\/wa\.me\/6285123455678\?text=/);
      expect(url).not.toContain('wa.me/+');
      expect(url).not.toContain('wa.me/62 851');

      const parsed = new URL(url!);
      expect(parsed.searchParams.get('text')).toBe(
        'Halo Budi, saya berdomisili di Kabupaten Sidoarjo dan ingin menanyakan informasi motor Honda.'
      );
    });

    it('returns null when phone number is invalid or empty', () => {
      expect(buildSalesWhatsAppUrl('Budi', '', 'Kabupaten Sidoarjo')).toBeNull();
      expect(buildSalesWhatsAppUrl('Budi', null, 'Kabupaten Sidoarjo')).toBeNull();
    });
  });

  describe('buildDealershipWhatsAppUrl', () => {
    it('generates a valid wa.me URL for dealership-level fallback', () => {
      const url = buildDealershipWhatsAppUrl(
        'Honda Satrya Sidoarjo Sentral',
        '0812-3456-7890',
        'Kabupaten Sidoarjo'
      );
      expect(url).toMatch(/^https:\/\/wa\.me\/6281234567890\?text=/);
      const parsed = new URL(url!);
      expect(parsed.searchParams.get('text')).toBe(
        'Halo Honda Satrya Sidoarjo Sentral, saya berdomisili di Kabupaten Sidoarjo dan ingin menanyakan informasi motor Honda.'
      );
    });
  });
});
