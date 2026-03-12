import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

type TableCell = string | number | boolean;
type TableRow = TableCell[];

export const usePdfService = () => {
  const generatePdf = (title: string, headers: string[][], rows: TableRow[], fileName: string) => {
    const doc = new jsPDF();
    const currentYear = new Date().getFullYear();

    doc.setFontSize(18);
    doc.text(title, 105, 15, { align: "center" });

    doc.setFontSize(10);
    doc.text(`Généré le : ${new Date().toLocaleDateString('fr-FR')} - Année ${currentYear-1}/${currentYear}`, 105, 22, { align: "center" });

    autoTable(doc, {
      startY: 30,
      head: headers,
      body: rows,
      theme: 'grid',
      headStyles: { fillColor: [41, 128, 185], textColor: 255 },
      styles: { fontSize: 9 },
    });

    doc.save(`${fileName}.pdf`);
  };

  return { generatePdf };
};
