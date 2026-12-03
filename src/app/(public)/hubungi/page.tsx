import React, { Suspense } from 'react';
import { Metadata } from 'next';
import { dealershipCopy } from '@/content/copy/id';
import { Container } from '@/components/ui/Container';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { InquiryForm } from '@/components/public/inquiry/InquiryForm';
import { getInquiryModelOptions } from '@/lib/inquiries/queries';
import { getSiteSettings, getActiveDealerships } from '@/lib/settings/queries';
import { resolveShowroomOperatingHoursLines } from '@/lib/settings/operating-hours';
import { getActiveProvinces, getActiveRegencies } from '@/lib/sales/queries';
import { normalizeIndonesianPhone } from '@/lib/formatters';
import { LocationDealershipDiscovery } from '@/components/public/sales/LocationDealershipDiscovery';
import { LocationSalesDiscoveryProvider } from '@/components/public/sales/LocationSalesDiscoveryContext';
import { LocationSalesWhatsAppCard } from '@/components/public/sales/LocationSalesWhatsAppCard';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const dealerName = settings?.dealerName || 'Honda Satrya Dealer Group';

  return {
    title: `Hubungi & Konsultasi — ${dealerName}`,
    description:
      'Konsultasi pembelian motor Honda, informasi harga OTR resmi, alamat showroom, jam layanan, dan pengajuan pertanyaan pelanggan.',
  };
}

export default async function HubungiPage() {
  const [modelOptions, settings, dealerships, provinces, regencies] = await Promise.all([
    getInquiryModelOptions(),
    getSiteSettings(),
    getActiveDealerships(),
    getActiveProvinces(),
    getActiveRegencies(),
  ]);

  // Safe WhatsApp Resolution for InquiryForm post-submission handoff
  const rawWhatsApp = settings?.whatsappNumber || process.env.NEXT_PUBLIC_DEALER_WHATSAPP;
  const cleanWhatsApp = rawWhatsApp ? normalizeIndonesianPhone(rawWhatsApp) : '';

  // Resolve Consultation Hours
  const consultationHoursLines = resolveShowroomOperatingHoursLines(
    settings?.openingHours?.consultation_hours
  );

  return (
    <div className="py-12 sm:py-16">
      <Container>
        {/* Header Section */}
        <div className="max-w-3xl mb-10">
          <Badge variant="primary" size="sm" className="mb-3">
            Layanan Pelanggan
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink font-heading">
            {dealershipCopy.contact.title}
          </h1>
          <p className="mt-3 text-base text-body leading-relaxed">
            {dealershipCopy.contact.subtitle}
          </p>
        </div>

        <LocationSalesDiscoveryProvider>
          {/* Location-Based Dealership Discovery Section */}
          <LocationDealershipDiscovery
            provinces={provinces}
            regencies={regencies}
            allDealerships={dealerships}
          />

          {/* Main Content Layout: Form & Location-Based Sales Contact */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-16">
            {/* Left Column: Public Inquiry Capture Form */}
            <div className="lg:col-span-7">
              <Suspense fallback={<Card padding="lg">Memuat formulir konsultasi...</Card>}>
                <InquiryForm
                  modelOptions={modelOptions}
                  dealerWhatsApp={cleanWhatsApp || undefined}
                  privacyNotice={settings?.privacyNotice}
                />
              </Suspense>
            </div>

            {/* Right Column: Location-Based Sales WhatsApp & Central Hours */}
            <div className="lg:col-span-5 space-y-6">
              {/* Location-Based Sales WhatsApp Card */}
              <LocationSalesWhatsAppCard allDealershipsCount={dealerships.length} />

              {/* Central Consultation & Contact Info Card */}
            <Card
              variant="canvas"
              padding="lg"
              className="border-t-4 border-t-surface-alt space-y-4"
            >
              <div>
                <h2 className="text-xl font-bold text-ink mb-1 font-heading">
                  {dealershipCopy.contact.groupConsultationTitle}
                </h2>
                <p className="text-xs text-muted">
                  Layanan konsultasi terpusat Honda Satrya Dealer Group.
                </p>
              </div>

              <div className="pt-3 border-t border-hairline">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted font-heading mb-1">
                  {dealershipCopy.contact.operatingHoursTitle}
                </h3>
                <ul className="text-sm text-ink space-y-0.5 leading-relaxed">
                  {consultationHoursLines.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>

              {/* Public Email (Only rendered when configured) */}
              {settings?.publicEmail && (
                <div className="pt-3 border-t border-hairline">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted font-heading mb-1">
                    Layanan Email Resmi
                  </h3>
                  <a
                    href={`mailto:${settings.publicEmail}`}
                    className="text-sm text-ink hover:text-primary transition-colors underline font-mono"
                  >
                    {settings.publicEmail}
                  </a>
                </div>
              )}

              {/* Quick Jump to Showroom Locations */}
              <div className="pt-3 border-t border-hairline">
                <a
                  href="#lokasi-showroom"
                  className="inline-flex items-center gap-1.5 text-xs text-primary font-semibold hover:underline"
                >
                  <span>Lihat {dealerships.length} Lokasi Showroom Terdaftar</span>
                  <span aria-hidden="true">&darr;</span>
                </a>
              </div>
            </Card>
          </div>
        </div>
        </LocationSalesDiscoveryProvider>

        {/* Dedicated Showroom Locations Section */}
        <section id="lokasi-showroom" className="mb-14 space-y-6 scroll-mt-24">
          <div className="border-b border-hairline pb-4 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink font-heading">
                {dealershipCopy.contact.showroomLocation}
              </h2>
              <p className="mt-1 text-sm text-body">{dealershipCopy.contact.networkSubtitle}</p>
            </div>
            {dealerships.length > 0 && (
              <span className="text-xs text-muted">
                {dealerships.length} Showroom Aktif Terdaftar
              </span>
            )}
          </div>

          {dealerships.length === 0 ? (
            <Card variant="neutral" padding="lg" className="text-center text-muted">
              <p className="text-sm">{dealershipCopy.contact.noShowrooms}</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {dealerships.map((d) => {
                const branchWhatsApp = d.whatsappNumber
                  ? normalizeIndonesianPhone(d.whatsappNumber)
                  : '';
                const hasBranchWA = branchWhatsApp.length >= 9;
                const branchWaUrl = hasBranchWA
                  ? `https://wa.me/${branchWhatsApp}?text=${encodeURIComponent(
                      `Halo ${d.name}, saya ingin menanyakan informasi motor Honda di cabang ${d.city}.`
                    )}`
                  : null;

                return (
                  <Card
                    key={d.id}
                    variant="canvas"
                    padding="md"
                    className="border border-hairline flex flex-col justify-between h-full hover:border-primary/40 transition-colors shadow-2xs"
                  >
                    <div className="space-y-4">
                      {/* Card Header: City, Name & Synthetic Demo Badge */}
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-primary block">
                            {d.city}
                          </span>
                          <h3 className="text-base font-bold text-ink font-heading mt-0.5 break-words">
                            {d.name}
                          </h3>
                        </div>
                        {d.isSynthetic && (
                          <Badge variant="warning" size="sm" className="self-start shrink-0">
                            {dealershipCopy.adminSettings.syntheticBadge}
                          </Badge>
                        )}
                      </div>

                      {/* Detail Rows */}
                      <div className="space-y-3 text-xs border-t border-hairline pt-3">
                        {/* Address */}
                        <div>
                          <span className="font-semibold text-muted block text-[11px] uppercase tracking-wider">
                            Alamat Showroom
                          </span>
                          <p className="text-body leading-relaxed mt-0.5">
                            {d.address || (
                              <span className="text-muted italic">
                                {dealershipCopy.contact.infoUnavailable}
                              </span>
                            )}
                          </p>
                        </div>

                        {/* Opening Hours */}
                        <div>
                          <span className="font-semibold text-muted block text-[11px] uppercase tracking-wider">
                            {dealershipCopy.contact.operatingHoursTitle}
                          </span>
                          <p className="text-body leading-relaxed mt-0.5">
                            {d.openingHours || (
                              <span className="text-muted italic">
                                {dealershipCopy.contact.infoUnavailable}
                              </span>
                            )}
                          </p>
                        </div>

                        {/* Contact info */}
                        <div>
                          <span className="font-semibold text-muted block text-[11px] uppercase tracking-wider">
                            {dealershipCopy.contact.branchContact}
                          </span>
                          <div className="text-body mt-0.5 space-y-0.5">
                            {d.phone && <div>Tel: {d.phone}</div>}
                            {d.whatsappNumber && <div>WA: +{branchWhatsApp}</div>}
                            {!d.phone && !d.whatsappNumber && (
                              <span className="text-muted italic">
                                {dealershipCopy.contact.infoUnavailable}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card Footer: Direct Branch WhatsApp CTA if configured */}
                    {branchWaUrl && (
                      <div className="pt-4 border-t border-hairline mt-4">
                        <a
                          href={branchWaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-primary bg-primary/10 border border-primary/20 rounded-xs hover:bg-primary/20 transition-colors"
                        >
                          <span>Chat Cabang {d.city}</span>
                          <span aria-hidden="true">&rarr;</span>
                        </a>
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </section>
      </Container>
    </div>
  );
}
