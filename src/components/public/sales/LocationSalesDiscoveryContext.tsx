'use client';

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { useUserLocation } from '@/lib/sales/useUserLocation';
import { discoverDealershipsWithSalesByRegencyAction } from '@/lib/sales/actions';
import type { PublicDealershipWithSales } from '@/types/sales';

export interface LocationSalesDiscoveryContextValue {
  dealershipsWithSales: PublicDealershipWithSales[];
  isFetching: boolean;
  error: string | null;
  retry: () => void;
}

const LocationSalesDiscoveryContext = createContext<LocationSalesDiscoveryContextValue | null>(
  null
);

export function LocationSalesDiscoveryProvider({ children }: { children: React.ReactNode }) {
  const { location } = useUserLocation();
  const [dealershipsWithSales, setDealershipsWithSales] = useState<PublicDealershipWithSales[]>([]);
  const [loadedRegencyId, setLoadedRegencyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const activeFetchIdRef = useRef(0);
  const regencyId = location?.regencyId ?? null;

  const isFetching = Boolean(regencyId) && loadedRegencyId !== `${regencyId}:${retryCount}`;

  useEffect(() => {
    if (!regencyId) {
      return;
    }

    const requestKey = `${regencyId}:${retryCount}`;
    const currentFetchId = ++activeFetchIdRef.current;
    let isMounted = true;

    void (async () => {
      try {
        const res = await discoverDealershipsWithSalesByRegencyAction(regencyId);
        if (!isMounted || activeFetchIdRef.current !== currentFetchId) return;

        if (res.success && res.data) {
          setDealershipsWithSales(res.data);
          setError(null);
        } else {
          setDealershipsWithSales([]);
          setError(res.error || 'Gagal memuat data dealer dan kontak sales untuk wilayah Anda.');
        }
      } catch (err) {
        if (!isMounted || activeFetchIdRef.current !== currentFetchId) return;
        console.error('Error discovering dealerships with sales:', err);
        setDealershipsWithSales([]);
        setError('Terjadi kendala sistem saat memuat data dealer dan kontak sales.');
      } finally {
        if (isMounted && activeFetchIdRef.current === currentFetchId) {
          setLoadedRegencyId(requestKey);
        }
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [regencyId, retryCount]);

  const retry = useCallback(() => {
    setRetryCount((prev) => prev + 1);
  }, []);

  return (
    <LocationSalesDiscoveryContext.Provider
      value={{
        dealershipsWithSales: regencyId ? dealershipsWithSales : [],
        isFetching,
        error: regencyId ? error : null,
        retry,
      }}
    >
      {children}
    </LocationSalesDiscoveryContext.Provider>
  );
}

export function useOptionalLocationSalesDiscovery(): LocationSalesDiscoveryContextValue | null {
  return useContext(LocationSalesDiscoveryContext);
}
