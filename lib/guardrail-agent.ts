// lib/guardrail-agent.ts
// Validates topic names and detects hallucination before content reaches the user

const NOISE_TOPIC_PATTERNS = [
  /^(topic overview|answer to student question|plan for completing|project scenario|introduction to learning)$/i,
  /^(general|memory|unknown|none|null|undefined)$/i,
]

const HALLUCINATION_MARKERS = [
  "this isn't in your uploaded materials, but generally",
  "not available in the uploaded",
  "based on general knowledge",
  "not provided in the materials",
]

export function isValidTopicName(topic: string | null | undefined): boolean {
  if (!topic) return false
  const t = topic.trim()
  if (t.length < 4 || t.length > 60) return false
  if (t.split(' ').length < 2) return false
  if (NOISE_TOPIC_PATTERNS.some(p => p.test(t))) return false
  if (/^[A-Z\s]{6,}$/.test(t)) return false
  if (/^(from|let|here|the|what|how|why|teach|forget|start|begin|contents|unit|chapter|section|approaching|summary|next steps)/i.test(t)) return false
  return true
}

export function detectsHallucination(answer: string): boolean {
  const lower = answer.toLowerCase()
  return HALLUCINATION_MARKERS.some(m => lower.includes(m.toLowerCase()))
}

export function runGuardrails(answer: string, topic: string | null): {
  passed: boolean
  issues: string[]
} {
  const issues: string[] = []
  if (topic && !isValidTopicName(topic)) issues.push('Noise topic: ' + topic)
  if (answer.trim().length < 50) issues.push('Answer too short')
  if (detectsHallucination(answer)) issues.push('Hallucination marker detected')
  return { passed: issues.length === 0, issues }
}
