// app/project/[id]/overview/page.tsx
"use client"

import { useCallback, useEffect, useState, Suspense } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import { getMasteryColor, getMasteryLabel } from "@/lib/spaced-repetition"
import { normalizeTopicName } from "@/lib/topics"

type OverviewData = {
  proficiencyScore: number
  totalChunks: number
  filesUploaded: number
  files: { file_name: string; created_at: string }[]
  totalMessages: number
  concepts: {
    total: number
    mastered: number
    learning: number
    beginner: number
    weak: TopicPerformance[]
    dueForReview: number
    dueTopics?: string[]
    all: TopicPerformance[]
  }
  quiz: {
    totalAttempted: number
    accuracy: number
    quizzesTillAccuracyActive?: number
  }
  activity?: {
    studyStreak: number
    activeDays: number
  }
}

type TopicPerformance = {
  id?: string
  concept_name?: string
  topic_name?: string
  confidence_score: number
  times_reviewed: number
  times_correct: number
  times_wrong: number
  next_review?: string
}

type Project = {
  id: string
  name: string
  description?: string
}

type RoadmapTopic = {
  id: number
  title: string
  description: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  estimatedMinutes: number
  keywords: string[]
}

type Roadmap = {
  subject: string
  description: string
  totalTopics: number
  topics: RoadmapTopic[]
}

const difficultyColor: Record<string, string> = {
  beginner: 'var(--green)',
  intermediate: 'var(--amber)',
  advanced: 'var(--red)',
}

const difficultyBg: Record<string, string> = {
  beginner: 'var(--answer-correct)',
  intermediate: 'rgba(251, 191, 36, 0.14)',
  advanced: 'var(--answer-wrong)',
}

function conceptName(concept: TopicPerformance): string {
  return normalizeTopicName(concept.topic_name || concept.concept_name)
}

function OverviewPageInner() {
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const projectId = params.id as string

  const [data, setData] = useState<OverviewData | null>(null)
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [resetting, setResetting] = useState(false)
  const [editingProfile, setEditingProfile] = useState(false)
  const [profileForm, setProfileForm] = useState({
    goal: '', examDate: '', background: '', selfLevel: '',
    learningStyle: 'balanced', timePerDay: '30', dyslexia: false,
  })
  const [savingProfile, setSavingProfile] = useState(false)
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null)
  const [roadmapLoading, setRoadmapLoading] = useState(false)
  const [roadmapError, setRoadmapError] = useState<string | null>(null)
  const [gapFilling, setGapFilling] = useState(false)
  const [gapResult, setGapResult] = useState<string | null>(null)
  const [gapStillRemaining, setGapStillRemaining] = useState(0)

  const tabParam = searchParams.get('tab')
  const activeTab: 'overview' | 'roadmap' = tabParam === 'roadmap' ? 'roadmap' : 'overview'

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      // Use the API route - never call Supabase directly from a client component
      const [projRes, overviewRes] = await Promise.all([
        fetch(`/api/projects/${projectId}`),
        fetch(`/api/overview?projectId=${projectId}`),
      ])
      if (projRes.ok) setProject(await projRes.json())
      if (overviewRes.ok) setData(await overviewRes.json())
    } catch {
      console.error('Failed to load overview data')
    } finally {
      setLoading(false)
    }
  }, [projectId])

  const loadRoadmap = useCallback(async (forceRegenerate = false) => {
    setRoadmapLoading(true)
    setRoadmapError(null)
    try {
      if (forceRegenerate) {
        await fetch(`/api/topics?projectId=${projectId}`, { method: 'DELETE' })
      }
      const res = await fetch(`/api/topics?projectId=${projectId}`)
      if (!res.ok) {
        const err = await res.json()
        setRoadmapError(err.error || 'Failed to generate roadmap')
        return
      }
      const data = await res.json()
      setRoadmap(data)
    } catch {
      setRoadmapError('Failed to generate roadmap')
    } finally {
      setRoadmapLoading(false)
    }
  }, [projectId])

  useEffect(() => {
    void Promise.resolve().then(() => loadData())
  }, [loadData])

  useEffect(() => {
    // Only load roadmap if: on roadmap tab, no data, not already loading, and no prior error
    // The error guard is critical - without it a 404 causes an infinite retry loop
    if (activeTab === 'roadmap' && !roadmap && !roadmapLoading && !roadmapError) {
      void Promise.resolve().then(() => loadRoadmap())
    }
  }, [activeTab, loadRoadmap, roadmap, roadmapLoading, roadmapError])

  async function saveProfile() {
    if (!projectId) return
    setSavingProfile(true)
    try {
      await fetch('/api/learner-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          exam_goal: profileForm.goal || null,
          exam_date: profileForm.examDate || null,
          background: profileForm.background || null,
          self_reported_level: profileForm.selfLevel || null,
          learning_style: profileForm.learningStyle,
          dyslexia_mode: profileForm.dyslexia,
          // NOTE: detected_level is intentionally NOT updated here
          // The system auto-detects level from quiz performance and keeps it
        }),
      })
      setEditingProfile(false)
      window.location.reload()
    } catch {
      alert('Failed to save profile. Please try again.')
    } finally {
      setSavingProfile(false)
    }
  }

  function openEditProfile() {
    // Pre-fill form with existing data if available
    if (data) {
      setProfileForm({
        goal: '',
        examDate: '',
        background: '',
        selfLevel: '',
        learningStyle: 'balanced',
        timePerDay: '30',
        dyslexia: false,
      })
    }
    setEditingProfile(true)
  }

  type ResetType = 'chat' | 'quiz' | 'concepts' | 'full' | 'hard'

  async function handleReset(type: ResetType) {
    const labels: Record<string, string> = {
      chat: 'Clear chat history',
      quiz: 'Reset quiz scores',
      concepts: 'Reset concept map',
      full: 'Full reset (all progress)',
      hard: 'Hard reset course',
    }
    const descriptions: Record<string, string> = {
      chat: 'This removes all conversation messages. Your uploaded files and concept map are kept.',
      quiz: 'This clears quiz history and accuracy stats. Your chat and concept map are kept.',
      concepts: 'This resets your concept mastery map and quiz history. Your chat history is kept.',
      full: 'This clears chat history, quiz scores, and concept map. Your uploaded PDFs and AI knowledge base are NOT deleted.',
      hard: 'This deletes chat, quiz scores, concept map, generated AI brain, uploaded files, and indexed chunks for this course only.',
    }

    const confirmed = confirm(`${labels[type]}?\n\n${descriptions[type]}`)
    if (!confirmed) return

    setResetting(true)
    try {
      const res = await fetch('/api/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, type }),
      })
      if (res.ok) {
        await loadData()
        alert(`Done. ${labels[type]} complete.`)
      } else {
        alert('Reset failed. Please try again.')
      }
    } catch {
      alert('Reset failed.')
    } finally {
      setResetting(false)
    }
  }

  async function fillGaps() {
    setGapFilling(true)
    setGapResult(null)
    try {
      const res = await fetch('/api/fill-gaps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId }),
      })
      const data = await res.json()
      if (res.ok) {
        setGapResult(data.message || 'Gap filling complete.')
        setGapStillRemaining(data.stillRemaining || 0)
      } else {
        setGapResult(data.error || 'Gap filling failed.')
        setGapStillRemaining(0)
      }
    } catch {
      setGapResult('Gap filling failed. Please try again.')
      setGapStillRemaining(0)
    } finally {
      setGapFilling(false)
    }
  }

  function startTopicQuiz(topic: RoadmapTopic) {
    router.push(`/project/${projectId}/quiz?topic=${encodeURIComponent(topic.title)}`)
  }

  function studyTopic(topic: RoadmapTopic) {
    const message = encodeURIComponent(`Teach me about "${topic.title}"`)
    router.push(`/project/${projectId}?message=${message}`)
  }

  function getTopicMastery(topic: RoadmapTopic) {
    if (!data?.concepts.all) return null
    return data.concepts.all.find(
      c => conceptName(c).toLowerCase() === topic.title.toLowerCase() ||
           topic.keywords.some((k: string) => conceptName(c).toLowerCase().includes(k.toLowerCase()))
    ) || null
  }

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', background: 'var(--bg-base)', display: 'flex',
        alignItems: 'center', justifyContent: 'center', color: 'var(--text-primary)',
        fontFamily: 'var(--font-sans)',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 32, marginBottom: 16 }}></div>
          <div style={{ color: 'var(--text-secondary)' }}>Loading your progress...</div>
        </div>
      </div>
    )
  }

  const proficiency = data?.proficiencyScore || 0
  const proficiencyColor = proficiency >= 70 ? 'var(--green)' : proficiency >= 40 ? 'var(--amber)' : 'var(--red)'

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', color: 'var(--text-primary)', fontFamily: 'var(--font-sans)' }}>

      {/* TOP NAV */}
      <div style={{
        background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)',
        padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button
            onClick={() => router.push('/dashboard')}
            style={{ background: 'none', border: '1px solid var(--border)', color: 'var(--text-secondary)', padding: '8px 16px', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}
          >
       Dashboard
          </button>
          <div>
            <div style={{ fontSize: 20, fontWeight: 'bold' }}>{project?.name || 'Project'}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{project?.description}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button
            onClick={() => router.push(`/project/${projectId}`)}
            style={{ background: 'var(--accent)', border: 'none', color: 'var(--text-primary)', padding: '10px 24px', borderRadius: 10, cursor: 'pointer', fontWeight: 'bold', fontSize: 14 }}
          >
             Start Learning
          </button>
          <button
            onClick={() => router.push(`/project/${projectId}/quiz`)}
            style={{ background: 'var(--purple)', border: 'none', color: 'var(--text-primary)', padding: '10px 24px', borderRadius: 10, cursor: 'pointer', fontWeight: 'bold', fontSize: 14 }}
          >
             Practice Quiz
          </button>
        </div>
      </div>

      {/* TABS */}
      <div style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)', padding: '0 32px', display: 'flex', gap: 4 }}>
        {[
          { key: 'overview', label: ' Progress Overview' },
          { key: 'roadmap', label: ' Course Roadmap' },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => {
              if (tab.key === 'roadmap') {
                router.push(`/project/${projectId}/overview?tab=roadmap`)
              } else {
                router.push(`/project/${projectId}/overview`)
              }
            }}
            style={{
              padding: '12px 20px', background: 'none', border: 'none',
              borderBottom: activeTab === tab.key ? '2px solid #2563eb' : '2px solid transparent',
              color: activeTab === tab.key ? 'var(--accent)' : 'var(--text-muted)',
              cursor: 'pointer', fontSize: 13,
              fontWeight: activeTab === tab.key ? 500 : 400,
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div style={{ padding: '32px', maxWidth: 1400, margin: '0 auto' }}>

        {/* -- OVERVIEW TAB -- */}
        {activeTab === 'overview' && (
          <>
            {/* TOP STATS */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
              <div style={{ background: 'var(--bg-surface)', border: `1px solid ${proficiencyColor}44`, borderRadius: 16, padding: 24, textAlign: 'center' }}>
                <div style={{ fontSize: 48, fontWeight: 'bold', color: proficiencyColor }}>{proficiency}%</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 4 }}>Proficiency Score</div>
                <div style={{ marginTop: 8, fontSize: 11, padding: '3px 10px', borderRadius: 99, background: `${proficiencyColor}22`, color: proficiencyColor, display: 'inline-block' }}>
                  {proficiency >= 70 ? 'Strong' : proficiency >= 40 ? 'Developing' : 'Getting Started'}
                </div>
              </div>
              <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 24, textAlign: 'center' }}>
                <div style={{ fontSize: 48, fontWeight: 'bold', color: 'var(--cyan)' }}>{data?.totalChunks || 0}</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 4 }}>Knowledge Chunks</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>from {data?.filesUploaded || 0} files</div>
              </div>
              <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 24, textAlign: 'center' }}>
                <div style={{ fontSize: 48, fontWeight: 'bold', color: 'var(--purple)' }}>
                  {data?.quiz.totalAttempted && data.quiz.totalAttempted >= 10
                    ? `${data.quiz.accuracy}%`
                    : `${data?.quiz.totalAttempted || 0}/10`}
                </div>
                <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 4 }}>Quiz Accuracy</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>
                  {(data?.quiz.totalAttempted || 0) < 10
                    ? `Answer ${10 - (data?.quiz.totalAttempted || 0)} more questions to see accuracy`
                    : `${data?.quiz.totalAttempted} questions attempted`}
                </div>
              </div>
              <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 24, textAlign: 'center' }}>
                <div style={{ fontSize: 48, fontWeight: 'bold', color: 'var(--green)' }}>{data?.totalMessages || 0}</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 4 }}>Tutor Interactions</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>{data?.concepts.dueForReview || 0} concepts due for review</div>
              </div>
              <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 24, textAlign: 'center' }}>
                <div style={{ fontSize: 48, fontWeight: 'bold', color: 'var(--amber)' }}>{data?.activity?.studyStreak || 0}</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 4 }}>Day Study Streak</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>{data?.activity?.activeDays || 0} active study days</div>
              </div>
            </div>

            {/* GAP FILL CARD */}
            <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 20, marginBottom: 32, display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 240 }}>
                <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>Fill exam coverage gaps</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4, lineHeight: 1.5 }}>
                  Generate supplemental notes for exam topics not covered by your uploaded materials. These are clearly labelled as supplemental and shown with a badge in the tutor - never mixed silently with your own materials.
                </div>
                {gapResult && (
                  <div style={{ fontSize: 12, color: 'var(--accent)', marginTop: 8 }}>{gapResult}</div>
                )}
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  onClick={fillGaps}
                  disabled={gapFilling}
                  style={{ background: gapFilling ? 'var(--bg-elevated)' : 'var(--accent)', color: gapFilling ? 'var(--text-muted)' : 'white', border: 'none', borderRadius: 10, padding: '10px 20px', fontSize: 14, fontWeight: 600, cursor: gapFilling ? 'default' : 'pointer', whiteSpace: 'nowrap' }}
                >
                  {gapFilling ? 'Filling gaps...' : gapResult ? 'Fill gaps' : 'Fill gaps'}
                </button>
                {gapStillRemaining > 0 && !gapFilling && (
                  <button
                    onClick={fillGaps}
                    style={{ background: 'transparent', color: 'var(--accent)', border: '1px solid var(--accent)', borderRadius: 10, padding: '10px 20px', fontSize: 14, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
                  >
                    Fill next {Math.min(5, gapStillRemaining)} of {gapStillRemaining} remaining
                  </button>
                )}
              </div>
            </div>

            {/* MAIN GRID */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))', gap: 24 }}>

              {/* LEFT */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

                {/* Concept Mastery Map - Sprint 3: sorted grid with confidence % */}
                <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 24 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <h3 style={{ margin: 0, fontSize: 16 }}>Concept Mastery Map</h3>
                    {(data?.concepts.all.length || 0) > 0 && (
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {data?.concepts.mastered}/{data?.concepts.total} mastered
                      </span>
                    )}
                  </div>
                  {(data?.concepts.all.length || 0) === 0 ? (
                    <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>
                      Start chatting with your tutor to build your concept map
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {[...(data?.concepts.all || [])].sort((a, b) => b.confidence_score - a.confidence_score).map((concept) => (
                        <button
                          key={concept.id}
                          onClick={() => router.push('/project/' + projectId + '/quiz?topic=' + encodeURIComponent(conceptName(concept)))}
                          title={getMasteryLabel(concept.confidence_score) + ' - click to quiz on this topic'}
                          style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 10, cursor: 'pointer', background: 'var(--bg-elevated)', border: '1px solid var(--border)', textAlign: 'left' }}
                        >
                          <div style={{ width: 8, height: 8, borderRadius: '50%', flexShrink: 0, background: getMasteryColor(concept.confidence_score) }} />
                          <div style={{ flex: 1, fontSize: 13, color: 'var(--text-primary)' }}>{conceptName(concept)}</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                            <div style={{ width: 80, height: 4, borderRadius: 2, background: 'var(--border)', overflow: 'hidden' }}>
                              <div style={{ width: concept.confidence_score + '%', height: '100%', background: getMasteryColor(concept.confidence_score), borderRadius: 2 }} />
                            </div>
                            <span style={{ fontSize: 11, color: getMasteryColor(concept.confidence_score), width: 32, textAlign: 'right' }}>{concept.confidence_score}%</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 16, marginTop: 16, flexWrap: 'wrap' }}>
                    {[
                      { label: 'Mastered', color: 'var(--green)' },
                      { label: 'Practicing', color: 'var(--accent)' },
                      { label: 'Learning', color: 'var(--amber)' },
                      { label: 'Beginner', color: 'var(--red)' },
                    ].map(item => (
                      <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div style={{ width: 10, height: 10, borderRadius: '50%', background: item.color }} />
                        <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{item.label}</span>
                      </div>
                    ))}
                  </div>
                  {(data?.concepts.all.length || 0) > 0 && (
                    <div style={{ marginTop: 10, fontSize: 11, color: 'var(--text-muted)' }}>
                      Click any concept to quiz on it. Sorted highest mastery first.
                    </div>
                  )}
                </div>

                {/* Weak Concepts */}
                {(data?.concepts.weak.length || 0) > 0 && (
                  <div style={{ background: 'var(--bg-surface)', border: '1px solid #ef444433', borderRadius: 16, padding: 24 }}>
                    <h3 style={{ margin: '0 0 16px', fontSize: 16, color: 'var(--red)' }}> Needs More Practice</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {data?.concepts.weak.map((concept) => (
                        <div key={concept.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-elevated)', padding: '10px 14px', borderRadius: 10 }}>
                          <div>
                            <div style={{ fontSize: 13 }}>{conceptName(concept)}</div>
                            <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>{concept.times_wrong} wrong / {concept.times_reviewed} reviews</div>
                          </div>
                          <button
                            onClick={() => router.push(`/project/${projectId}/quiz?topic=${encodeURIComponent(conceptName(concept))}`)}
                            style={{ background: '#ef444422', border: '1px solid #ef444444', color: 'var(--red)', padding: '6px 12px', borderRadius: 8, cursor: 'pointer', fontSize: 12 }}
                          >
                            Practice
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Learning Path */}
                <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 24 }}>
                  <h3 style={{ margin: '0 0 16px', fontSize: 16 }}> Learning Path</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {[
                      { label: 'Upload study materials', done: (data?.filesUploaded || 0) > 0, icon: '' },
                      { label: 'Start first chat session', done: (data?.totalMessages || 0) > 0, icon: '' },
                      { label: 'Complete 10 quiz questions', done: (data?.quiz.totalAttempted || 0) >= 10, icon: '' },
                      { label: 'Master 5 concepts', done: (data?.concepts.mastered || 0) >= 5, icon: '' },
                      { label: 'Reach 60% proficiency', done: proficiency >= 60, icon: '' },
                      { label: 'Master all concepts', done: proficiency >= 90, icon: '' },
                    ].map((step, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: step.done ? '#15803d22' : 'var(--bg-elevated)', borderRadius: 10, border: `1px solid ${step.done ? '#22c55e33' : 'var(--border)'}` }}>
                        <div style={{ fontSize: 18 }}>{step.icon}</div>
                        <div style={{ fontSize: 13, color: step.done ? 'var(--green)' : 'var(--text-secondary)' }}>{step.label}</div>
                        {step.done && <div style={{ marginLeft: 'auto', color: 'var(--green)', fontSize: 12, fontWeight: 700 }}>Done</div>}
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* RIGHT */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

                {/* Spaced Repetition Queue */}
                <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 24 }}>
                  <h3 style={{ margin: '0 0 16px', fontSize: 16 }}> Spaced Repetition Queue</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
                    {[
                      { value: data?.concepts.dueForReview || 0, label: 'Due Today', color: 'var(--red)' },
                      { value: data?.concepts.learning || 0, label: 'In Progress', color: 'var(--amber)' },
                      { value: data?.concepts.mastered || 0, label: 'Mastered', color: 'var(--green)' },
                    ].map(item => (
                      <div key={item.label} style={{ background: 'var(--bg-elevated)', borderRadius: 12, padding: 16, textAlign: 'center' }}>
                        <div style={{ fontSize: 28, fontWeight: 'bold', color: item.color }}>{item.value}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4 }}>{item.label}</div>
                      </div>
                    ))}
                  </div>
                  {(data?.concepts.dueForReview || 0) > 0 ? (
                    <button
                      onClick={() => {
                        const topics = data?.concepts.dueTopics || []
                        if (topics.length === 1) {
                          router.push(`/project/${projectId}/quiz?topic=${encodeURIComponent(topics[0])}&mode=review`)
                        } else if (topics.length > 1) {
                          router.push(`/project/${projectId}/quiz?topics=${encodeURIComponent(topics.join(','))}&mode=review`)
                        } else {
                          router.push(`/project/${projectId}/quiz`)
                        }
                      }}
                      style={{ width: '100%', padding: '12px', background: 'var(--purple)', border: 'none', borderRadius: 10, color: 'var(--text-primary)', fontWeight: 'bold', cursor: 'pointer', fontSize: 14 }}
                    >
                      Review {data?.concepts.dueForReview} concepts now
                    </button>
                  ) : (
                    <div style={{ textAlign: 'center', color: 'var(--green)', fontSize: 13, padding: '10px', background: '#15803d22', borderRadius: 10 }}>
                      All caught up. No reviews due right now.
                    </div>
                  )}
                </div>

                {/* Knowledge Base */}
                <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 24 }}>
                  <h3 style={{ margin: '0 0 16px', fontSize: 16 }}> Knowledge Base</h3>
                  {(data?.files.length || 0) === 0 ? (
                    <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>
                      No files uploaded yet.
                      <br />
                      <button onClick={() => router.push(`/project/${projectId}`)} style={{ marginTop: 12, background: 'var(--accent)', border: 'none', color: 'var(--text-primary)', padding: '8px 16px', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}>
                        Upload Study Materials
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {data?.files.map((file, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--bg-elevated)', padding: '10px 14px', borderRadius: 10 }}>
                          <div style={{ fontSize: 18 }}>
                            {file.file_name.endsWith('.pdf') ? '' : file.file_name.endsWith('.docx') ? '' : ''}
                          </div>
                          <div>
                            <div style={{ fontSize: 12, wordBreak: 'break-word' }}>{file.file_name}</div>
                            <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>{new Date(file.created_at).toLocaleDateString()}</div>
                          </div>
                          <div style={{ marginLeft: 'auto', fontSize: 10, color: 'var(--green)', background: '#15803d22', padding: '2px 8px', borderRadius: 99 }}>
                            Indexed
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Overall Progress */}
                <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 24 }}>
                  <h3 style={{ margin: '0 0 16px', fontSize: 16 }}> Overall Progress</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {[
                      { label: 'Knowledge Base', value: Math.min(100, Math.round((data?.totalChunks || 0) / 100 * 100)), color: 'var(--cyan)' },
                      { label: 'Concepts Mastered', value: data?.concepts.total ? Math.round(((data.concepts.mastered || 0) / data.concepts.total) * 100) : 0, color: 'var(--green)' },
                      { label: 'Quiz Accuracy', value: data?.quiz.accuracy || 0, color: 'var(--purple)' },
                      { label: 'Overall Proficiency', value: proficiency, color: proficiencyColor },
                    ].map((item, i) => (
                      <div key={i}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{item.label}</span>
                          <span style={{ fontSize: 12, color: item.color }}>{Math.round(item.value)}%</span>
                        </div>
                        <div style={{ height: 8, background: 'var(--bg-elevated)', borderRadius: 4, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${item.value}%`, background: item.color, borderRadius: 4, transition: 'width 0.5s ease' }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Edit Learning Profile */}
                <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 16, padding: 24, marginBottom: 16 }}>
                  <h3 style={{ margin: '0 0 6px', fontSize: 16, color: 'var(--text-primary)' }}>Learning Profile</h3>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16, lineHeight: 1.6 }}>
                    Update your learning style, pace, and study preferences. Your AI-detected level is preserved automatically. To set an exam deadline and daily plan, <a href="/goal/new" style={{ color: 'var(--accent)' }}>create a study goal</a>.
                  </p>
                  {!editingProfile ? (
                    <button
                      onClick={openEditProfile}
                      style={{ padding: '10px 16px', background: 'var(--blue)', border: 'none', borderRadius: 10, color: 'var(--on-accent)', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}
                    >
                      Edit Learning Profile
                    </button>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                        <div>
                          <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Exam goal</label>
                          <input
                            value={profileForm.goal}
                            onChange={e => setProfileForm(f => ({ ...f, goal: e.target.value }))}
                            placeholder="e.g. Pass Six Sigma Yellow Belt"
                            style={{ width: '100%', padding: '8px 12px', background: 'var(--bg-main)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 13, boxSizing: 'border-box' as const }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Exam date (optional)</label>
                          <input
                            type="date"
                            value={profileForm.examDate}
                            onChange={e => setProfileForm(f => ({ ...f, examDate: e.target.value }))}
                            style={{ width: '100%', padding: '8px 12px', background: 'var(--bg-main)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 13, boxSizing: 'border-box' as const }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Your background / job role</label>
                          <input
                            value={profileForm.background}
                            onChange={e => setProfileForm(f => ({ ...f, background: e.target.value }))}
                            placeholder="e.g. Mechanical engineer"
                            style={{ width: '100%', padding: '8px 12px', background: 'var(--bg-main)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 13, boxSizing: 'border-box' as const }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Daily study time (minutes)</label>
                          <select
                            value={profileForm.timePerDay}
                            onChange={e => setProfileForm(f => ({ ...f, timePerDay: e.target.value }))}
                            style={{ width: '100%', padding: '8px 12px', background: 'var(--bg-main)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 13 }}
                          >
                            {['15','20','30','45','60','90'].map(m => (
                              <option key={m} value={m}>{m} min/day</option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div>
                        <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 8 }}>Learning style</label>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' as const }}>
                          {[
                            { value: 'balanced', label: 'Balanced' },
                            { value: 'example-first', label: 'Examples first' },
                            { value: 'text-heavy', label: 'Detailed text' },
                            { value: 'analogy-based', label: 'Analogies' },
                          ].map(opt => (
                            <button
                              key={opt.value}
                              onClick={() => setProfileForm(f => ({ ...f, learningStyle: opt.value }))}
                              style={{ padding: '6px 14px', borderRadius: 20, border: '1px solid var(--border)', background: profileForm.learningStyle === opt.value ? 'var(--blue)' : 'var(--bg-main)', color: profileForm.learningStyle === opt.value ? 'white' : 'var(--text-secondary)', fontSize: 12, cursor: 'pointer' }}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-secondary)', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={profileForm.dyslexia}
                          onChange={e => setProfileForm(f => ({ ...f, dyslexia: e.target.checked }))}
                        />
                        Dyslexia-friendly mode (shorter sentences, more bullet points)
                      </label>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          onClick={saveProfile}
                          disabled={savingProfile}
                          style={{ padding: '10px 20px', background: 'var(--blue)', border: 'none', borderRadius: 10, color: 'var(--on-accent)', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}
                        >
                          {savingProfile ? 'Saving...' : 'Save changes'}
                        </button>
                        <button
                          onClick={() => setEditingProfile(false)}
                          style={{ padding: '10px 16px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text-muted)', cursor: 'pointer', fontSize: 13 }}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Reset Options */}
                <div style={{ background: 'var(--bg-surface)', border: '1px solid #ef444422', borderRadius: 16, padding: 24 }}>
                  <h3 style={{ margin: '0 0 6px', fontSize: 16, color: 'var(--red)' }}> Reset Options</h3>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16, lineHeight: 1.6 }}>
                    Use hard reset when a course brain has been polluted by the wrong materials.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {[
                      { label: 'Clear chat history', type: 'chat' as const, desc: 'Removes conversation messages' },
                      { label: 'Reset quiz scores', type: 'quiz' as const, desc: 'Clears quiz history' },
                      { label: 'Reset concept map', type: 'concepts' as const, desc: 'Clears mastery tracking' },
                      { label: 'Full reset', type: 'full' as const, desc: 'Clears progress, keeps files' },
                      { label: 'Hard reset', type: 'hard' as const, desc: 'Deletes files and AI brain' },
                    ].map(item => (
                      <button
                        key={item.type}
                        onClick={() => handleReset(item.type)}
                        disabled={resetting}
                        style={{ padding: '10px 14px', background: 'transparent', border: '1px solid #ef444433', borderRadius: 10, color: resetting ? 'var(--text-muted)' : 'var(--red)', cursor: resetting ? 'not-allowed' : 'pointer', fontSize: 12, textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                      >
                        <span>{item.label}</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>{item.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          </>
        )}

        {/* -- ROADMAP TAB -- */}
        {activeTab === 'roadmap' && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 22 }}>
                  {roadmap ? ` ${roadmap.subject}` : ' Course Roadmap'}
                </h2>
                {roadmap && <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 6 }}>{roadmap.description}</p>}
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                {roadmap && (
                  <button
                    onClick={() => loadRoadmap(true)}
                    disabled={roadmapLoading}
                    style={{ padding: '8px 16px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 12 }}
                  >
                     Regenerate
                  </button>
                )}
                {!roadmap && !roadmapLoading && (
                  <button
                    onClick={() => loadRoadmap()}
                    style={{ padding: '10px 24px', background: 'var(--accent)', border: 'none', borderRadius: 10, color: 'var(--text-primary)', cursor: 'pointer', fontWeight: 'bold', fontSize: 14 }}
                  >
                     Generate Course Roadmap
                  </button>
                )}
              </div>
            </div>

            {roadmapLoading && (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <div style={{ fontSize: 32, marginBottom: 16 }}></div>
                <div style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 8 }}>Analysing your study materials...</div>
                <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>This takes 10-20 seconds. The AI is reading your PDFs and building a personalised course structure.</div>
              </div>
            )}

            {roadmapError && !roadmapLoading && (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <div style={{ color: 'var(--red)', marginBottom: 12 }}> {roadmapError}</div>
                {roadmapError.includes('No content') ? (
                  <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                    Upload your study materials first, then generate the roadmap.
                    <br />
                    <button onClick={() => router.push(`/project/${projectId}`)} style={{ marginTop: 12, background: 'var(--accent)', border: 'none', color: 'var(--text-primary)', padding: '8px 16px', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}>
                      Upload Materials
                    </button>
                  </div>
                ) : (
                  <button onClick={() => loadRoadmap()} style={{ background: 'var(--accent)', border: 'none', color: 'var(--text-primary)', padding: '8px 16px', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}>
                    Try Again
                  </button>
                )}
              </div>
            )}

            {!roadmap && !roadmapLoading && !roadmapError && (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}></div>
                <h3 style={{ marginBottom: 12, color: 'var(--text-primary)' }}>Generate Your Course Roadmap</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14, maxWidth: 500, margin: '0 auto 24px', lineHeight: 1.7 }}>
                  LearnOS will read your uploaded PDFs and automatically extract all the topics you need to learn, ordered from foundational to advanced.
                </p>
                {(data?.filesUploaded || 0) === 0 ? (
                  <div style={{ color: 'var(--amber)', fontSize: 13 }}>Upload study materials first to generate a roadmap.</div>
                ) : (
                  <button
                    onClick={() => loadRoadmap()}
                    style={{ padding: '14px 32px', background: 'var(--accent)', border: 'none', borderRadius: 12, color: 'var(--text-primary)', cursor: 'pointer', fontWeight: 'bold', fontSize: 15 }}
                  >
                     Generate Roadmap from My PDFs
                  </button>
                )}
              </div>
            )}

            {roadmap && !roadmapLoading && (
              <>
                <div style={{ display: 'flex', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
                  {[
                    { label: 'Total Topics', value: roadmap.totalTopics, color: 'var(--cyan)' },
                    { label: 'Concepts Tracked', value: data?.concepts.total || 0, color: 'var(--purple)' },
                    { label: 'Mastered', value: data?.concepts.mastered || 0, color: 'var(--green)' },
                  ].map(stat => (
                    <div key={stat.label} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '12px 20px', textAlign: 'center', flex: 1, minWidth: 120 }}>
                      <div style={{ fontSize: 24, fontWeight: 'bold', color: stat.color }}>{stat.value}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{stat.label}</div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
                  {roadmap.topics.map((topic, index) => {
                    const mastery = getTopicMastery(topic)
                    const masteryColor = mastery ? getMasteryColor(mastery.confidence_score) : 'var(--text-muted)'
                    const masteryLabel = mastery ? getMasteryLabel(mastery.confidence_score) : 'Not started'
                    const correct = mastery?.times_correct || 0
                    const wrong = mastery?.times_wrong || 0
                    const attempted = correct + wrong
                    const quizScore = attempted > 0 ? Math.round((correct / attempted) * 100) : null

                    return (
                      <div
                        key={topic.id}
                        style={{ background: 'var(--bg-surface)', border: `1px solid ${mastery ? masteryColor + '44' : 'var(--bg-elevated)'}`, borderRadius: 16, padding: 20 }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 'bold', color: 'var(--text-secondary)' }}>
                              {index + 1}
                            </div>
                            <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 99, background: difficultyBg[topic.difficulty] || 'var(--bg-elevated)', color: difficultyColor[topic.difficulty] || 'var(--text-secondary)' }}>
                              {topic.difficulty}
                            </span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <div style={{ width: 8, height: 8, borderRadius: '50%', background: masteryColor }} />
                            <span style={{ fontSize: 11, color: masteryColor }}>{masteryLabel}</span>
                          </div>
                        </div>

                        <h3 style={{ margin: '0 0 6px', fontSize: 15, color: 'var(--text-primary)' }}>{topic.title}</h3>
                        <p style={{ margin: '0 0 12px', fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{topic.description}</p>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 14 }}>
                          {topic.keywords.slice(0, 4).map((kw: string) => (
                            <span key={kw} style={{ fontSize: 10, padding: '2px 6px', borderRadius: 4, background: 'var(--bg-elevated)', color: 'var(--text-muted)' }}>{kw}</span>
                          ))}
                        </div>

                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 14 }}> ~{topic.estimatedMinutes} min</div>

                        {quizScore !== null && (
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 14, padding: '8px 10px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 8 }}>
                            <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Quiz performance</span>
                            <span style={{ fontSize: 12, fontWeight: 700, color: quizScore >= 70 ? 'var(--green)' : quizScore >= 50 ? 'var(--amber)' : 'var(--red)' }}>
                              {correct} correct / {wrong} review
                            </span>
                          </div>
                        )}

                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            onClick={() => studyTopic(topic)}
                            style={{ flex: 1, padding: '8px', background: 'var(--accent-glow)', border: '1px solid var(--accent)', borderRadius: 8, color: 'var(--accent)', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}
                          >
                             Study
                          </button>
                          <button
                            onClick={() => startTopicQuiz(topic)}
                            style={{ flex: 1, padding: '8px', background: 'var(--bg-elevated)', border: '1px solid var(--purple)', borderRadius: 8, color: 'var(--purple)', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}
                          >
                             Quiz
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default function OverviewPage() {
  return (
    <Suspense fallback={<div style={{ padding: 40, color: "var(--text-muted)" }}>Loading...</div>}>
      <OverviewPageInner />
    </Suspense>
  )
}
