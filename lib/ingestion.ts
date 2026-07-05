// lib/ingestion.ts
import { getSupabaseAdmin } from './supabase-admin'
import { generateEmbeddingsBatch } from './embeddings'

const CHUNK_SIZE = 800
const CHUNK_OVERLAP = 100

// -- Text chunking ----------------------------------------------
function chunkText(text: string): string[] {
  const chunks: string[] = []
  let start = 0

  while (start < text.length) {
    const end = Math.min(start + CHUNK_SIZE, text.length)
    const chunk = text.slice(start, end).trim()
    if (chunk.length > 50) chunks.push(chunk)
    start += CHUNK_SIZE - CHUNK_OVERLAP
  }

  return chunks
}

// -- PDF extraction (CVE-2024-4367 patched) ---------------------
// Uses pdfjs-dist with isEvalSupported:false (mandatory CVE-2024-4367 fix).
// Falls back to pdf-parse if pdfjs fails (e.g. scanned/corrupt PDF).
async function extractPdf(buffer: Buffer): Promise<string> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    // @ts-ignore - pdfjs-dist v5 ships no .d.ts; works fine at runtime
    const pdfjsLib: any = await import('pdfjs-dist/build/pdf.mjs')
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(buffer),
      isEvalSupported: false,   // CVE-2024-4367: MUST be false
      disableFontFace: true,
    })
    const pdf = await loadingTask.promise
    const pages: string[] = []
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i)
      const content = await page.getTextContent()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const text = content.items.filter((item: any) => 'str' in item).map((item: any) => item.str).join(' ')
      pages.push(text)
    }
    return pages.join('\n\n')
  } catch {
    // Fallback: pdf-parse (no eval risk for already-validated files)
    const pdfParse = (await import('pdf-parse')).default
    const data = await pdfParse(buffer)
    return data.text
  }
}

// -- DOCX extraction --------------------------------------------
async function extractDocx(buffer: Buffer): Promise<string> {
  try {
    const mammoth = await import('mammoth')
    const result = await mammoth.extractRawText({ buffer })
    if (!result.value || result.value.trim().length === 0) {
      throw new Error('DOCX extracted empty text - file may be corrupted or image-only')
    }
    console.log('DOCX extracted: ' + result.value.length + ' chars')
    return result.value
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    throw new Error('DOCX extraction failed: ' + msg + '. Run: npm install mammoth')
  }
}

// -- Image OCR --------------------------------------------------
async function extractImage(buffer: Buffer, mimeType: string): Promise<string> {
  const Tesseract = await import('tesseract.js')
  const worker = await Tesseract.createWorker('eng')
  const base64 = buffer.toString('base64')
  const dataUrl = `data:${mimeType};base64,${base64}`
  const { data } = await worker.recognize(dataUrl)
  await worker.terminate()
  return data.text
}

// -- Plain text -------------------------------------------------
function extractText(buffer: Buffer): string {
  return buffer.toString('utf-8')
}

// -- Excel (.xlsx, .xls) ----------------------------------------
async function extractXlsx(buffer: Buffer): Promise<string> {
  const XLSX = await import('xlsx')
  const workbook = XLSX.read(buffer, { type: 'buffer' })
  const lines: string[] = []
  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName]
    const csv = XLSX.utils.sheet_to_csv(sheet)
    if (csv.trim().length > 0) {
      lines.push(`Sheet: ${sheetName}`)
      lines.push(csv)
    }
  }
  const text = lines.join('\n')
  if (!text.trim()) throw new Error('Excel file appears empty or has no readable data')
  console.log('Excel extracted: ' + text.length + ' chars from ' + workbook.SheetNames.length + ' sheets')
  return text
}

// -- JSON -------------------------------------------------------
function extractJson(buffer: Buffer): string {
  try {
    const raw = buffer.toString('utf-8')
    const parsed = JSON.parse(raw)
    // Convert JSON to readable text so it chunks/embeds well
    return JSON.stringify(parsed, null, 2)
  } catch {
    throw new Error('Invalid JSON file - could not parse')
  }
}

// -- PPTX (PowerPoint) -----------------------------------------
async function extractPptx(buffer: Buffer): Promise<string> {
  // PPTX is a ZIP containing XML slides - extract text from each slide
  try {
    const JSZip = (await import('jszip')).default
    const zip = await JSZip.loadAsync(buffer)
    const slideFiles = Object.keys(zip.files)
      .filter(name => name.match(/^ppt\/slides\/slide\d+\.xml$/))
      .sort((a, b) => {
        const na = parseInt(a.match(/\d+/)?.[0] || '0')
        const nb = parseInt(b.match(/\d+/)?.[0] || '0')
        return na - nb
      })

    if (slideFiles.length === 0) throw new Error('No slides found in PPTX file')

    const slideTexts: string[] = []
    for (const slideFile of slideFiles) {
      const xml = await zip.files[slideFile].async('string')
      // Extract text between <a:t> tags (PowerPoint text nodes)
      const matches = xml.match(/<a:t[^>]*>([^<]+)<\/a:t>/g) || []
      const text = matches
        .map(m => m.replace(/<[^>]+>/g, '').trim())
        .filter(t => t.length > 0)
        .join(' ')
      if (text.trim()) {
        const slideNum = slideFile.match(/\d+/)?.[0] || '?'
        slideTexts.push(`Slide ${slideNum}: ${text}`)
      }
    }

    const result = slideTexts.join('\n\n')
    if (!result.trim()) throw new Error('PPTX extracted no text - slides may be image-only')
    console.log('PPTX extracted: ' + result.length + ' chars from ' + slideFiles.length + ' slides')
    return result
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    throw new Error('PPTX extraction failed: ' + msg + '. Run: npm install jszip')
  }
}

// -- Main: extract text from any file type ---------------------
export async function extractTextFromFile(
  buffer: Buffer,
  fileName: string,
  mimeType: string
): Promise<string> {
  const lower = fileName.toLowerCase()

  if (lower.endsWith('.pdf') || mimeType === 'application/pdf') {
    return extractPdf(buffer)
  }

  if (
    lower.endsWith('.docx') ||
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    return extractDocx(buffer)
  }

  if (mimeType.startsWith('image/')) {
    return extractImage(buffer, mimeType)
  }

  if (
    lower.endsWith('.txt') ||
    lower.endsWith('.md') ||
    lower.endsWith('.csv') ||
    mimeType.startsWith('text/')
  ) {
    return extractText(buffer)
  }

  if (
    lower.endsWith('.xlsx') ||
    lower.endsWith('.xls') ||
    mimeType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
    mimeType === 'application/vnd.ms-excel'
  ) {
    return extractXlsx(buffer)
  }

  if (lower.endsWith('.json') || mimeType === 'application/json') {
    return extractJson(buffer)
  }

  if (
    lower.endsWith('.pptx') ||
    mimeType === 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  ) {
    return extractPptx(buffer)
  }

  throw new Error(
    `Unsupported file type: ${fileName}. Supported: PDF, DOCX, PPTX, XLSX, TXT, MD, CSV, JSON, images (JPG/PNG)`
  )
}

// -- Check if file already ingested ----------------------------
export async function isFileIngested(
  projectId: string,
  fileName: string
): Promise<boolean> {
  const supabase = getSupabaseAdmin()
  const { count } = await supabase
    .from('project_chunks')
    .select('id', { count: 'exact', head: true })
    .eq('project_id', projectId)
    .eq('file_name', fileName)

  return (count ?? 0) > 0
}

// -- Delete file chunks -----------------------------------------
export async function deleteFileChunks(
  projectId: string,
  fileName: string
): Promise<void> {
  const supabase = getSupabaseAdmin()
  await supabase
    .from('project_chunks')
    .delete()
    .eq('project_id', projectId)
    .eq('file_name', fileName)
}

// -- Main: ingest a file into pgvector -------------------------
export async function ingestFile(
  projectId: string,
  fileName: string,
  buffer: Buffer,
  mimeType: string,
  forceReindex = false
): Promise<{ chunks: number; skipped: boolean }> {

  // Skip if already ingested (unless force)
  if (!forceReindex && await isFileIngested(projectId, fileName)) {
    return { chunks: 0, skipped: true }
  }

  // Remove old chunks if re-indexing
  if (forceReindex) {
    await deleteFileChunks(projectId, fileName)
  }

  // Extract text
  const text = await extractTextFromFile(buffer, fileName, mimeType)
  if (!text || text.trim().length < 10) {
    throw new Error(`Could not extract text from ${fileName}`)
  }

  // Chunk
  const chunks = chunkText(text)
  if (chunks.length === 0) {
    throw new Error(`No content chunks generated from ${fileName}`)
  }

  // Generate embeddings
  const embeddings = await generateEmbeddingsBatch(chunks)

  // Store in Supabase
  const supabase = getSupabaseAdmin()
  const rows = chunks.map((content, i) => ({
    project_id: projectId,
    file_name: fileName,
    chunk_index: i,
    content,
    embedding: embeddings[i],
  }))

  const { error } = await supabase
    .from('project_chunks')
    .insert(rows)

  if (error) throw new Error(`Database error: ${error.message}`)

  return { chunks: chunks.length, skipped: false }
}

// -- List ingested files for a project -------------------------
export async function getProjectFiles(
  projectId: string
): Promise<{ file_name: string; chunk_count: number; created_at: string }[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('project_chunks')
    .select('file_name, created_at')
    .eq('project_id', projectId)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)

  // Group by file name
  const fileMap = new Map<string, { count: number; created_at: string }>()
  for (const row of data ?? []) {
    const existing = fileMap.get(row.file_name)
    if (existing) {
      existing.count++
    } else {
      fileMap.set(row.file_name, { count: 1, created_at: row.created_at })
    }
  }

  return Array.from(fileMap.entries()).map(([file_name, { count, created_at }]) => ({
    file_name,
    chunk_count: count,
    created_at,
  }))
}
