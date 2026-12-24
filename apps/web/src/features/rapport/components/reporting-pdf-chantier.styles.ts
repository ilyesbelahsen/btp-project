import { StyleSheet } from "@react-pdf/renderer";

export const reportingPdfChantierStyles = StyleSheet.create({
  chantier: {
    borderWidth: 1,
    borderColor: "#e7e5e4",
    borderRadius: 7,
    padding: 10,
    marginBottom: 10,
    backgroundColor: "#ffffff",
  },
  chantierHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  chantierHeading: { flexGrow: 1, paddingRight: 8 },
  chantierTitle: { fontWeight: 700, fontSize: 11, color: "#1c1917" },
  chantierMeta: { color: "#78716c", fontSize: 7, marginTop: 3 },
  badge: {
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 6,
    fontSize: 7,
  },
  badgeOk: { backgroundColor: "#dcfce7", color: "#166534" },
  badgeAttention: { backgroundColor: "#fef3c7", color: "#92400e" },
  badgeCritical: { backgroundColor: "#fee2e2", color: "#991b1b" },
  chantierMetrics: { flexDirection: "row", gap: 6, marginBottom: 6 },
  costBreakdown: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    paddingTop: 5,
    borderTopWidth: 1,
    borderTopColor: "#f5f5f4",
  },
  chantierFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#e7e5e4",
    marginTop: 6,
    paddingTop: 6,
  },
  chantierFooterLabel: { color: "#57534e", fontSize: 8, fontWeight: 700 },
  chantierFooterValue: { color: "#9a3412", fontSize: 9, fontWeight: 700 },
});
