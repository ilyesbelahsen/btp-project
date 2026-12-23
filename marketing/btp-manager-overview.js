const videoPath = 'C:\\GIT\\btp-project\\marketing\\btp-manager-overview-clean.webm';
const visibility = await page.evaluate(() => document.visibilityState);
if (visibility !== 'visible') throw new Error('The browser page is not visible.');
await page.setViewportSize({ width: 1440, height: 900 });

await page.screencast.start({
  path: videoPath,
  size: { width: 704, height: 440 },
});
try {
  await page.screencast.showActions();
  await page.screencast.showChapter("Piloter l'activité en un coup d'œil");
  if (!(await page.getByRole('heading', { name: 'Tableau de bord' }).count())) {
    throw new Error('Dashboard was not ready at recording start.');
  }
  await page.waitForTimeout(3000);

  await page.screencast.showChapter('Organiser les chantiers');
  await page.getByRole('link', { name: 'Chantiers', exact: true }).click();
  await page.waitForURL('**/dashboard/chantiers');
  const projectHeading = page.getByRole('heading', { name: /Rénovation complète d’un appartement T3/ });
  await projectHeading.waitFor();
  await projectHeading.scrollIntoViewIfNeeded();
  await page.waitForTimeout(2500);

  await page.screencast.showChapter('Suivre les situations et la facturation');
  await page.getByRole('link', { name: 'Situations', exact: true }).first().click();
  await page.waitForURL('**/situations**');
  await page.getByRole('heading', { name: 'Situations de travaux' }).waitFor();
  for (let index = 0; index < 4; index += 1) {
    await page.getByRole('button', { name: 'Période suivante' }).click();
    await page.waitForTimeout(300);
  }
  if (!(await page.getByRole('heading', { name: 'juillet 2027' }).count())) {
    throw new Error('Expected July 2027 situation was not selected.');
  }
  if (!(await page.getByText('Facture FAC-2026-00003', { exact: true }).count())) {
    throw new Error('The demo situation invoice was not visible.');
  }
  await page.getByRole('heading', { name: 'Facturation' }).scrollIntoViewIfNeeded();
  await page.waitForTimeout(2500);

  await page.screencast.showChapter('Gérer les notes de frais');
  await page.getByRole('link', { name: 'Notes de frais', exact: true }).click();
  await page.waitForURL('**/dashboard/notes-de-frais');
  await page.getByRole('heading', { name: 'Notes de frais' }).waitFor();
  await page.locator('article').first().getByText('Validée — à rembourser', { exact: true }).waitFor();
  await page.waitForTimeout(3000);

  await page.screencast.showChapter('Préparer la paie par zone');
  await page.getByRole('link', { name: 'Paie', exact: true }).click();
  await page.waitForURL('**/dashboard/paie');
  await page.getByRole('combobox', { name: 'Filtrer par ouvrier' }).selectOption({ label: 'TEST2 test2' });
  const payrollRow = page.getByRole('row', { name: /TEST2 test2 1 h 40/ });
  await payrollRow.waitFor();
  await page.waitForTimeout(3000);

  await page.screencast.showChapter("Analyser un devis avec l'IA");
  await page.getByRole('link', { name: 'Chantiers', exact: true }).click();
  await page.waitForURL('**/dashboard/chantiers');
  await page.getByRole('link', { name: 'Tâches', exact: true }).first().click();
  await page.waitForURL('**/taches');
  await page.getByRole('link', { name: 'Importer des tâches depuis un devis' }).click();
  await page.waitForURL('**/taches/ocr');
  const aiButton = page.getByRole('button', { name: 'Choisir un document IA' });
  await aiButton.waitFor();
  await aiButton.hover();
  await page.waitForTimeout(4000);
} finally {
  await page.screencast.stop();
}

await page.keyboard.press('Escape');
await page.getByRole('link', { name: 'Dashboard', exact: true }).click();
await page.waitForURL('**/dashboard');
await page.evaluate(() => window.scrollTo(0, 0));
return {
  videoPath,
  chapters: 6,
  verified: ['dashboard', 'chantier', 'juillet 2027 situation and invoice', 'expense reimbursement status', 'TEST2 payroll total and zone hours', 'AI import entry without upload'],
};




