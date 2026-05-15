const pdfParse = require("pdf-parse");

export async function extractPdfText(
  buffer: Buffer
) {
  try {
    const data = await pdfParse(buffer);

    return data.text;
  } catch (error) {
    console.log("PDF EXTRACT ERROR:", error);

    return "";
  }
}