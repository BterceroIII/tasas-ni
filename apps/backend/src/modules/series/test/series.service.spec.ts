import { BadRequestException } from '@nestjs/common';
import { Prisma } from 'src/generated/prisma/client';
import { SeriesService } from '../series.service';

const day = (text: string) => new Date(text);
const value = (period: string, amount: string) => ({
  period: day(period),
  value: new Prisma.Decimal(amount),
});

describe('SeriesService', () => {
  const series = { findByCode: jest.fn(), findOrCreate: jest.fn() };
  const observations = { findCurrentByRange: jest.fn(), createMany: jest.fn() };
  const service = new SeriesService(series as never, observations as never);

  beforeEach(() => {
    jest.resetAllMocks();
    observations.createMany.mockImplementation((rows: unknown[]) =>
      Promise.resolve(rows.length),
    );
  });

  it('saves only new and corrected values', async () => {
    observations.findCurrentByRange.mockResolvedValue([
      { ...value('2026-01-01', '22.9'), revision: 1 },
      { ...value('2026-01-02', '23.0'), revision: 2 },
    ]);

    const saved = await service.saveObservations('series', 'document', [
      value('2026-01-03', '23.2'), // new
      value('2026-01-01', '22.9000'), // same
      value('2026-01-02', '23.1'), // corrected
    ]);

    expect(saved).toBe(2);
    expect(observations.findCurrentByRange).toHaveBeenCalledWith(
      'series',
      day('2026-01-01'),
      day('2026-01-03'),
    );
    expect(observations.createMany).toHaveBeenCalledWith([
      expect.objectContaining({ period: day('2026-01-03'), revision: 1 }),
      expect.objectContaining({ period: day('2026-01-02'), revision: 3 }),
    ]);
  });

  it('does not take extra decimals as a correction', async () => {
    observations.findCurrentByRange.mockResolvedValue([
      { ...value('2026-01-01', '22.9797'), revision: 1 },
    ]);

    const saved = await service.saveObservations('series', 'document', [
      value('2026-01-01', '22.97971'),
    ]);

    expect(saved).toBe(0);
    expect(observations.createMany).not.toHaveBeenCalled();
  });

  it('rejects a series whose unit changed', async () => {
    series.findOrCreate.mockResolvedValue({ unit: 'USD por EUR' });

    await expect(
      service.findOrCreate({
        code: 'FX_EUR_BUY',
        unit: 'EUR por USD',
      } as never),
    ).rejects.toThrow('FX_EUR_BUY');
  });

  it('accepts a range of exactly 5 years and rejects one more day', async () => {
    series.findByCode.mockResolvedValue({ id: 'series' });
    observations.findCurrentByRange.mockResolvedValue([]);

    await expect(
      service.findObservations('A', '2021-01-01', '2026-01-01'),
    ).resolves.toEqual([]);
    await expect(
      service.findObservations('A', '2021-01-01', '2026-01-02'),
    ).rejects.toThrow(BadRequestException);
  });
});
