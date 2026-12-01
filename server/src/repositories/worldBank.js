import { prisma } from '../lib/db.js';

export function getValuesForCountry(countryCode) {
  return prisma.worldBankValue.findMany({ where: { countryCode }, orderBy: { year: 'asc' } });
}

/** Replace all stored values of one indicator in a single transaction. */
export async function replaceIndicator(indicator, rows) {
  const fetchedAt = new Date();
  await prisma.$transaction([
    prisma.worldBankValue.deleteMany({ where: { indicator } }),
    prisma.worldBankValue.createMany({ data: rows.map((r) => ({ ...r, fetchedAt })) }),
  ]);
}

/** Replace all stored values for one country (used when it was fetched on demand). */
export async function replaceCountry(countryCode, rows) {
  const fetchedAt = new Date();
  await prisma.$transaction([
    prisma.worldBankValue.deleteMany({ where: { countryCode } }),
    prisma.worldBankValue.createMany({
      data: rows.filter((r) => r.countryCode === countryCode).map((r) => ({ ...r, fetchedAt })),
    }),
  ]);
}
