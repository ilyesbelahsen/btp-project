require('dotenv/config');

const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');

const confirmationFlag = '--confirm-local-demo-reset';
const isDryRun = process.argv.includes('--dry-run');
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is required');
}

const databaseUrl = new URL(connectionString);
if (!['localhost', '127.0.0.1', '::1'].includes(databaseUrl.hostname)) {
  throw new Error('This reset script can only run against a local database');
}

if (!isDryRun && !process.argv.includes(confirmationFlag)) {
  throw new Error(
    `Pass ${confirmationFlag} to confirm this local business-data reset`,
  );
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const roundMoney = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

function utcDate(year, month, day, hour = 12) {
  return new Date(Date.UTC(year, month, day, hour));
}

function addDays(date, days) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

async function getBusinessCounts(client, companyId) {
  const [
    chantiers,
    taches,
    pointages,
    depenses,
    fournisseurs,
    situations,
    factures,
    encaissements,
  ] = await Promise.all([
    client.chantier.count({ where: { companyId } }),
    client.tacheChantier.count({ where: { companyId } }),
    client.pointage.count({ where: { companyId } }),
    client.depense.count({ where: { companyId } }),
    client.fournisseur.count({ where: { companyId } }),
    client.situation.count({ where: { companyId } }),
    client.facture.count({ where: { companyId } }),
    client.encaissement.count({ where: { companyId } }),
  ]);
  return {
    chantiers,
    taches,
    pointages,
    depenses,
    fournisseurs,
    situations,
    factures,
    encaissements,
  };
}

async function clearBusinessData(tx, companyId) {
  await tx.encaissement.deleteMany({ where: { companyId } });
  await tx.facture.deleteMany({ where: { companyId } });
  await tx.situationLigne.deleteMany({ where: { companyId } });
  await tx.situation.deleteMany({ where: { companyId } });
  await tx.pointageTache.deleteMany({ where: { companyId } });
  await tx.depenseControleHistorique.deleteMany({ where: { companyId } });
  await tx.depense.deleteMany({ where: { companyId } });
  await tx.pointage.deleteMany({ where: { companyId } });
  await tx.paieCorrectionHistorique.deleteMany({ where: { companyId } });
  await tx.paieCorrection.deleteMany({ where: { companyId } });
  await tx.indemniteAffectation.deleteMany({ where: { companyId } });
  await tx.tacheChantier.deleteMany({ where: { companyId } });
  await tx.fournisseur.deleteMany({ where: { companyId } });
  await tx.chantier.deleteMany({ where: { companyId } });
}

async function createProject(tx, companyId, conductorId, config) {
  const budget = config.budgetMainOeuvre + config.budgetMateriaux;
  const prixVente = roundMoney(budget * config.coefficient + config.marge);
  const totalTaskPrice = roundMoney(
    config.tasks.reduce((total, task) => total + task.prixVenduHT, 0),
  );
  if (prixVente !== totalTaskPrice) {
    throw new Error(
      `${config.name}: task prices (${totalTaskPrice}) must equal project price (${prixVente})`,
    );
  }

  const project = await tx.chantier.create({
    data: {
      name: config.name,
      address: config.address,
      client: config.client,
      status: config.status,
      budget,
      budgetMainOeuvre: config.budgetMainOeuvre,
      budgetMateriaux: config.budgetMateriaux,
      coefficient: config.coefficient,
      marge: config.marge,
      retenueGarantieActive: config.retenueGarantieActive ?? false,
      tauxRetenueGarantie: config.tauxRetenueGarantie ?? 0,
      zoneCategorie: 1,
      startDate: config.startDate,
      endDate: config.endDate,
      companyId,
      ouvriers: {
        connect: config.workerIds.map((id) => ({ id })),
      },
      ...(conductorId
        ? { conducteurs: { connect: { id: conductorId } } }
        : {}),
    },
  });

  const tasks = [];
  for (const task of config.tasks) {
    tasks.push(
      await tx.tacheChantier.create({
        data: {
          ...task,
          chantierId: project.id,
          companyId,
        },
      }),
    );
  }
  return { project, tasks };
}

async function createSituationInvoice(tx, options) {
  const {
    companyId,
    creatorId,
    project,
    tasks,
    period,
    progressThisPeriod,
    progressBefore,
    progressCumulative,
    submittedAt,
    dateEmission,
    dateEnvoi,
    dateEcheance,
    payment,
    numero,
  } = options;

  const lines = tasks.map((task) => {
    const montantVenduHT = task.prixVenduHT;
    const montantFacturableHT = roundMoney(
      (montantVenduHT * progressThisPeriod) / 100,
    );
    return {
      situationId: '',
      tacheId: task.id,
      companyId,
      avancementMois: progressThisPeriod,
      avancementCumule: progressCumulative,
      montantVenduHT,
      montantCumuleRealiseHT: roundMoney(
        (montantVenduHT * progressCumulative) / 100,
      ),
      montantDejaFactureHT: roundMoney(
        (montantVenduHT * progressBefore) / 100,
      ),
      montantFacturableHT,
    };
  });
  const montantHT = roundMoney(
    lines.reduce((total, line) => total + line.montantFacturableHT, 0),
  );
  const retenueGarantie = roundMoney(
    (montantHT * project.tauxRetenueGarantie) / 100,
  );
  const montantNetAPayer = roundMoney(montantHT - retenueGarantie);
  const montantEncaisse =
    payment === 'full' ? montantNetAPayer : roundMoney(payment || 0);

  if (montantHT <= 0 || montantEncaisse > montantNetAPayer) {
    throw new Error(`Invalid invoice amounts for ${numero}`);
  }

  const situation = await tx.situation.create({
    data: {
      chantierId: project.id,
      companyId,
      periode: period,
      statut: 'VALIDEE',
      createdById: creatorId,
      submittedAt,
      validatedById: creatorId,
      validatedAt: submittedAt,
    },
  });

  await tx.situationLigne.createMany({
    data: lines.map((line) => ({ ...line, situationId: situation.id })),
  });

  const facture = await tx.facture.create({
    data: {
      situationId: situation.id,
      companyId,
      createdById: creatorId,
      type: 'SITUATION',
      numero,
      statut:
        montantEncaisse === montantNetAPayer
          ? 'ENCAISSEE'
          : montantEncaisse > 0
            ? 'PARTIELLEMENT_ENCAISSEE'
            : 'ENVOYEE',
      dateEmission,
      dateEnvoi,
      dateEcheance,
      montantHT,
      tauxTva: 0,
      montantTva: 0,
      montantTTC: montantHT,
      retenueGarantie,
      montantNetAPayer,
      montantEncaisse,
      dateDernierEncaissement: montantEncaisse > 0 ? options.paymentDate : null,
    },
  });

  if (montantEncaisse > 0) {
    await tx.encaissement.create({
      data: {
        factureId: facture.id,
        companyId,
        montant: montantEncaisse,
        date: options.paymentDate,
        reference: `VIR-${numero}`,
        commentaire: 'Règlement de démonstration',
      },
    });
  }
  return facture;
}

async function createExpense(tx, options) {
  const {
    companyId,
    authorId,
    project,
    task,
    supplier,
    category,
    amount,
    date,
    paid,
    paymentDate,
    description,
  } = options;
  return tx.depense.create({
    data: {
      companyId,
      chantierId: project.id,
      tacheId: task.id,
      categorie: category,
      montant: amount,
      description,
      date,
      fournisseur: supplier.name,
      fournisseurId: supplier.id,
      statutControle: 'ACCEPTEE',
      statutPaiement: paid ? 'PAYEE' : 'NON_PAYEE',
      datePaiement: paid ? paymentDate : null,
      controleeAt: date,
      controleeParId: authorId,
      createdById: authorId,
    },
  });
}

async function createPointage(tx, options) {
  const {
    companyId,
    workerId,
    project,
    task,
    date,
    status,
    isInProgress = false,
  } = options;
  const startTime = utcDate(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    8,
  );
  const endTime = isInProgress
    ? null
    : utcDate(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate(),
        16,
      );
  return tx.pointage.create({
    data: {
      userId: workerId,
      chantierId: project.id,
      companyId,
      status,
      startTime,
      endTime,
      totalMinutes: isInProgress ? null : 480,
      totalHours: isInProgress ? null : 8,
      taches: [task.libelle],
      comment: isInProgress
        ? 'Journée en cours'
        : 'Avancement conforme au planning',
      ...(!isInProgress
        ? {
            repartitions: {
              create: {
                tacheId: task.id,
                companyId,
                minutes: 480,
              },
            },
          }
        : {}),
    },
  });
}

async function resetAndSeed(company, users) {
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth();
  const today = now.getUTCDate();
  const sampleDate = (day, offset = 0, hour = 12) =>
    utcDate(year, month + offset, Math.min(day, today), hour);
  const monthStart = utcDate(year, month, 1, 0);
  const lastDayOfMonth = (offset) =>
    new Date(Date.UTC(year, month + offset + 1, 0, 12));
  const creator =
    users.find((user) => user.role === 'PATRON' || user.role === 'ADMIN') ??
    users[0];
  const conductor = users.find((user) => user.role === 'CONDUCTEUR');
  const workers = users.filter((user) => user.role === 'OUVRIER');
  // Avoid assigning demo shifts to annual-salary values stored as hourly rates.
  const workersWithPlausibleRate = workers.filter(
    (user) =>
      user.tauxHoraire !== null &&
      user.tauxHoraire > 0 &&
      user.tauxHoraire <= 200,
  );
  const workersWithoutRate = workers.filter(
    (user) => user.tauxHoraire === null,
  );
  const pointageWorkers = workersWithPlausibleRate.length
    ? workersWithPlausibleRate
    : workersWithoutRate;
  if (pointageWorkers.length === 0) {
    throw new Error(
      'No worker with a plausible or unset hourly rate; no data changed',
    );
  }

  return prisma.$transaction(
    async (tx) => {
      await clearBusinessData(tx, company.id);

      const fournisseurMateriaux = await tx.fournisseur.create({
        data: {
          companyId: company.id,
          name: 'Matériaux BTP Démo',
          type: 'MATERIAUX',
        },
      });
      const fournisseurSousTraitance = await tx.fournisseur.create({
        data: {
          companyId: company.id,
          name: 'Électricité Partenaire',
          type: 'SOUS_TRAITANCE',
        },
      });

      const chantierPrincipal = await createProject(
        tx,
        company.id,
        conductor?.id,
        {
          name: 'Résidence des Tilleuls',
          address: '12 rue des Tilleuls, Lyon',
          client: 'Habitat Rhône',
          status: 'EN_COURS',
          startDate: utcDate(year, month - 6, 1),
          budgetMainOeuvre: 82000,
          budgetMateriaux: 68000,
          coefficient: 1,
          marge: 30000,
          workerIds: workers.map((worker) => worker.id),
          tasks: [
            {
              libelle: 'Structure et maçonnerie',
              prixVenduHT: 60000,
              budgetMainOeuvre: 35000,
              budgetMateriaux: 15000,
            },
            {
              libelle: 'Étanchéité et couverture',
              prixVenduHT: 45000,
              budgetMainOeuvre: 20000,
              budgetMateriaux: 17000,
            },
            {
              libelle: 'Réseaux électriques',
              prixVenduHT: 35000,
              budgetMainOeuvre: 15000,
              budgetMateriaux: 10000,
            },
            {
              libelle: 'Finitions intérieures',
              prixVenduHT: 40000,
              budgetMainOeuvre: 12000,
              budgetMateriaux: 26000,
            },
          ],
        },
      );
      const chantierSecondaire = await createProject(
        tx,
        company.id,
        conductor?.id,
        {
          name: 'Réaménagement École Jean Moulin',
          address: '8 avenue Jean Moulin, Villeurbanne',
          client: 'Ville de Villeurbanne',
          status: 'EN_COURS',
          startDate: utcDate(year, month - 2, 15),
          budgetMainOeuvre: 42000,
          budgetMateriaux: 28000,
          coefficient: 1.1,
          marge: 15000,
          workerIds: workers.map((worker) => worker.id),
          tasks: [
            {
              libelle: 'Rénovation des salles',
              prixVenduHT: 52000,
              budgetMainOeuvre: 24000,
              budgetMateriaux: 16000,
            },
            {
              libelle: 'Mise aux normes électriques',
              prixVenduHT: 40000,
              budgetMainOeuvre: 18000,
              budgetMateriaux: 12000,
            },
          ],
        },
      );
      const chantierTermine = await createProject(
        tx,
        company.id,
        conductor?.id,
        {
          name: 'Cabinet médical des Quais',
          address: '24 quai du Rhône, Lyon',
          client: 'Centre Médical des Quais',
          status: 'TERMINE',
          startDate: utcDate(year - 1, month - 10, 1),
          endDate: sampleDate(3),
          budgetMainOeuvre: 60000,
          budgetMateriaux: 40000,
          coefficient: 1,
          marge: 20000,
          retenueGarantieActive: true,
          tauxRetenueGarantie: 5,
          workerIds: workers.slice(0, 2).map((worker) => worker.id),
          tasks: [
            {
              libelle: 'Aménagement intérieur',
              prixVenduHT: 70000,
              budgetMainOeuvre: 40000,
              budgetMateriaux: 20000,
            },
            {
              libelle: 'Plomberie et chauffage',
              prixVenduHT: 50000,
              budgetMainOeuvre: 20000,
              budgetMateriaux: 20000,
            },
          ],
        },
      );

      let invoiceNumber = 0;
      const nextInvoiceNumber = () =>
        `DEMO-${year}-${String(++invoiceNumber).padStart(4, '0')}`;
      const previousMonthPeriod = utcDate(year, month - 1, 1, 0);
      const twoMonthsAgoPeriod = utcDate(year, month - 2, 1, 0);

      await createSituationInvoice(tx, {
        companyId: company.id,
        creatorId: creator.id,
        project: chantierPrincipal.project,
        tasks: chantierPrincipal.tasks,
        period: twoMonthsAgoPeriod,
        progressThisPeriod: 20,
        progressBefore: 0,
        progressCumulative: 20,
        submittedAt: lastDayOfMonth(-2),
        dateEmission: lastDayOfMonth(-2),
        dateEnvoi: utcDate(year, month - 1, 2),
        dateEcheance: utcDate(year, month - 1, 30),
        payment: 'full',
        paymentDate: utcDate(year, month - 1, 10),
        numero: nextInvoiceNumber(),
      });
      await createSituationInvoice(tx, {
        companyId: company.id,
        creatorId: creator.id,
        project: chantierPrincipal.project,
        tasks: chantierPrincipal.tasks,
        period: previousMonthPeriod,
        progressThisPeriod: 30,
        progressBefore: 20,
        progressCumulative: 50,
        submittedAt: lastDayOfMonth(-1),
        dateEmission: lastDayOfMonth(-1),
        dateEnvoi: sampleDate(2),
        dateEcheance: addDays(sampleDate(2), 30),
        payment: 'full',
        paymentDate: sampleDate(5),
        numero: nextInvoiceNumber(),
      });
      await createSituationInvoice(tx, {
        companyId: company.id,
        creatorId: creator.id,
        project: chantierPrincipal.project,
        tasks: chantierPrincipal.tasks,
        period: monthStart,
        progressThisPeriod: 15,
        progressBefore: 50,
        progressCumulative: 65,
        submittedAt: sampleDate(8),
        dateEmission: sampleDate(8),
        dateEnvoi: sampleDate(9),
        dateEcheance: addDays(sampleDate(9), 30),
        payment: 7000,
        paymentDate: sampleDate(today),
        numero: nextInvoiceNumber(),
      });
      await createSituationInvoice(tx, {
        companyId: company.id,
        creatorId: creator.id,
        project: chantierSecondaire.project,
        tasks: chantierSecondaire.tasks,
        period: previousMonthPeriod,
        progressThisPeriod: 20,
        progressBefore: 0,
        progressCumulative: 20,
        submittedAt: lastDayOfMonth(-1),
        dateEmission: lastDayOfMonth(-1),
        dateEnvoi: sampleDate(3),
        dateEcheance: addDays(sampleDate(3), 30),
        payment: 0,
        numero: nextInvoiceNumber(),
      });
      const factureFinale = await createSituationInvoice(tx, {
        companyId: company.id,
        creatorId: creator.id,
        project: chantierTermine.project,
        tasks: chantierTermine.tasks,
        period: monthStart,
        progressThisPeriod: 100,
        progressBefore: 0,
        progressCumulative: 100,
        submittedAt: sampleDate(1),
        dateEmission: sampleDate(1),
        dateEnvoi: sampleDate(2),
        dateEcheance: addDays(sampleDate(2), 30),
        payment: 'full',
        paymentDate: sampleDate(3),
        numero: nextInvoiceNumber(),
      });

      const montantRetourGarantie = roundMoney(
        (chantierTermine.project.budget * chantierTermine.project.coefficient +
          chantierTermine.project.marge) *
          (chantierTermine.project.tauxRetenueGarantie / 100),
      );
      const factureRetourGarantie = await tx.facture.create({
        data: {
          chantierId: chantierTermine.project.id,
          companyId: company.id,
          createdById: creator.id,
          type: 'RETOUR_GARANTIE',
          numero: nextInvoiceNumber(),
          statut: 'PARTIELLEMENT_ENCAISSEE',
          dateEmission: sampleDate(7),
          dateEnvoi: sampleDate(8),
          dateEcheance: addDays(sampleDate(8), 30),
          montantHT: montantRetourGarantie,
          tauxTva: 0,
          montantTva: 0,
          montantTTC: montantRetourGarantie,
          retenueGarantie: 0,
          montantNetAPayer: montantRetourGarantie,
          montantEncaisse: montantRetourGarantie / 2,
          dateDernierEncaissement: sampleDate(9),
        },
      });
      await tx.encaissement.create({
        data: {
          factureId: factureRetourGarantie.id,
          companyId: company.id,
          montant: montantRetourGarantie / 2,
          date: sampleDate(9),
          reference: `VIR-${factureRetourGarantie.numero}`,
          commentaire: 'Acompte sur retour de garantie',
        },
      });

      await createExpense(tx, {
        companyId: company.id,
        authorId: creator.id,
        project: chantierPrincipal.project,
        task: chantierPrincipal.tasks[0],
        supplier: fournisseurMateriaux,
        category: 'MATERIEL',
        amount: 7800,
        date: sampleDate(2),
        paid: true,
        paymentDate: sampleDate(4),
        description: 'Béton, blocs et consommables de maçonnerie',
      });
      await createExpense(tx, {
        companyId: company.id,
        authorId: creator.id,
        project: chantierPrincipal.project,
        task: chantierPrincipal.tasks[2],
        supplier: fournisseurSousTraitance,
        category: 'SOUS_TRAITANCE',
        amount: 14200,
        date: sampleDate(3),
        paid: false,
        paymentDate: null,
        description: 'Installation des réseaux électriques',
      });
      await createExpense(tx, {
        companyId: company.id,
        authorId: creator.id,
        project: chantierSecondaire.project,
        task: chantierSecondaire.tasks[0],
        supplier: fournisseurMateriaux,
        category: 'MATERIEL',
        amount: 3200,
        date: sampleDate(6),
        paid: true,
        paymentDate: sampleDate(8),
        description: 'Fournitures pour rénovation des salles',
      });
      await createExpense(tx, {
        companyId: company.id,
        authorId: creator.id,
        project: chantierSecondaire.project,
        task: chantierSecondaire.tasks[1],
        supplier: fournisseurSousTraitance,
        category: 'SOUS_TRAITANCE',
        amount: 5500,
        date: sampleDate(8),
        paid: false,
        paymentDate: null,
        description: 'Intervention sur le tableau électrique',
      });
      await createExpense(tx, {
        companyId: company.id,
        authorId: creator.id,
        project: chantierTermine.project,
        task: chantierTermine.tasks[1],
        supplier: fournisseurMateriaux,
        category: 'MATERIEL',
        amount: 4800,
        date: sampleDate(1),
        paid: true,
        paymentDate: sampleDate(3),
        description: 'Dernières fournitures de plomberie',
      });

      const workDays = [];
      for (let day = 1; day < today; day += 1) {
        const date = utcDate(year, month, day, 12);
        const weekday = date.getUTCDay();
        if (weekday !== 0 && weekday !== 6) workDays.push(date);
      }
      const recentWorkDays = workDays.slice(-4);
      for (let index = 0; index < recentWorkDays.length; index += 1) {
        const isSubmitted = index === recentWorkDays.length - 1;
        const project =
          index % 2 === 0
            ? chantierPrincipal
            : chantierSecondaire;
        const task = project.tasks[index % project.tasks.length];
        await createPointage(tx, {
          companyId: company.id,
          workerId: pointageWorkers[index % pointageWorkers.length].id,
          project: project.project,
          task,
          date: recentWorkDays[index],
          status: isSubmitted ? 'SOUMIS' : 'VALIDE',
        });
      }

      const currentDate = utcDate(year, month, today, 12);
      const currentWeekday = currentDate.getUTCDay();
      if (currentWeekday !== 0 && currentWeekday !== 6) {
        await createPointage(tx, {
          companyId: company.id,
          workerId: pointageWorkers[0].id,
          project: chantierPrincipal.project,
          task: chantierPrincipal.tasks[0],
          date: currentDate,
          status: 'EN_COURS',
          isInProgress: true,
        });
      }

      return {
        invoiceFinal: factureFinale.id,
        pointageWorkers: pointageWorkers.length,
      };
    },
    { timeout: 30000 },
  );
}

async function main() {
  const companies = await prisma.company.findMany({
    select: {
      id: true,
      name: true,
      _count: { select: { users: true } },
    },
  });
  if (companies.length !== 1) {
    throw new Error(
      `Expected exactly one local company, found ${companies.length}; no data changed`,
    );
  }

  const company = companies[0];
  const users = await prisma.user.findMany({
    where: { companyId: company.id },
    select: { id: true, role: true, tauxHoraire: true },
  });
  const workers = users.filter((user) => user.role === 'OUVRIER');
  if (users.length === 0 || workers.length < 2) {
    throw new Error(
      'At least one existing account and two existing workers are required; no data changed',
    );
  }

  const before = await getBusinessCounts(prisma, company.id);
  if (isDryRun) {
    console.log(
      JSON.stringify(
        {
          database: databaseUrl.pathname.slice(1),
          company: company.name,
          preservedAccounts: company._count.users,
          existingBusinessData: before,
          plannedDemoData: {
            chantiers: 3,
            taches: 8,
            depenses: 5,
            fournisseurs: 2,
            situations: 5,
            factures: 6,
            encaissements: 5,
            pointages: 'up to 5',
          },
          companySettings: 'kept',
          deleted: false,
        },
        null,
        2,
      ),
    );
    return;
  }

  const result = await resetAndSeed(company, users);
  const after = await getBusinessCounts(prisma, company.id);
  console.log(
    JSON.stringify(
      {
        database: databaseUrl.pathname.slice(1),
        company: company.name,
        preservedAccounts: company._count.users,
        workerRatesPreserved: true,
        pointageWorkers: result.pointageWorkers,
        invoiceFinalId: result.invoiceFinal,
        before,
        after,
        companySettings: 'kept',
      },
      null,
      2,
    ),
  );
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
