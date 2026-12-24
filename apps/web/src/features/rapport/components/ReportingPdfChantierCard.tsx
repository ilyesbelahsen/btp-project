import { Text, View } from "@react-pdf/renderer";
import type { ReportingChantier } from "@/features/rapport/reporting.types";
import { formatDate, formatMoney, alertLabel, statusLabel } from "@/features/rapport/reporting.utils";
import {
  PdfMetric,
  formatPdfText,
} from "@/features/rapport/components/ReportingPdfShared";
import { reportingPdfChantierStyles as styles } from "@/features/rapport/components/reporting-pdf-chantier.styles";

export function PdfChantierCard({
  chantier,
}: {
  chantier: ReportingChantier;
}) {
  return (
    <View style={styles.chantier} wrap={false}>
      <View style={styles.chantierHeader}>
        <View style={styles.chantierHeading}>
          <Text style={styles.chantierTitle}>{chantier.name}</Text>
          <Text style={styles.chantierMeta}>
            {formatDate(chantier.startDate)} –{" "}
            {chantier.endDate ? formatDate(chantier.endDate) : "En cours"}
          </Text>
        </View>
        <View
          style={[
            styles.badge,
            chantier.alerte === "ok"
              ? styles.badgeOk
              : chantier.alerte === "attention"
                ? styles.badgeAttention
                : styles.badgeCritical,
          ]}
        >
          <Text>
            {statusLabel(chantier.status)} · {alertLabel(chantier.alerte)}
          </Text>
        </View>
      </View>
      <View style={styles.chantierMetrics}>
        <PdfMetric
          label="Budget total"
          value={formatMoney(chantier.budgetTotal)}
        />
        <PdfMetric
          label="Prix de vente HT"
          value={formatMoney(chantier.prixVenteHT)}
        />
        <PdfMetric
          label="Budget consommé"
          value={
            chantier.budgetConsomme === null
              ? "Non calculable"
              : `${chantier.budgetConsomme.toFixed(1)} %`
          }
        />
      </View>
      <View style={styles.costBreakdown}>
        <PdfMetric
          label="Main-d’œuvre"
          value={formatMoney(chantier.coutMainOeuvre)}
        />
        <PdfMetric
          label="Sous-traitance"
          value={formatMoney(chantier.coutSousTraitance)}
        />
        <PdfMetric
          label="Matériaux"
          value={formatMoney(chantier.coutMateriaux)}
        />
        <PdfMetric label="Autres" value={formatMoney(chantier.coutAutres)} />
        <PdfMetric
          label="Total dépensé"
          value={formatMoney(chantier.coutTotal)}
        />
      </View>
      <View style={styles.chantierFooter}>
        <Text style={styles.chantierFooterLabel}>Marge estimée</Text>
        <Text style={styles.chantierFooterValue}>
          {formatPdfText(formatMoney(chantier.margeEstimee))}
          {chantier.tauxMarge === null
            ? ""
            : ` · ${chantier.tauxMarge.toFixed(1)} %`}
        </Text>
      </View>
    </View>
  );
}
