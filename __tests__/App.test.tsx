import {formatCurrency} from '../src/shared/utils/currency';

describe('currency formatting', () => {
  it('formats INR values', () => {
    expect(formatCurrency(1234)).toContain('₹');
    expect(formatCurrency(1234)).toContain('1,234');
  });
});
