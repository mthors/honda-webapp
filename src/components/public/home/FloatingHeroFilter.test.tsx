import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FloatingHeroFilter } from './FloatingHeroFilter';
import type { CatalogCategory, CatalogModelSummary } from '@/types/catalog';

const mockPush = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

describe('FloatingHeroFilter Component', () => {
  const mockCategories: CatalogCategory[] = [
    { id: 'cat-sport', name: 'Sport', slug: 'sport', description: 'Performa tinggi.', sortOrder: 3 },
    { id: 'cat-matic', name: 'Matic', slug: 'matic', description: 'Skutik harian.', sortOrder: 1 },
    {
      id: 'cat-cub',
      name: 'Cub / Bebek',
      slug: 'cub',
      description: 'Motor bebek legendaris.',
      sortOrder: 2,
    },
    {
      id: 'cat-ev',
      name: 'Kendaraan Listrik (EV)',
      slug: 'ev',
      description: 'Ramah lingkungan.',
      sortOrder: 4,
    },
  ];

  const mockModels: CatalogModelSummary[] = [
    {
      id: 'm-vario',
      name: 'Vario 160',
      slug: 'vario-160',
      shortDescription: null,
      engineCc: 160,
      transmission: 'Otomatis',
      isFeatured: true,
      isNew: false,
      category: { id: 'cat-matic', name: 'Matic', slug: 'matic' },
      primaryImage: null,
      startingPriceIdr: 27500000,
    },
    {
      id: 'm-beat',
      name: 'beAT',
      slug: 'beat',
      shortDescription: null,
      engineCc: 110,
      transmission: 'Otomatis',
      isFeatured: true,
      isNew: false,
      category: { id: 'cat-matic', name: 'Matic', slug: 'matic' },
      primaryImage: null,
      startingPriceIdr: 18500000,
    },
    {
      id: 'm-supra',
      name: 'Supra X 125',
      slug: 'supra-x-125',
      shortDescription: null,
      engineCc: 125,
      transmission: 'Manual',
      isFeatured: false,
      isNew: false,
      category: { id: 'cat-cub', name: 'Cub / Bebek', slug: 'cub' },
      primaryImage: null,
      startingPriceIdr: 19500000,
    },
    {
      id: 'm-adv',
      name: 'ADV 160',
      slug: 'adv-160',
      shortDescription: null,
      engineCc: 160,
      transmission: 'Otomatis',
      isFeatured: false,
      isNew: false,
      category: { id: 'cat-matic', name: 'Matic', slug: 'matic' },
      primaryImage: null,
      startingPriceIdr: 36500000,
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('sorts category, model, and engine dropdown options alphabetically (A-Z, case-insensitive) while keeping default options on top', () => {
    render(<FloatingHeroFilter categories={mockCategories} models={mockModels} />);

    // 1. Category dropdown
    const categorySelect = screen.getByLabelText('Kategori Motor') as HTMLSelectElement;
    const categoryLabels = Array.from(categorySelect.options).map((o) => o.textContent);
    expect(categoryLabels).toEqual([
      'Semua Kategori',
      'Cub',
      'Kendaraan Listrik (EV)',
      'Matic',
      'Sport',
    ]);

    // Ensure underlying slug value for Cub is preserved
    const cubOption = Array.from(categorySelect.options).find((o) => o.textContent === 'Cub');
    expect(cubOption?.value).toBe('cub');

    // 2. Model dropdown (case-insensitive A-Z: ADV 160, beAT, Supra X 125, Vario 160)
    const modelSelect = screen.getByLabelText('Pilih Model') as HTMLSelectElement;
    const modelLabels = Array.from(modelSelect.options).map((o) => o.textContent);
    expect(modelLabels).toEqual([
      'Semua Model Honda',
      'ADV 160 (Matic)',
      'beAT (Matic)',
      'Supra X 125 (Cub)',
      'Vario 160 (Matic)',
    ]);

    // Ensure "Bebek" never appears anywhere in the filter
    expect(screen.queryByText(/Bebek/i)).not.toBeInTheDocument();

    // 3. Engine capacity dropdown
    const engineSelect = screen.getByLabelText('Kapasitas Mesin') as HTMLSelectElement;
    const engineLabels = Array.from(engineSelect.options).map((o) => o.textContent);
    expect(engineLabels).toEqual([
      'Semua Kapasitas',
      '110 cc (Irit Harian)',
      '125 cc (Lincah & Bertenaga)',
      '150 cc (Sport & Touring)',
      '160 cc (Premium eSP+)',
    ]);
  });

  it('preserves category filtering and search navigation behavior with sorted options', () => {
    render(<FloatingHeroFilter categories={mockCategories} models={mockModels} />);

    const categorySelect = screen.getByLabelText('Kategori Motor');
    fireEvent.change(categorySelect, { target: { value: 'cub' } });

    const modelSelect = screen.getByLabelText('Pilih Model') as HTMLSelectElement;
    const modelLabels = Array.from(modelSelect.options).map((o) => o.textContent);
    expect(modelLabels).toEqual(['Semua Model Honda', 'Supra X 125 (Cub)']);

    fireEvent.change(modelSelect, { target: { value: 'Supra X 125' } });
    fireEvent.click(screen.getByRole('button', { name: /Cari Motor/i }));

    expect(mockPush).toHaveBeenCalledWith('/motor?kategori=cub&q=Supra+X+125');
  });
});
