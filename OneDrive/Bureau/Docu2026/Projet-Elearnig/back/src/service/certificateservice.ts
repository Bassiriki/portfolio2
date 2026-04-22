import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import fs from "fs";
import path from "path";

export const generateCertificate = async (user: { firstname: string; lastname: string }, quiz: { title: string; questions: any[] }, score: number) => {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([600, 400]);
  const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  page.drawText("Attestation de réussite", { x: 150, y: 350, size: 24, font, color: rgb(0, 0, 0) });
  page.drawText(`Nom : ${user.firstname} ${user.lastname}`, { x: 50, y: 300, size: 18, font });
  page.drawText(`Quiz : ${quiz.title}`, { x: 50, y: 260, size: 18, font });
  page.drawText(`Score : ${score} / ${quiz.questions.length}`, { x: 50, y: 220, size: 18, font });

  const folder = path.join(__dirname, "../certificates");
  if (!fs.existsSync(folder)) fs.mkdirSync(folder);

  const filePath = path.join(folder, `${user.firstname}_${user.lastname}_${quiz.title}.pdf`);
  fs.writeFileSync(filePath, await pdfDoc.save());

  return filePath;
};
