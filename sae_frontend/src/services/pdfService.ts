import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

interface Student {
  lastName: string;
  firstName: string;
  class: string;
  group: string;
}

interface jsPDFWithAutoTable extends jsPDF {
  lastAutoTable: {
    finalY: number;
  };
}

export const usePdfService = () => {
  const generatePresencePDF = (targetClass: string, studentsData: Student[]) => {
    const doc = new jsPDF();

    const filteredAndSortedStudents = studentsData
      .filter(student => student.class === targetClass)
      .sort((a, b) => a.lastName.localeCompare(b.lastName));

    doc.setFontSize(16);
    doc.text(`${targetClass}`, 105, 10, { align: "center" });

    doc.setFontSize(11);
    const currentYear = new Date().getFullYear();
    doc.text(`${currentYear - 1} - ${currentYear}`, 105, 18, { align: "center" });

    doc.text("Cours:", 14, 30);
    doc.text("Date:", 85, 30);
    doc.text("Heure:", 150, 30);
    doc.text("Enseignant:", 14, 40);

    autoTable(doc, {
      startY: 50,
      head: [["Nom", "Prénom", "Classe", "Groupe", "Émargement"]],
      body: filteredAndSortedStudents.map(student => [
        student.lastName.toUpperCase(),
        student.firstName,
        student.class,
        student.group,
        ""
      ]),
      theme: 'grid',
      headStyles: {
        fillColor: [240, 240, 240],
        textColor: 0,
        cellPadding: 2
      },
      styles: {
        fontSize: 10,
        cellPadding: 1.5,
      },
      columnStyles: {
        4: { cellWidth: 40 }
      }
    });

    const finalY = (doc as jsPDFWithAutoTable).lastAutoTable.finalY || 150;
    doc.setFontSize(12);
    doc.text(`Nb étudiant total : ${filteredAndSortedStudents.length}`, 14, finalY + 15);

    doc.save(`feuille_presence_${targetClass}.pdf`);
  };

  return { generatePresencePDF };
};
