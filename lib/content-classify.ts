// lib/content-classify.ts
// Pure subject/intent classifiers for the content router. Kept dependency-free
// (no AI/DB imports) so they can be unit-tested and reused anywhere.

export type Subject =
  | 'medicine' | 'physics' | 'cs' | 'math' | 'engineering'
  | 'humanities' | 'law' | 'business' | 'general'

export type Intent = 'definition' | 'deep_theory' | 'worked_example' | 'exam_practice' | 'research'

export function classifySubject(text: string): Subject {
  const t = text.toLowerCase()
  if (/\b(disease|patient|clinical|anatomy|physiology|diagnosis|drug|medical|symptom|pathology|pharmac)/.test(t)) return 'medicine'
  if (/\b(quantum|relativity|thermodynamic|electromagnet|mechanics|particle|physics|optics)/.test(t)) return 'physics'
  if (/\b(algorithm|programming|code|software|data structure|machine learning|neural|computer|database|api)/.test(t)) return 'cs'
  if (/\b(theorem|integral|derivative|matrix|algebra|calculus|equation|probability|geometry|topology)/.test(t)) return 'math'
  if (/\b(circuit|mechanical|thermal|structural|engineering|semiconductor|control system|signal)/.test(t)) return 'engineering'
  if (/\b(history|literature|philosophy|poem|novel|classic|ancient|art|culture|language)/.test(t)) return 'humanities'
  if (/\b(law|legal|statute|court|constitution|contract|tort|jurisprudence)/.test(t)) return 'law'
  if (/\b(business|economics|finance|marketing|management|accounting|market|investment)/.test(t)) return 'business'
  return 'general'
}

export function classifyIntent(text: string): Intent {
  const t = text.toLowerCase()
  if (/\b(what is|define|definition|meaning of|explain what)/.test(t)) return 'definition'
  if (/\b(example|worked|solve|how to|step by step|walk me through)/.test(t)) return 'worked_example'
  if (/\b(exam|test|practice|question|mock|previous year|pyq)/.test(t)) return 'exam_practice'
  if (/\b(research|paper|study|latest|state of the art|recent (work|advances))/.test(t)) return 'research'
  return 'deep_theory'
}
