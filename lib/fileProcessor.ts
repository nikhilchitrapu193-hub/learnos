import pdfParse from "pdf-parse";

import mammoth from "mammoth";

import * as XLSX from "xlsx";

import Tesseract from "tesseract.js";

export async function extractTextFromFile(
  fileBuffer: Buffer,
  fileName: string
) {
  const lower =
    fileName.toLowerCase();

  // PDF
  if (
    lower.endsWith(".pdf")
  ) {
    try {
      const parsed =
        await pdfParse(
          fileBuffer
        );

      return parsed.text;
    } catch (err) {
      console.log(
        "PDF ERROR"
      );

      return "";
    }
  }

  // DOCX
  if (
    lower.endsWith(".docx")
  ) {
    const result =
      await mammoth.extractRawText(
        {
          buffer:
            fileBuffer,
        }
      );

    return result.value;
  }

  // TXT
  if (
    lower.endsWith(".txt")
  ) {
    return fileBuffer.toString(
      "utf-8"
    );
  }

  // CSV
  if (
    lower.endsWith(".csv")
  ) {
    return fileBuffer.toString(
      "utf-8"
    );
  }

  // XLSX
  if (
    lower.endsWith(".xlsx")
  ) {
    const workbook =
      XLSX.read(
        fileBuffer,
        {
          type: "buffer",
        }
      );

    let text = "";

    workbook.SheetNames.forEach(
      (sheetName) => {
        const sheet =
          workbook.Sheets[
            sheetName
          ];

        text +=
          XLSX.utils.sheet_to_csv(
            sheet
          );
      }
    );

    return text;
  }

  // IMAGE OCR
  if (
    lower.endsWith(".png") ||
    lower.endsWith(".jpg") ||
    lower.endsWith(".jpeg") ||
    lower.endsWith(".webp")
  ) {
    const result =
      await Tesseract.recognize(
        fileBuffer,
        "eng"
      );

    return result.data.text;
  }

  return "";
}