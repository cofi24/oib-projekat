import PDFDocument from "pdfkit";
import type { SalesReport } from "../../domain/entities/SalesReport";

export function generateSalesReportPdf(report: SalesReport): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];

    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    doc.fontSize(18).text("Izvestaj prodaje", { align: "center" });
    doc.moveDown();

    doc.fontSize(12).text(`Period: ${report.period}`);
    doc.text(`Od: ${report.from ?? "-"}  Do: ${report.to ?? "-"}`);
    doc.moveDown();

    doc.fontSize(14).text("Totals");
    doc.fontSize(12).text(`Prihod: ${report.totalsRevenue}`);
    doc.text(`Ukupno jedinica: ${report.totalsUnits}`);
    doc.text(`Broj prodaja: ${report.totalsOrders}`);
    doc.moveDown();

    const top10 = JSON.parse(report.top10Json || "[]") as Array<{ name: string; units: number; revenue: number }>;
    doc.fontSize(14).text("Top 10 parfema");
    doc.moveDown(0.5);

    if (top10.length === 0) {
      doc.fontSize(12).text("Nema podataka za top 10.");
    } else {
      top10.forEach((t, i) => {
        doc.fontSize(12).text(`${i + 1}. ${t.name} — units: ${t.units}, revenue: ${t.revenue}`);
      });
    }

    doc.end();
  });
}
