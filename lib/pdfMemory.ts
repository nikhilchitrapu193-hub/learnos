let pdfTextMemory = "";

export function setPdfMemory(
  text: string
) {
  pdfTextMemory = text;
}

export function getPdfMemory() {
  return pdfTextMemory;
}