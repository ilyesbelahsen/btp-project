UPDATE "Facture"
SET "dateEcheance" = COALESCE("dateEnvoi", "dateEmission") + INTERVAL '1 month'
WHERE "dateEcheance" IS NULL
  AND "statut" IN (
    'ENVOYEE',
    'PARTIELLEMENT_ENCAISSEE',
    'ENCAISSEE',
    'EN_RETARD'
  )
  AND COALESCE("dateEnvoi", "dateEmission") IS NOT NULL;
