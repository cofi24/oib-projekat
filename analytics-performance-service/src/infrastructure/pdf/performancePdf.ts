import PDFDocument from "pdfkit";
import type { PerformanceRun } from "../../domain/entities/PerformanceRun"

export function generatePerformancePdf(run: PerformanceRun): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks))); // ✅ KLJUČ
    doc.on("error", reject);

    doc.fontSize(18).text("Izvestaj performansi", { align: "center" });
    doc.moveDown();

    doc.fontSize(12).text(`Algorithm: ${run.algorithm}`);
    doc.text(`Deliveries: ${run.deliveries}`);
    doc.text(`Created: ${run.createdAt.toISOString()}`);
    doc.moveDown();

    const result = JSON.parse(run.resultJson);

    doc.fontSize(14).text("Metrics");
    doc.fontSize(12).text(`Batches: ${result.batches}`);
    doc.text(`Total time (s): ${result.totalTimeSeconds}`);
    doc.text(`Avg per delivery (s): ${result.avgPerDeliverySeconds}`);
    doc.text(`Throughput per minute: ${result.throughputPerMinute}`);
    doc.moveDown();

    doc.fontSize(14).text("Conclusion");
    doc.fontSize(12).text(run.conclusion);

    doc.end();
  });
}
