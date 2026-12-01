import { prisma } from '../lib/db.js';

export function getSummary(countryCode) {
  return prisma.wikipediaSummary.findUnique({ where: { countryCode } });
}

export function saveSummary(countryCode, summary) {
  const data = { ...summary, fetchedAt: new Date() };
  return prisma.wikipediaSummary.upsert({
    where: { countryCode },
    create: { countryCode, ...data },
    update: data,
  });
}

export async function getCodesWithSummary() {
  const rows = await prisma.wikipediaSummary.findMany({ select: { countryCode: true } });
  return new Set(rows.map((r) => r.countryCode));
}
