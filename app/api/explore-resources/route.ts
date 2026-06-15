// app/api/explore-resources/route.ts
// Returns YouTube videos + suggested search queries for a topic
// YouTube Data API v3 is FREE: 10,000 units/day, search = 100 units each = 100 free searches/day

import { NextResponse } from 'next/server'
import { requireUser } from '@/lib/auth'

export async function GET(req: Request) {
  const auth = await requireUser()
  if (!auth.ok) return auth.response
  const { searchParams } = new URL(req.url)
  const topic = searchParams.get('topic')
  const subject = searchParams.get('subject') || ''

  if (!topic) {
    return NextResponse.json({ error: 'topic required' }, { status: 400 })
  }

  const results: {
    videos: { title: string; videoId: string; thumbnail: string; channelTitle: string; viewCount?: string }[]
    searchSuggestions: { label: string; url: string }[]
    researchSuggestions: { label: string; url: string }[]
  } = {
    videos: [],
    searchSuggestions: [],
    researchSuggestions: [],
  }

  // YouTube Data API v3 (free, 100 units per search request, 10K units/day)
  const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY
  if (YOUTUBE_API_KEY) {
    try {
      const query = encodeURIComponent(`${topic} ${subject} explained tutorial`)
      const ytUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${query}&type=video&maxResults=3&order=relevance&videoDuration=medium&key=${YOUTUBE_API_KEY}`
      const ytRes = await fetch(ytUrl)

      if (ytRes.ok) {
        const ytData = await ytRes.json()
        results.videos = (ytData.items || []).map((item: any) => ({
          title: item.snippet.title,
          videoId: item.id.videoId,
          thumbnail: item.snippet.thumbnails?.default?.url || '',
          channelTitle: item.snippet.channelTitle,
        }))
      }
    } catch {}
  }

  // Always generate search suggestions (zero cost, works for any topic)
  const topicEncoded = encodeURIComponent(topic)
  const subjectEncoded = encodeURIComponent(subject)

  results.searchSuggestions = [
    {
      label: `"${topic}" explained simply`,
      url: `https://www.youtube.com/results?search_query=${topicEncoded}+${subjectEncoded}+explained`,
    },
    {
      label: `${topic} real-world examples`,
      url: `https://www.youtube.com/results?search_query=${topicEncoded}+real+world+examples`,
    },
  ]

  results.researchSuggestions = [
    {
      label: `Research papers on "${topic}"`,
      url: `https://scholar.google.com/scholar?q=${topicEncoded}+${subjectEncoded}`,
    },
    {
      label: `${topic} case studies 2024`,
      url: `https://scholar.google.com/scholar?q=${topicEncoded}+case+study&as_ylo=2022`,
    },
  ]

  return NextResponse.json(results)
}
