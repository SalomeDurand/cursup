import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";


// missing : sort by lastName, filter to get only 1 group, trad in english
interface Students {
  nom: string;
  prenom: string;
  classe: string;
  groupe: string;
  info?: string;
}

interface jsPDFWithAutoTable extends jsPDF {
  lastAutoTable: {
    finalY: number;
  };
}
export const usePdfService = () => {
  const generatePresencePDF = (classeCible: string, groupeCible: string) => {
    const doc = new jsPDF();

    const studentsData: Students[] = [
      { nom: "Doe", prenom: "John", classe: "1", groupe: "A", info: "qsdsqdsd" },
      { nom: "Doe", prenom: "Jane", classe: "1", groupe: "A", info: "qdsdsqd" },
      { nom: "Hervé", prenom: "Didier", classe: "1", groupe: "B", info: "dsfsfdfs" },
      { nom: "Doe", prenom: "John", classe: "1", groupe: "A", info: "qsdsqdsd" },
      { nom: "Doe", prenom: "Jane", classe: "1", groupe: "A", info: "qdsdsqd" },
      { nom: "Doe", prenom: "John", classe: "1", groupe: "A", info: "qsdsqdsd" },
      { nom: "Doe", prenom: "Jane", classe: "1", groupe: "A", info: "qdsdsqd" },
      { nom: "Doe", prenom: "John", classe: "1", groupe: "A", info: "qsdsqdsd" },
      { nom: "Doe", prenom: "Jane", classe: "1", groupe: "A", info: "qdsdsqd" },
      { nom: "Doe", prenom: "John", classe: "1", groupe: "A", info: "qsdsqdsd" },
      { nom: "Doe", prenom: "Jane", classe: "1", groupe: "A", info: "qdsdsqd" },
      { nom: "Doe", prenom: "John", classe: "1", groupe: "A", info: "qsdsqdsd" },
      { nom: "Doe", prenom: "Jane", classe: "1", groupe: "A", info: "qdsdsqd" },
      { nom: "Doe", prenom: "John", classe: "1", groupe: "A", info: "qsdsqdsd" },
      { nom: "Doe", prenom: "Jane", classe: "1", groupe: "A", info: "qdsdsqd" },
      { nom: "Doe", prenom: "John", classe: "1", groupe: "A", info: "qsdsqdsd" },
      { nom: "Doe", prenom: "Jane", classe: "1", groupe: "A", info: "qdsdsqd" },
      { nom: "Doe", prenom: "John", classe: "1", groupe: "A", info: "qsdsqdsd" },
      { nom: "Doe", prenom: "Jane", classe: "1", groupe: "A", info: "qdsdsqd" },
      { nom: "Doe", prenom: "John", classe: "1", groupe: "A", info: "qsdsqdsd" },
      { nom: "Doe", prenom: "Jane", classe: "1", groupe: "A", info: "qdsdsqd" },
      { nom: "Doe", prenom: "John", classe: "1", groupe: "A", info: "qsdsqdsd" },
      { nom: "Doe", prenom: "Jane", classe: "1", groupe: "A", info: "qdsdsqd" },
      { nom: "Doe", prenom: "John", classe: "1", groupe: "A", info: "qsdsqdsd" },
      { nom: "Doe", prenom: "Jane", classe: "1", groupe: "A", info: "qdsdsqd" },
      { nom: "Doe", prenom: "John", classe: "1", groupe: "A", info: "qsdsqdsd" },
      { nom: "Doe", prenom: "Jane", classe: "1", groupe: "A", info: "qdsdsqd" },
      { nom: "Doe", prenom: "John", classe: "1", groupe: "A", info: "qsdsqdsd" },
      { nom: "Doe", prenom: "Jane", classe: "1", groupe: "A", info: "qdsdsqd" },
      { nom: "Doe", prenom: "John", classe: "1", groupe: "A", info: "qsdsqdsd" },
      { nom: "Doe", prenom: "Jane", classe: "1", groupe: "A", info: "qdsdsqd" },
    ];

    doc.setFontSize(11);
    doc.setFontSize(16);
    doc.text(`Classe: ${classeCible}`, 105, 10, { align: "center" });

    doc.setFontSize(11);
    const currentYear = new Date().getFullYear();
    doc.text(`Année Scolaire: ${currentYear - 1} - ${currentYear}`, 105, 18, { align: "center" });
    doc.text("Cours:", 14, 30);
    doc.text("Date: ", 85, 30);
    doc.text("Heure: ", 150, 30);

    doc.text("Enseignant: ", 14, 40);

    autoTable(doc, {
      startY: 50,
      head: [["Nom", "Prénom", "Classe", "Groupe", "Émargement"]],
    body: studentsData.map(e => [e.nom, e.prenom, e.classe, e.groupe, ""]),
    theme: 'grid',
      headStyles: {
      fillColor: [240, 240, 240],
        textColor: 0,
        cellPadding: 2
    },
    styles: {
      fontSize: 10,
        cellPadding: 1.5,
        minCellHeight: 0
    },
    columnStyles: {
      4: { cellWidth: 40 }
    }
  });

    const finalY = (doc as jsPDFWithAutoTable).lastAutoTable.finalY || 150;
    doc.setFontSize(12);
    doc.text(`Nb étudiant total : ${studentsData.length}`, 14, finalY + 15);

    doc.save(`feuille_presence_${classeCible}_${groupeCible}.pdf`);
  };

  return { generatePresencePDF };
};
