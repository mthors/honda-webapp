import { describe, it, expect } from 'vitest';
import { formatCategoryName, formatCategoryDescription } from './category';

describe('Catalog Category Display Formatters', () => {
  it('renames Cub / Bebek to Cub by slug or legacy label', () => {
    expect(formatCategoryName('Cub / Bebek', 'cub')).toBe('Cub');
    expect(formatCategoryName('Cub / Bebek')).toBe('Cub');
    expect(formatCategoryName('cub / bebek', 'cub')).toBe('Cub');
    expect(formatCategoryName('Matic', 'matic')).toBe('Matic');
    expect(formatCategoryName('Sport', 'sport')).toBe('Sport');
    expect(formatCategoryName('Kendaraan Listrik (EV)', 'ev')).toBe('Kendaraan Listrik (EV)');
  });

  it('removes legacy bebek wording from Cub category descriptions', () => {
    expect(
      formatCategoryDescription(
        'Motor bebek legendaris tangguh dan efisien untuk segala medan.',
        'cub'
      )
    ).toBe('Motor Cub legendaris tangguh dan efisien untuk segala medan.');
    expect(formatCategoryDescription(null, 'cub')).toBeNull();
    expect(formatCategoryDescription('Skutik harian lincah.', 'matic')).toBe(
      'Skutik harian lincah.'
    );
  });
});
