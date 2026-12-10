import { ConflictException, NotFoundException } from '@nestjs/common';
import type { PrismaClient } from '@prisma/client';

export type TaskPriceControlInput = {
  budget: number | null;
  coefficient: number;
  marge: number | null;
  taches: { prixVenduHT: number | null }[];
};

export type TaskPriceControl = {
  prixVenteHT: number;
  totalTachesHT: number;
  ecartTachesHT: number;
  montantsTachesCoherents: boolean;
};

type TaskPriceControlReader = Pick<PrismaClient, 'chantier'>;

function roundMoney(amount: number) {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function calculateTaskPriceControl(
  input: TaskPriceControlInput,
): TaskPriceControl {
  const prixVenteHT = roundMoney(
    (input.budget ?? 0) * input.coefficient + (input.marge ?? 0),
  );
  const totalTachesHT = roundMoney(
    input.taches.reduce((total, tache) => total + (tache.prixVenduHT ?? 0), 0),
  );
  const ecartTachesHT = roundMoney(totalTachesHT - prixVenteHT);

  return {
    prixVenteHT,
    totalTachesHT,
    ecartTachesHT,
    montantsTachesCoherents: ecartTachesHT === 0,
  };
}

export function assertTaskPriceCoherence(control: TaskPriceControl) {
  if (!control.montantsTachesCoherents) {
    throw new ConflictException(
      `La somme des tâches (${control.totalTachesHT.toFixed(2)} € HT) doit correspondre au prix de vente (${control.prixVenteHT.toFixed(2)} € HT). L accès aux situations et aux dépenses est bloqué.`,
    );
  }
}

export async function assertChantierTaskPriceCoherence(
  prisma: TaskPriceControlReader,
  chantierId: string,
  companyId: string,
) {
  const chantier = await prisma.chantier.findFirst({
    where: { id: chantierId, companyId },
    select: {
      budget: true,
      coefficient: true,
      marge: true,
      taches: { select: { prixVenduHT: true } },
    },
  });
  if (!chantier) throw new NotFoundException('Chantier introuvable');

  const control = calculateTaskPriceControl(chantier);
  assertTaskPriceCoherence(control);
  return control;
}
