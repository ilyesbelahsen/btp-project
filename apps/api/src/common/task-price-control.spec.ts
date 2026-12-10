import { ConflictException } from '@nestjs/common';
import {
  assertTaskPriceCoherence,
  calculateTaskPriceControl,
} from './task-price-control';

describe('task price control', () => {
  it('accepts totals that match after rounding to cents', () => {
    const control = calculateTaskPriceControl({
      budget: 100,
      coefficient: 1.2,
      marge: 0,
      taches: [{ prixVenduHT: 119.995 }],
    });

    expect(control).toMatchObject({
      prixVenteHT: 120,
      totalTachesHT: 120,
      ecartTachesHT: 0,
      montantsTachesCoherents: true,
    });
    expect(() => assertTaskPriceCoherence(control)).not.toThrow();
  });

  it('blocks access when task totals differ from the selling price', () => {
    const control = calculateTaskPriceControl({
      budget: 100,
      coefficient: 1,
      marge: 0,
      taches: [{ prixVenduHT: 99.99 }],
    });

    expect(control.montantsTachesCoherents).toBe(false);
    expect(() => assertTaskPriceCoherence(control)).toThrow(ConflictException);
  });
});
