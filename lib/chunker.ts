export function chunkText(
  text: string,
  chunkSize = 1200,
  overlap = 200
) {
  const chunks = [];

  let start = 0;

  while (start < text.length) {
    const end = start + chunkSize;

    chunks.push(
      text.slice(start, end)
    );

    start += chunkSize - overlap;
  }

  return chunks;
}