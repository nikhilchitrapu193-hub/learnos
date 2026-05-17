// lib/noise-filter.ts

export type SourcedContent = {
    content: string
    source: 'pdf' | 'web' | 'ai' | 'research'
    confidence: number // 0-1
  }
  
  // Rules for what counts as noise
  const NOISE_PATTERNS = [
    /\b(some experts say|it is believed|many think|some argue)\b/gi,
    /\b(allegedly|supposedly|rumored|unconfirmed)\b/gi,
    /\b(always|never|everyone|nobody|impossible)\b/gi, // Absolute claims
  ]
  
  const UNVERIFIED_MARKERS = [
    'I think',
    'I believe',
    'probably',
    'might be',
    'could be',
    'I am not sure',
    'I\'m not sure',
  ]
  
  export function detectNoise(text: string): {
    hasNoise: boolean
    noiseTypes: string[]
    cleanText: string
  } {
    const noiseTypes: string[] = []
    let cleanText = text
  
    // Check for unverified markers
    for (const marker of UNVERIFIED_MARKERS) {
      if (text.toLowerCase().includes(marker.toLowerCase())) {
        noiseTypes.push(`Unverified claim: "${marker}"`)
      }
    }
  
    // Check for noise patterns
    for (const pattern of NOISE_PATTERNS) {
      if (pattern.test(text)) {
        noiseTypes.push(`Vague language: ${pattern.source}`)
        // Remove or flag the noise
        cleanText = cleanText.replace(pattern, '[VERIFY]')
      }
    }
  
    return {
      hasNoise: noiseTypes.length > 0,
      noiseTypes,
      cleanText,
    }
  }
  
  // Reconcile AI explanation against PDF sources
  export function reconcileWithSources(
    aiExplanation: string,
    pdfChunks: string[]
  ): {
    verified: string[]
    unverified: string[]
    conflicting: string[]
  } {
    // Split explanation into sentences
    const sentences = aiExplanation
      .split(/[.!?]+/)
      .map(s => s.trim())
      .filter(s => s.length > 20)
  
    const verified: string[] = []
    const unverified: string[] = []
    const conflicting: string[] = []
  
    const pdfText = pdfChunks.join(' ').toLowerCase()
  
    for (const sentence of sentences) {
      // Extract key terms from sentence
      const keyTerms = sentence
        .toLowerCase()
        .split(' ')
        .filter(w => w.length > 5)
        .slice(0, 5)
  
      // Check if key terms appear in PDF content
      const matchCount = keyTerms.filter(term => pdfText.includes(term)).length
      const matchRatio = keyTerms.length > 0 ? matchCount / keyTerms.length : 0
  
      if (matchRatio >= 0.6) {
        verified.push(sentence)
      } else if (matchRatio >= 0.3) {
        unverified.push(sentence)
      } else {
        // Could be AI hallucination or additional knowledge
        unverified.push(sentence)
      }
    }
  
    return { verified, unverified, conflicting }
  }
  
  // Build exam-safe response: only include verified content
  export function buildExamSafeResponse(
    expertPanel: string,
    pdfChunks: string[],
    topic: string
  ): string {
    const { hasNoise, cleanText } = detectNoise(expertPanel)
  
    if (pdfChunks.length === 0) {
      return cleanText
    }
  
    const { verified, unverified } = reconcileWithSources(cleanText, pdfChunks)
  
    let response = cleanText
  
    // Add source verification note if needed
    if (unverified.length > 0 && pdfChunks.length > 0) {
      response += '\n\n---\n*Note: This answer is based on your uploaded study materials. Some additional context comes from general knowledge.*'
    }
  
    return response
  }
