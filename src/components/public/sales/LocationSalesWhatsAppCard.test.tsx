import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LocationSalesWhatsAppCard } from './LocationSalesWhatsAppCard';
import { LocationSalesDiscoveryProvider } from './LocationSalesDiscoveryContext';
import { LocationDealershipDiscovery } from './LocationDealershipDiscovery';
import { OPEN_LOCATION_MODAL_EVENT } from './FirstVisitLocationModal';
import * as useUserLocationModule from '@/lib/sales/useUserLocation';
import * as salesActions from '@/lib/sales/actions';
import type { PublicDealershipWithSales, ProvinceItem, RegencyItem } from '@/types/sales';
import type { DealershipItem } from '@/types/dealership';

vi.mock('@/lib/sales/useUserLocation', () => ({
  useUserLocation: vi.fn(),
}));

vi.mock('@/lib/sales/actions', () => ({
  discoverDealershipsWithSalesByRegencyAction: vi.fn(),
  discoverDealershipsByRegencyAction: vi.fn(),
}));

describe('LocationSalesWhatsAppCard Component', () => {
  const sidoarjoLocation = {
    provinceId: 'jawa-timur',
    provinceName: 'Jawa Timur',
    regencyId: 'kab-sidoarjo',
    regencyName: 'Kabupaten Sidoarjo',
    lastActivityAt: Date.now(),
  };

  const surabayaLocation = {
    provinceId: 'jawa-timur',
    provinceName: 'Jawa Timur',
    regencyId: 'kota-surabaya',
    regencyName: 'Kota Surabaya',
    lastActivityAt: Date.now(),
  };

  const dealershipSidoarjo: DealershipItem = {
    id: 'd-sidoarjo',
    name: 'Honda Satrya Sidoarjo Sentral',
    code: 'satrya-sidoarjo',
    city: 'Sidoarjo',
    address: 'Jl. Raya Sidoarjo No. 1',
    phone: '031-8941234',
    whatsappNumber: '0812-9999-0001',
    openingHours: '08:00 - 17:00',
    isSynthetic: false,
    isActive: true,
    sortOrder: 1,
    createdAt: '',
    updatedAt: '',
  };

  const dealershipSurabaya: DealershipItem = {
    id: 'd-surabaya',
    name: 'Honda Satrya Surabaya Selatan',
    code: 'satrya-surabaya',
    city: 'Surabaya',
    address: 'Jl. Ahmad Yani No. 2',
    phone: null,
    whatsappNumber: null,
    openingHours: null,
    isSynthetic: false,
    isActive: true,
    sortOrder: 2,
    createdAt: '',
    updatedAt: '',
  };

  const mockLocationState = (location: typeof sidoarjoLocation | null) => {
    vi.mocked(useUserLocationModule.useUserLocation).mockReturnValue({
      location,
      isLoading: false,
      setLocation: vi.fn(),
      clearLocation: vi.fn(),
      touchActivity: vi.fn(),
    });
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('1 & 2. displays prompt when no location is selected and opens existing location selector on click', () => {
    mockLocationState(null);
    const openModalListener = vi.fn();
    window.addEventListener(OPEN_LOCATION_MODAL_EVENT, openModalListener);

    render(<LocationSalesWhatsAppCard allDealershipsCount={3} />);

    expect(
      screen.getByText(
        /Silakan pilih wilayah domisili Anda untuk melihat kontak sales yang melayani area tersebut\./i
      )
    ).toBeInTheDocument();

    // Must not render any generic central phone number
    expect(screen.queryByText(/\+6281234567890/)).not.toBeInTheDocument();

    const selectBtn = screen.getByRole('button', { name: 'Pilih Lokasi' });
    fireEvent.click(selectBtn);

    expect(openModalListener).toHaveBeenCalledTimes(1);
    window.removeEventListener(OPEN_LOCATION_MODAL_EVENT, openModalListener);
  });

  it('3, 10 & 11. renders one dealership with one salesperson, photo, position, normalized phone, and encoded prefilled message', async () => {
    mockLocationState(surabayaLocation);

    const payload: PublicDealershipWithSales[] = [
      {
        dealership: dealershipSurabaya,
        salesReps: [
          {
            id: 'sr-dewi',
            dealershipId: dealershipSurabaya.id,
            name: 'Dewi',
            whatsappNumber: '+62 857-7361-812736',
            photoUrl: 'https://cdn.example.com/dewi.webp',
            position: 'Senior Sales Consultant',
            isActive: true,
            sortOrder: 1,
            createdAt: '',
            updatedAt: '',
          },
        ],
      },
    ];

    vi.mocked(salesActions.discoverDealershipsWithSalesByRegencyAction).mockResolvedValue({
      success: true,
      data: payload,
    });

    render(<LocationSalesWhatsAppCard />);

    await waitFor(() => {
      expect(screen.getByText('Honda Satrya Surabaya Selatan')).toBeInTheDocument();
    });

    expect(screen.getByText('Dewi')).toBeInTheDocument();
    expect(screen.getByText('Senior Sales Consultant')).toBeInTheDocument();

    const photo = screen.getByRole('img', { name: 'Dewi' });
    expect(photo).toHaveAttribute('src', 'https://cdn.example.com/dewi.webp');

    const waLink = screen.getByRole('link', { name: 'Chat Dewi via WhatsApp' });
    expect(waLink).toHaveAttribute('target', '_blank');
    expect(waLink).toHaveAttribute('rel', 'noopener noreferrer');

    const href = waLink.getAttribute('href') || '';
    expect(href).toMatch(/^https:\/\/wa\.me\/628577361812736\?text=/);
    const parsedUrl = new URL(href);
    expect(parsedUrl.searchParams.get('text')).toBe(
      'Halo Dewi, saya berdomisili di Kota Surabaya dan ingin menanyakan informasi motor Honda.'
    );
  });

  it('4 & 6. renders all active salespeople for a dealership and excludes inactive salespeople', async () => {
    mockLocationState(sidoarjoLocation);

    const payload: PublicDealershipWithSales[] = [
      {
        dealership: dealershipSidoarjo,
        salesReps: [
          {
            id: 'sr-budi',
            dealershipId: dealershipSidoarjo.id,
            name: 'Budi',
            whatsappNumber: '0851-2345-5678',
            photoUrl: null,
            position: null,
            isActive: true,
            sortOrder: 1,
            createdAt: '',
            updatedAt: '',
          },
          {
            id: 'sr-dwi',
            dealershipId: dealershipSidoarjo.id,
            name: 'Dwi',
            whatsappNumber: '6289654167287',
            photoUrl: null,
            position: 'Sales Executive',
            isActive: true,
            sortOrder: 2,
            createdAt: '',
            updatedAt: '',
          },
          {
            id: 'sr-inactive',
            dealershipId: dealershipSidoarjo.id,
            name: 'Rudi Nonaktif',
            whatsappNumber: '6281111111111',
            photoUrl: null,
            position: null,
            isActive: false,
            sortOrder: 3,
            createdAt: '',
            updatedAt: '',
          },
        ],
      },
    ];

    vi.mocked(salesActions.discoverDealershipsWithSalesByRegencyAction).mockResolvedValue({
      success: true,
      data: payload,
    });

    render(<LocationSalesWhatsAppCard />);

    await waitFor(() => {
      expect(screen.getByRole('link', { name: 'Chat Budi via WhatsApp' })).toBeInTheDocument();
    });

    expect(screen.getByRole('link', { name: 'Chat Dwi via WhatsApp' })).toBeInTheDocument();
    expect(screen.queryByText('Rudi Nonaktif')).not.toBeInTheDocument();

    expect(screen.getByRole('link', { name: 'Chat Budi via WhatsApp' })).toHaveAttribute(
      'href',
      expect.stringContaining('https://wa.me/6285123455678?text=')
    );
    expect(screen.getByRole('link', { name: 'Chat Dwi via WhatsApp' })).toHaveAttribute(
      'href',
      expect.stringContaining('https://wa.me/6289654167287?text=')
    );
  });

  it('5. displays multiple dealerships serving one regency with salespeople grouped under each dealership', async () => {
    mockLocationState(sidoarjoLocation);

    const payload: PublicDealershipWithSales[] = [
      {
        dealership: dealershipSidoarjo,
        salesReps: [
          {
            id: 'sr-budi',
            dealershipId: dealershipSidoarjo.id,
            name: 'Budi',
            whatsappNumber: '6285123455678',
            photoUrl: null,
            position: null,
            isActive: true,
            sortOrder: 1,
            createdAt: '',
            updatedAt: '',
          },
        ],
      },
      {
        dealership: dealershipSurabaya,
        salesReps: [
          {
            id: 'sr-dewi',
            dealershipId: dealershipSurabaya.id,
            name: 'Dewi',
            whatsappNumber: '628577361812736',
            photoUrl: null,
            position: null,
            isActive: true,
            sortOrder: 1,
            createdAt: '',
            updatedAt: '',
          },
        ],
      },
    ];

    vi.mocked(salesActions.discoverDealershipsWithSalesByRegencyAction).mockResolvedValue({
      success: true,
      data: payload,
    });

    render(<LocationSalesWhatsAppCard />);

    await waitFor(() => {
      expect(screen.getByTestId('sales-dealership-group-d-sidoarjo')).toBeInTheDocument();
      expect(screen.getByTestId('sales-dealership-group-d-surabaya')).toBeInTheDocument();
    });

    const sidoarjoGroup = screen.getByTestId('sales-dealership-group-d-sidoarjo');
    const surabayaGroup = screen.getByTestId('sales-dealership-group-d-surabaya');

    expect(sidoarjoGroup).toHaveTextContent('Honda Satrya Sidoarjo Sentral');
    expect(sidoarjoGroup).toHaveTextContent('Chat Budi via WhatsApp');
    expect(sidoarjoGroup).not.toHaveTextContent('Dewi');

    expect(surabayaGroup).toHaveTextContent('Honda Satrya Surabaya Selatan');
    expect(surabayaGroup).toHaveTextContent('Chat Dewi via WhatsApp');
    expect(surabayaGroup).not.toHaveTextContent('Budi');
  });

  it('8. falls back to dealership WhatsApp clearly labeled "WhatsApp Dealer" when no active salespeople exist', async () => {
    mockLocationState(sidoarjoLocation);

    const payload: PublicDealershipWithSales[] = [
      {
        dealership: dealershipSidoarjo, // has whatsappNumber: '0812-9999-0001'
        salesReps: [],
      },
    ];

    vi.mocked(salesActions.discoverDealershipsWithSalesByRegencyAction).mockResolvedValue({
      success: true,
      data: payload,
    });

    render(<LocationSalesWhatsAppCard />);

    await waitFor(() => {
      expect(screen.getByText('WhatsApp Dealer')).toBeInTheDocument();
    });

    const fallbackLink = screen.getByRole('link', { name: 'Chat WhatsApp Dealer' });
    expect(fallbackLink).toHaveAttribute('target', '_blank');
    expect(fallbackLink).toHaveAttribute(
      'href',
      expect.stringContaining('https://wa.me/6281299990001?text=')
    );
  });

  it('9. displays clear unavailable message when neither active salesperson nor dealership WhatsApp exists', async () => {
    mockLocationState(surabayaLocation);

    const payload: PublicDealershipWithSales[] = [
      {
        dealership: dealershipSurabaya, // whatsappNumber: null
        salesReps: [],
      },
    ];

    vi.mocked(salesActions.discoverDealershipsWithSalesByRegencyAction).mockResolvedValue({
      success: true,
      data: payload,
    });

    render(<LocationSalesWhatsAppCard />);

    await waitFor(() => {
      expect(
        screen.getByText(/Kontak WhatsApp sales maupun dealer untuk cabang ini belum tersedia/i)
      ).toBeInTheDocument();
    });

    expect(screen.queryByRole('link', { name: /WhatsApp/i })).not.toBeInTheDocument();
  });

  it('12. refreshes sales contacts when selected location changes', async () => {
    mockLocationState(sidoarjoLocation);

    vi.mocked(salesActions.discoverDealershipsWithSalesByRegencyAction)
      .mockResolvedValueOnce({
        success: true,
        data: [
          {
            dealership: dealershipSidoarjo,
            salesReps: [
              {
                id: 'sr-budi',
                dealershipId: dealershipSidoarjo.id,
                name: 'Budi',
                whatsappNumber: '6285123455678',
                photoUrl: null,
                position: null,
                isActive: true,
                sortOrder: 1,
                createdAt: '',
                updatedAt: '',
              },
            ],
          },
        ],
      })
      .mockResolvedValueOnce({
        success: true,
        data: [
          {
            dealership: dealershipSurabaya,
            salesReps: [
              {
                id: 'sr-dewi',
                dealershipId: dealershipSurabaya.id,
                name: 'Dewi',
                whatsappNumber: '628577361812736',
                photoUrl: null,
                position: null,
                isActive: true,
                sortOrder: 1,
                createdAt: '',
                updatedAt: '',
              },
            ],
          },
        ],
      });

    const { rerender } = render(<LocationSalesWhatsAppCard />);

    await waitFor(() => {
      expect(screen.getByRole('link', { name: 'Chat Budi via WhatsApp' })).toBeInTheDocument();
    });

    mockLocationState(surabayaLocation);
    rerender(<LocationSalesWhatsAppCard />);

    await waitFor(() => {
      expect(screen.getByRole('link', { name: 'Chat Dewi via WhatsApp' })).toBeInTheDocument();
    });
    expect(screen.queryByRole('link', { name: 'Chat Budi via WhatsApp' })).not.toBeInTheDocument();
  });

  it('13. shares a single query via LocationSalesDiscoveryProvider between LocationDealershipDiscovery and LocationSalesWhatsAppCard', async () => {
    mockLocationState(sidoarjoLocation);

    const provinces: ProvinceItem[] = [
      { id: 'jawa-timur', name: 'Jawa Timur', sortOrder: 1, isActive: true, createdAt: '', updatedAt: '' },
    ];
    const regencies: RegencyItem[] = [
      {
        id: 'kab-sidoarjo',
        provinceId: 'jawa-timur',
        name: 'Kabupaten Sidoarjo',
        type: 'kabupaten',
        sortOrder: 1,
        isActive: true,
        createdAt: '',
        updatedAt: '',
      },
    ];

    vi.mocked(salesActions.discoverDealershipsWithSalesByRegencyAction).mockResolvedValue({
      success: true,
      data: [
        {
          dealership: dealershipSidoarjo,
          salesReps: [
            {
              id: 'sr-budi',
              dealershipId: dealershipSidoarjo.id,
              name: 'Budi',
              whatsappNumber: '6285123455678',
              photoUrl: null,
              position: null,
              isActive: true,
              sortOrder: 1,
              createdAt: '',
              updatedAt: '',
            },
          ],
        },
      ],
    });

    render(
      <LocationSalesDiscoveryProvider>
        <LocationDealershipDiscovery
          provinces={provinces}
          regencies={regencies}
          allDealerships={[dealershipSidoarjo]}
        />
        <LocationSalesWhatsAppCard allDealershipsCount={1} />
      </LocationSalesDiscoveryProvider>
    );

    await waitFor(() => {
      expect(screen.getByRole('link', { name: 'Chat Budi via WhatsApp' })).toBeInTheDocument();
    });

    // Both discovery section and sales WhatsApp card received the dealership from ONE shared call
    expect(screen.getAllByText('Honda Satrya Sidoarjo Sentral').length).toBeGreaterThanOrEqual(2);
    expect(salesActions.discoverDealershipsWithSalesByRegencyAction).toHaveBeenCalledTimes(1);
    expect(salesActions.discoverDealershipsByRegencyAction).not.toHaveBeenCalled();
  });
});
