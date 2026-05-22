import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

interface Student {
  lastName: string;
  firstName: string;
  class: string;
  group: string;
}

interface StudentFileYearRow {
  butYear: string;
  academicYear: string;
  apprenticeship: string;
  parcours: string;
  mobilityLocation: string;
  mobilityDuration: string;
}

interface StudentFileGradeRow {
  label: string;
  note: string | number;
}

interface StudentFilePdfData {
  firstName: string;
  lastName: string;
  yearRows: StudentFileYearRow[];
  gradesByYear: Record<string, StudentFileGradeRow[]>;
}

interface JsPDFWithAutoTable extends jsPDF {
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

    const finalY = (doc as JsPDFWithAutoTable).lastAutoTable.finalY || 150;
    doc.setFontSize(12);
    doc.text(`Nb étudiant total : ${filteredAndSortedStudents.length}`, 14, finalY + 15);

    doc.save(`feuille_presence_${targetClass}.pdf`);
  };

  const generateStudentFilePDF = (data: StudentFilePdfData) => {
    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text("Dossier étudiant", 105, 12, { align: "center" });

    doc.setFontSize(12);
    doc.text(`${data.lastName.toUpperCase()} ${data.firstName}`, 105, 20, { align: "center" });

    autoTable(doc, {
      startY: 28,
      head: [[
        "Nom",
        "Prénom",
        "BUT",
        "Année",
        "Apprentissage",
        "Parcours",
        "Mobilité (lieu)",
        "Durée"
      ]],
      body: data.yearRows.map(row => [
        data.lastName.toUpperCase(),
        data.firstName,
        row.butYear,
        row.academicYear,
        row.apprenticeship,
        row.parcours,
        row.mobilityLocation,
        row.mobilityDuration
      ]),
      theme: "grid",
      headStyles: {
        fillColor: [240, 240, 240],
        textColor: 0,
        cellPadding: 2
      },
      styles: {
        fontSize: 9,
        cellPadding: 1.5
      }
    });

    const notice =
      "Le département informatique se limite à fournir des moyennes et des classements pour les regroupements suivants de ressources (matières) et d'UEs (unités d'enseignement) par année (BUT 1 et BUT 2) et pour le semestre 5 (BUT 3), sans émettre d'avis sur la poursuite d'études des étudiants ni fournir d'autres documents que celui-ci (lettre de recommandation/appréciation...). Nous signalons également que les relevés de notes définitifs du semestre 5 de cette année ne seront disponibles qu'à l'issue du jury prévu le 10 mars 2026. NB : Le système de notation est basé sur une échelle de 0 à 20, où la note maximale est 20/20 et la moyenne minimale de validation d'une UE est de 10/20.";

    let currentY = (doc as JsPDFWithAutoTable).lastAutoTable.finalY + 8;
    doc.setFontSize(10);
    const noticeLines = doc.splitTextToSize(notice, 180);
    doc.text(noticeLines, 14, currentY);
    currentY += noticeLines.length * 5 + 6;

    const years = ["BUT 1", "BUT 2", "BUT 3"];
    years.forEach((year) => {
      const grades = data.gradesByYear[year] ?? [];
      const body = grades.length
        ? grades.map(row => [row.label, row.note])
        : [["Aucune note disponible", "-"]];

      doc.setFontSize(12);
      doc.text(`Notes ${year}`, 14, currentY + 6);

      autoTable(doc, {
        startY: currentY + 10,
        head: [["UE / Ressource", "Note"]],
        body,
        theme: "grid",
        headStyles: {
          fillColor: [240, 240, 240],
          textColor: 0,
          cellPadding: 2
        },
        styles: {
          fontSize: 10,
          cellPadding: 1.5
        }
      });

      currentY = (doc as JsPDFWithAutoTable).lastAutoTable.finalY + 8;
    });

    const sanitizeFilePart = (value: string) =>
      value
        .toLowerCase()
        .replace(/\s+/g, '_')
        .replace(/[^a-z0-9_-]/g, '');

    doc.save(
      `dossier_etudiant_${sanitizeFilePart(data.lastName)}_${sanitizeFilePart(data.firstName)}.pdf`
    );
  };

  return { generatePresencePDF, generateStudentFilePDF };
};
