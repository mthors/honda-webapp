'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { dealershipCopy } from '@/content/copy/id';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useUserLocation } from '@/lib/sales/useUserLocation';
import { discoverDealershipsWithSalesByRegencyAction } from '@/lib/sales/actions';
import { buildSalesWhatsAppUrl, buildDealershipWhatsAppUrl } from '@/lib/sales/whatsapp';
import { getStorageImageUrl } from '@/lib/catalog/image';
import { OPEN_LOCATION_MODAL_EVENT } from './FirstVisitLocationModal';
import { useOptionalLocationSalesDiscovery } from './LocationSalesDiscoveryContext';
import type { PublicDealershipWithSales } from '@/types/sales';

interface LocationSalesWhatsAppCardProps {
  allDealershipsCount?: number;
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'S';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function LocationSalesWhatsAppCard({
  allDealershipsCount,
}: LocationSalesWhatsAppCardProps) {
  const { location, isLoading: isLocationLoading } = useUserLocation();
  const sharedContext = useOptionalLocationSalesDiscovery();

  const [localResults, setLocalResults] = useState<PublicDealershipWithSales[]>([]);
  const [localLoadedKey, setLocalLoadedKey] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [localRetryCount, setLocalRetryCount] = useState(0);
  const activeFetchIdRef = useRef(0);

  const regencyId = location?.regencyId ?? null;
  const shouldFetchLocally = !sharedContext && Boolean(regencyId);

  useEffect(() => {
    if (!shouldFetchLocally || !regencyId) {
      return;
    }

    const requestKey = `${regencyId}:${localRetryCount}`;
    const currentFetchId = ++activeFetchIdRef.current;
    let isMounted = true;

    void (async () => {
      try {
        const res = await discoverDealershipsWithSalesByRegencyAction(regencyId);
        if (!isMounted || activeFetchIdRef.current !== currentFetchId) return;

        if (res.success && res.data) {
          setLocalResults(res.data);
          setLocalError(null);
        } else {
          setLocalResults([]);
          setLocalError(res.error || dealershipCopy.contact.salesLoadErrorFallback);
        }
      } catch (err) {
        if (!isMounted || activeFetchIdRef.current !== currentFetchId) return;
        console.error('Error loading sales contacts by regency:', err);
        setLocalResults([]);
        setLocalError(dealershipCopy.contact.salesLoadErrorFallback);
      } finally {
        if (isMounted && activeFetchIdRef.current === currentFetchId) {
          setLocalLoadedKey(requestKey);
        }
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [shouldFetchLocally, regencyId, localRetryCount]);

  const handleOpenLocationSelector = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event(OPEN_LOCATION_MODAL_EVENT));
    }
  }, []);

  const handleRetry = useCallback(() => {
    if (sharedContext) {
      sharedContext.retry();
    } else {
      setLocalRetryCount((prev) => prev + 1);
    }
  }, [sharedContext]);

  const dealershipsWithSales = sharedContext
    ? sharedContext.dealershipsWithSales
    : regencyId
      ? localResults
      : [];

  const isFetching = sharedContext
    ? sharedContext.isFetching
    : Boolean(regencyId) && localLoadedKey !== `${regencyId}:${localRetryCount}`;

  const error = sharedContext ? sharedContext.error : regencyId ? localError : null;

  const t = dealershipCopy.contact;
  const locCopy = dealershipCopy.locationDiscovery;

  return (
    <Card
      variant="canvas"
      padding="lg"
      className="border-t-4 border-t-primary"
      aria-busy={isLocationLoading || isFetching}
    >
      <div className="mb-4">
        <h2 className="text-xl font-bold text-ink mb-1.5 font-heading">{t.whatsappTitle}</h2>
        <p className="text-sm text-body leading-relaxed">{t.whatsappDescription}</p>
      </div>

      {/* Loading State */}
      {(isLocationLoading || isFetching) && (
        <div className="space-y-3 animate-pulse" aria-label="Memuat kontak sales">
          <div className="h-4 bg-neutral-2 w-2/3" />
          <div className="border border-hairline p-3.5 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-neutral-2 shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-neutral-2 w-1/2" />
                <div className="h-3 bg-neutral-2 w-1/3" />
              </div>
            </div>
            <div className="h-11 bg-neutral-2 w-full" />
          </div>
        </div>
      )}

      {/* No Location Selected State */}
      {!isLocationLoading && !location && (
        <div className="bg-neutral-2/70 border border-hairline p-4 sm:p-5 space-y-4">
          <p className="text-sm text-body leading-relaxed">{t.salesNoLocationMessage}</p>
          <Button
            type="button"
            variant="primary"
            fullWidth
            size="md"
            onClick={handleOpenLocationSelector}
            className="min-h-[44px] cursor-pointer"
          >
            {t.salesSelectLocationCta}
          </Button>
        </div>
      )}

      {/* Active Location Header */}
      {!isLocationLoading && location && !isFetching && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-neutral-2/70 border border-hairline px-3.5 py-2.5 text-xs">
            <div className="min-w-0">
              <span className="text-muted block text-[11px] uppercase tracking-wider font-semibold">
                {locCopy.activeLocationLabel}
              </span>
              <span className="font-bold text-ink break-words">{location.regencyName}</span>
            </div>
            <button
              type="button"
              onClick={handleOpenLocationSelector}
              className="text-xs font-semibold text-primary hover:underline cursor-pointer min-h-[36px] px-2 -mr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {locCopy.changeLocation}
            </button>
          </div>

          {/* Error State */}
          {error && (
            <div
              role="alert"
              className="border border-red-200 bg-red-50 p-4 space-y-3 text-sm text-status-error"
            >
              <p className="font-medium leading-relaxed">{error}</p>
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleRetry}
                  className="min-h-[40px] cursor-pointer"
                >
                  {t.salesRetryCta}
                </Button>
                <button
                  type="button"
                  onClick={handleOpenLocationSelector}
                  className="text-xs font-semibold text-primary hover:underline cursor-pointer min-h-[40px] px-1"
                >
                  {locCopy.changeLocation}
                </button>
              </div>
            </div>
          )}

          {/* Empty State: No Dealership Serves This Regency */}
          {!error && dealershipsWithSales.length === 0 && (
            <div className="border border-hairline bg-neutral-2/40 p-4 sm:p-5 space-y-3">
              <h3 className="text-sm font-bold text-ink font-heading">
                {locCopy.emptyDealershipsTitle}
              </h3>
              <p className="text-xs text-body leading-relaxed">
                {locCopy.emptyDealershipsMessage.replace('{regencyName}', location.regencyName)}
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handleOpenLocationSelector}
                  className="text-xs font-semibold text-primary hover:underline cursor-pointer min-h-[36px]"
                >
                  {locCopy.changeLocation}
                </button>
                {typeof allDealershipsCount === 'number' && allDealershipsCount > 0 && (
                  <a
                    href="#lokasi-showroom"
                    className="text-xs font-semibold text-ink hover:text-primary hover:underline min-h-[36px] inline-flex items-center"
                  >
                    Lihat Semua Lokasi Showroom ({allDealershipsCount})
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Matched Dealerships Grouped with Active Salespeople */}
          {!error && dealershipsWithSales.length > 0 && (
            <div className="space-y-5">
              {dealershipsWithSales.map(({ dealership, salesReps }) => {
                const activeReps = salesReps.filter((rep) => rep.isActive);
                const dealerFallbackUrl = buildDealershipWhatsAppUrl(
                  dealership.name,
                  dealership.whatsappNumber,
                  location.regencyName
                );

                return (
                  <div
                    key={dealership.id}
                    className="border border-hairline bg-canvas p-4 space-y-3.5"
                    data-testid={`sales-dealership-group-${dealership.id}`}
                  >
                    {/* Dealership Group Header */}
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 border-b border-hairline pb-2.5">
                      <div className="min-w-0">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-primary block">
                          {dealership.city}
                        </span>
                        <h3 className="text-sm sm:text-base font-bold text-ink font-heading break-words">
                          {dealership.name}
                        </h3>
                      </div>
                      {dealership.isSynthetic && (
                        <Badge variant="warning" size="sm" className="self-start shrink-0">
                          {dealershipCopy.adminSettings.syntheticBadge}
                        </Badge>
                      )}
                    </div>

                    {/* Active Salespeople List */}
                    {activeReps.length > 0 ? (
                      <ul className="space-y-3" aria-label={`Daftar sales ${dealership.name}`}>
                        {activeReps.map((rep) => {
                          const waUrl = buildSalesWhatsAppUrl(
                            rep.name,
                            rep.whatsappNumber,
                            location.regencyName
                          );
                          const photoSrc = rep.photoUrl
                            ? getStorageImageUrl(rep.photoUrl, '', 'sales-reps')
                            : '';

                          return (
                            <li
                              key={rep.id}
                              className="bg-neutral-2/40 border border-hairline p-3 space-y-3"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                {photoSrc ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={photoSrc}
                                    alt={rep.name}
                                    width={44}
                                    height={44}
                                    className="w-11 h-11 rounded-full object-cover border border-hairline shrink-0 bg-canvas"
                                  />
                                ) : (
                                  <div
                                    aria-hidden="true"
                                    className="w-11 h-11 rounded-full bg-surface-alt text-white text-xs font-bold flex items-center justify-center shrink-0"
                                  >
                                    {getInitials(rep.name)}
                                  </div>
                                )}
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-bold text-ink leading-snug break-words">
                                    {rep.name}
                                  </p>
                                  {rep.position && (
                                    <p className="text-xs text-muted leading-snug break-words mt-0.5">
                                      {rep.position}
                                    </p>
                                  )}
                                </div>
                              </div>

                              {waUrl ? (
                                <a
                                  href={waUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="w-full min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-primary [@media(hover:hover)]:hover:bg-primary-hover active:bg-primary-hover transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 text-center"
                                >
                                  {`${t.salesChatCtaPrefix} ${rep.name} ${t.salesChatCtaSuffix}`}
                                </a>
                              ) : (
                                <p className="text-xs text-muted italic">
                                  {t.salesUnavailableMessage}
                                </p>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    ) : dealerFallbackUrl ? (
                      /* Fallback: Dealership-level WhatsApp when no active salespeople exist */
                      <div className="bg-neutral-2/50 border border-hairline p-3.5 space-y-3">
                        <div>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
                            {t.salesDealerFallbackLabel}
                          </span>
                          <p className="text-xs text-body leading-relaxed mt-1">
                            {t.salesDealerFallbackDescription}
                          </p>
                        </div>
                        <a
                          href={dealerFallbackUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-status-success [@media(hover:hover)]:hover:bg-green-700 active:bg-green-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-status-success focus-visible:ring-offset-2 text-center"
                        >
                          {t.salesDealerFallbackCta}
                        </a>
                      </div>
                    ) : (
                      /* Fallback: Neither active salesperson nor dealership WhatsApp exists */
                      <div className="bg-neutral-2/40 border border-hairline p-3.5">
                        <p className="text-xs text-body leading-relaxed">
                          {t.salesUnavailableMessage}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
