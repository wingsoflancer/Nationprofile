import { prisma } from '../lib/db.js';

export function startRun(source) {
  return prisma.syncRun.create({ data: { source, status: 'running' } });
}

export function finishRun(id, { status, rowsUpdated = 0, error = null }) {
  return prisma.syncRun.update({
    where: { id },
    data: { status, rowsUpdated, error, finishedAt: new Date() },
  });
}

export function lastSuccessfulRun(source) {
  return prisma.syncRun.findFirst({
    where: { source, status: 'success' },
    orderBy: { finishedAt: 'desc' },
  });
}

export function recentRuns(limit = 10) {
  return prisma.syncRun.findMany({ orderBy: { startedAt: 'desc' }, take: limit });
}

/** Runs left as "running" by a crash or restart are marked failed at startup. */
export function failAbandonedRuns() {
  return prisma.syncRun.updateMany({
    where: { status: 'running' },
    data: { status: 'failed', error: 'Interrupted (server stopped during the sync)', finishedAt: new Date() },
  });
}
