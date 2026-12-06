import type { PrismaClient } from '@prisma/client';

type SituationReader = Pick<PrismaClient, 'situation'>;

export async function findValidatedTaskProgress(
  prisma: SituationReader,
  chantierId: string,
  companyId: string,
) {
  const situations = await prisma.situation.findMany({
    where: { chantierId, companyId, statut: 'VALIDEE' },
    select: {
      lignes: {
        select: {
          tacheId: true,
          avancementCumule: true,
        },
      },
    },
  });
  return buildValidatedTaskProgressMap(situations);
}

export function buildValidatedTaskProgressMap(
  situations: Array<{
    lignes: Array<{ tacheId: string; avancementCumule: number }>;
  }>,
) {
  const progressByTask = new Map<string, number>();
  for (const situation of situations) {
    for (const line of situation.lignes) {
      progressByTask.set(
        line.tacheId,
        Math.max(progressByTask.get(line.tacheId) ?? 0, line.avancementCumule),
      );
    }
  }
  return progressByTask;
}

export function getAvancementMax(
  retenueGarantieActive: boolean,
  tauxRetenueGarantie: number,
) {
  return retenueGarantieActive ? 100 - tauxRetenueGarantie : 100;
}
