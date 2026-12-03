import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { PublicFooter } from './PublicFooter';
import type { SiteSettings } from '@/types/settings';

describe('PublicFooter component', () => {
  it('renders the dealership identity name and official badge with default fallback', () => {
    render(<PublicFooter />);
    expect(screen.getByText('HONDA')).toBeInTheDocument();
    expect(screen.getByText('SATRYA DEALER GROUP')).toBeInTheDocument();
    expect(screen.getByText('Dealer Resmi Honda')).toBeInTheDocument();
  });

  it('renders configured dealer name when settings prop is provided', () => {
    const mockSettings: SiteSettings = {
      id: 'default',
      dealerName: 'Honda Satrya Surabaya',
      logoPath: null,
      address: null,
      city: null,
      phone: null,
      whatsappNumber: '6281234567890',
      publicEmail: null,
      openingHours: {},
      socialLinks: {},
      privacyNotice: 'Kebijakan privasi',
      updatedBy: null,
      updatedAt: '2026-11-04T00:00:00Z',
    };

    render(<PublicFooter settings={mockSettings} />);
    expect(screen.getByText('HONDA')).toBeInTheDocument();
    expect(screen.getByText('SATRYA SURABAYA')).toBeInTheDocument();
  });

  it('renders social links only when configured and omits them when empty', () => {
    // 1. Without social links
    const { rerender } = render(<PublicFooter />);
    expect(screen.queryByText('Media Sosial Resmi')).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Instagram/i)).not.toBeInTheDocument();

    // 2. With Instagram and Facebook configured
    const settingsWithSocial: SiteSettings = {
      id: 'default',
      dealerName: 'Honda Satrya Dealer Group',
      logoPath: null,
      address: null,
      city: null,
      phone: null,
      whatsappNumber: '6281234567890',
      publicEmail: null,
      openingHours: {},
      socialLinks: {
        instagram: 'https://instagram.com/hondasatryademo',
        facebook: 'https://facebook.com/hondasatryademo',
      },
      privacyNotice: 'Kebijakan privasi',
      updatedBy: null,
      updatedAt: '2026-11-04T00:00:00Z',
    };

    rerender(<PublicFooter settings={settingsWithSocial} />);
    expect(screen.getByText('Media Sosial Resmi')).toBeInTheDocument();
    expect(screen.getByLabelText('Instagram Resmi Dealer')).toHaveAttribute(
      'href',
      'https://instagram.com/hondasatryademo'
    );
    expect(screen.getByLabelText('Facebook Resmi Dealer')).toHaveAttribute(
      'href',
      'https://facebook.com/hondasatryademo'
    );
  });

  it('renders email link only when publicEmail is configured', () => {
    // 1. Without email
    const { rerender } = render(<PublicFooter />);
    expect(screen.queryByText('Layanan Email')).not.toBeInTheDocument();

    // 2. With email configured
    const settingsWithEmail: SiteSettings = {
      id: 'default',
      dealerName: 'Honda Satrya Dealer Group',
      logoPath: null,
      address: null,
      city: null,
      phone: null,
      whatsappNumber: '6281234567890',
      publicEmail: 'resmi@satryagroup.co.id',
      openingHours: {},
      socialLinks: {},
      privacyNotice: 'Kebijakan privasi',
      updatedBy: null,
      updatedAt: '2026-11-04T00:00:00Z',
    };

    rerender(<PublicFooter settings={settingsWithEmail} />);
    expect(screen.getByText('Layanan Email')).toBeInTheDocument();
    const emailLink = screen.getByRole('link', { name: 'resmi@satryagroup.co.id' });
    expect(emailLink).toHaveAttribute('href', 'mailto:resmi@satryagroup.co.id');
  });

  it('renders the corporate disclaimer distinguishing dealer from AHM corporate', () => {
    render(<PublicFooter />);
    const disclaimer = screen.getByText(/bukan website resmi korporat PT Astra Honda Motor/i);
    expect(disclaimer).toBeInTheDocument();
  });

  it('renders all public navigation quick links', () => {
    render(<PublicFooter />);
    expect(screen.getByRole('link', { name: /Beranda/i })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: /Sepeda Motor/i })).toHaveAttribute('href', '/motor');
    expect(screen.getByRole('link', { name: /Daftar Harga/i })).toHaveAttribute('href', '/harga');
    expect(screen.getByRole('link', { name: /Promo/i })).toHaveAttribute('href', '/promo');
    expect(screen.getByRole('link', { name: /Agenda Kegiatan/i })).toHaveAttribute(
      'href',
      '/events'
    );
    expect(screen.getByRole('link', { name: /Tentang & Kontak/i })).toHaveAttribute(
      'href',
      '/hubungi'
    );
  });

  it('renders the copyright notice with current year', () => {
    render(<PublicFooter />);
    const currentYear = new Date().getFullYear();
    const copyright = screen.getByText(
      new RegExp(`© ${currentYear} Honda Satrya Dealer Group`, 'i')
    );
    expect(copyright).toBeInTheDocument();
  });

  describe('Showroom address rendering and placeholder protection', () => {
    it('renders configured address when settings.address is provided', () => {
      const mockSettings: SiteSettings = {
        id: 'default',
        dealerName: 'Honda Satrya Surabaya',
        logoPath: null,
        address: 'Jl. Pemuda No. 100, Surabaya',
        city: 'Surabaya',
        phone: null,
        whatsappNumber: '6281234567890',
        publicEmail: null,
        openingHours: {},
        socialLinks: {},
        privacyNotice: 'Privasi',
        updatedBy: null,
        updatedAt: '2026-11-04T00:00:00Z',
      };

      render(<PublicFooter settings={mockSettings} />);
      expect(screen.getByText('Jl. Pemuda No. 100, Surabaya')).toBeInTheDocument();
      expect(
        screen.queryByText(/Jl\. Raya Sidoarjo No\. 123.*Konfirmasi Alamat/i)
      ).not.toBeInTheDocument();
    });

    it('never renders the fake placeholder address when address is null, empty, or unconfigured', () => {
      // 1. Without settings prop
      const { rerender } = render(<PublicFooter />);
      expect(
        screen.queryByText(/Jl\. Raya Sidoarjo No\. 123.*Konfirmasi Alamat/i)
      ).not.toBeInTheDocument();
      expect(screen.getByText('Informasi belum tersedia')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Lihat Lokasi Showroom/i })).toHaveAttribute(
        'href',
        '/hubungi'
      );

      // 2. With settings having null address
      const settingsNullAddress: SiteSettings = {
        id: 'default',
        dealerName: 'Honda Satrya Group',
        logoPath: null,
        address: null,
        city: null,
        phone: null,
        whatsappNumber: '6281234567890',
        publicEmail: null,
        openingHours: {},
        socialLinks: {},
        privacyNotice: 'Privasi',
        updatedBy: null,
        updatedAt: '2026-11-04T00:00:00Z',
      };

      rerender(<PublicFooter settings={settingsNullAddress} />);
      expect(
        screen.queryByText(/Jl\. Raya Sidoarjo No\. 123.*Konfirmasi Alamat/i)
      ).not.toBeInTheDocument();
      expect(screen.getByText('Informasi belum tersedia')).toBeInTheDocument();

      // 3. With settings having whitespace-only address
      rerender(<PublicFooter settings={{ ...settingsNullAddress, address: '   ' }} />);
      expect(
        screen.queryByText(/Jl\. Raya Sidoarjo No\. 123.*Konfirmasi Alamat/i)
      ).not.toBeInTheDocument();
      expect(screen.getByText('Informasi belum tersedia')).toBeInTheDocument();
    });
  });

  it('displays the official 3-line showroom operating hours by default and when legacy default is seeded', () => {
    const { rerender } = render(<PublicFooter />);
    expect(screen.getByText('Senin–Jumat: 07:00–17:00 WIB')).toBeInTheDocument();
    expect(screen.getByText('Sabtu: 07:00–16:00 WIB')).toBeInTheDocument();
    expect(screen.getByText('Minggu: 07:00–15:00 WIB')).toBeInTheDocument();

    rerender(
      <PublicFooter
        settings={{
          id: 'default',
          dealerName: 'Honda Satrya Dealer Group',
          logoPath: null,
          address: null,
          city: null,
          phone: null,
          whatsappNumber: '6281234567890',
          publicEmail: null,
          openingHours: { consultation_hours: 'Senin - Sabtu: 08:00 - 17:00 WIB' },
          socialLinks: {},
          privacyNotice: 'Privasi',
          updatedBy: null,
          updatedAt: '2026-11-04T00:00:00Z',
        }}
      />
    );

    expect(screen.getByText('Senin–Jumat: 07:00–17:00 WIB')).toBeInTheDocument();
    expect(screen.getByText('Sabtu: 07:00–16:00 WIB')).toBeInTheDocument();
    expect(screen.getByText('Minggu: 07:00–15:00 WIB')).toBeInTheDocument();
    expect(screen.queryByText('Senin - Sabtu: 08:00 - 17:00 WIB')).not.toBeInTheDocument();
  });
});
