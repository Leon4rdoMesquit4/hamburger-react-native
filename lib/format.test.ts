import { formatBRL, formatPhone, formatMinutes } from './format';

describe('formatBRL', () => {
  it('formats integer cents to BRL string', () => {
    expect(formatBRL(2890)).toBe('R$ 28,90');
    expect(formatBRL(100)).toBe('R$ 1,00');
    expect(formatBRL(0)).toBe('R$ 0,00');
  });

  it('formats large values with thousand separator', () => {
    expect(formatBRL(123456)).toBe('R$ 1.234,56');
  });
});

describe('formatPhone', () => {
  it('formats Brazilian mobile with mask', () => {
    expect(formatPhone('11999998888')).toBe('(11) 99999-8888');
  });

  it('returns input unchanged when too short', () => {
    expect(formatPhone('119999')).toBe('119999');
  });
});

describe('formatMinutes', () => {
  it('renders minutes label', () => {
    expect(formatMinutes(1)).toBe('~1 min');
    expect(formatMinutes(15)).toBe('~15 min');
  });
});
