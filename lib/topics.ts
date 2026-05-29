export function normalizeTopicName(topic: string | null | undefined): string {
  return (topic || '').replace(/\s+/g, ' ').trim()
}
