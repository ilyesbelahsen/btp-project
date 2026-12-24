import { Text, View } from "@react-pdf/renderer";
import { formatPdfText } from "@/features/rapport/components/ReportingPdfShared";
import { reportingPdfStyles as styles } from "@/features/rapport/components/reporting-pdf.styles";

type PdfColumn = {
  label: string;
  width: string;
  align?: "left" | "right";
};

export function PdfTable({
  columns,
  rows,
  emptyMessage = "Aucune donnée.",
  emphasizedLastRow = false,
}: {
  columns: PdfColumn[];
  rows: string[][];
  emptyMessage?: string;
  emphasizedLastRow?: boolean;
}) {
  return (
    <View style={styles.table}>
      <View style={styles.tableHeader} wrap={false}>
        {columns.map((column) => (
          <Text
            key={column.label}
            style={[
              styles.tableHeaderCell,
              { width: column.width, textAlign: column.align ?? "left" },
            ]}
          >
            {column.label}
          </Text>
        ))}
      </View>
      {rows.length ? (
        rows.map((row, rowIndex) => (
          <View
            key={`${rowIndex}-${row[0]}`}
            style={[
              styles.tableRow,
              ...(emphasizedLastRow && rowIndex === rows.length - 1
                ? [styles.tableTotalRow]
                : []),
            ]}
            wrap={false}
          >
            {columns.map((column, columnIndex) => (
              <Text
                key={`${column.label}-${columnIndex}`}
                style={[
                  styles.tableCell,
                  { width: column.width, textAlign: column.align ?? "left" },
                  ...(emphasizedLastRow && rowIndex === rows.length - 1
                    ? [styles.tableTotalCell]
                    : []),
                ]}
              >
                {formatPdfText(row[columnIndex] ?? "—")}
              </Text>
            ))}
          </View>
        ))
      ) : (
        <Text style={styles.empty}>{emptyMessage}</Text>
      )}
    </View>
  );
}
