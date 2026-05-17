// app/project/[id]/overview/page.tsx
"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { getMasteryColor, getMasteryLabel } from "@/lib/spaced-repetition"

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
    weak: any[]
    dueForReview: number
    all: any[]
  }
  quiz: {
    totalAttempted: number
    accuracy: number
    quizzesTillAccuracyActive?: number
  }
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
  beginner: '#22c55e',
  intermediate: '#f59e0b',
  advanced: '#ef4444',
}

const difficultyBg: Record<string, string> = {
  beginner: '#15803d22',
  intermediate: '#92400e22',
  advanced: '#7f1d1d22',
}

export default function OverviewPage() {
  const params = useParams()
  const router = useRouter()
  const projectId = params.id as string

  const [data, setData] = useState<OverviewData | null>(null)
  const [project, setProject] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [resetting, setResetting] = useState(false)
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null)
  const [roadmapLoading, setRoadmapLoading] = useState(false)
  const [roadmapError, setRoadmapError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'overview' | 'roadmap'>('overview')

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setLoading(true)
    try {
      const { data: proj } = await supabase
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .single()
      setProject(proj)

      const res = await fetch(`/api/overview?projectId=${projectId}`)
      const overview = await res.json()
      setData(overview)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  async function loadRoadmap(forceRegenerate = false) {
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
    } catch (err) {
      setRoadmapError('Failed to generate roadmap')
    } finally {
      setRoadmapLoading(false)
    }
  }

  async function handleReset(type: 'chat' | 'quiz' | 'concepts' | 'full') {
    const labels: Record<string, string> = {
      chat: 'Clear chat history',
      quiz: 'Reset quiz scores',
      concepts: 'Reset concept map',
      full: 'Full reset (all progress)',
    }
    const descriptions: Record<string, string> = {
      chat: 'This removes all conversation messages. Your uploaded files and concept map are kept.',
      quiz: 'This clears quiz history and accuracy stats. Your chat and concept map are kept.',
      concepts: 'This resets your concept mastery map and quiz history. Your chat history is kept.',
      full: 'This clears chat history, quiz scores, and concept map. Your uploaded PDFs and AI knowledge base are NOT deleted.',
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
        alert(`✓ Done! ${labels[type]} complete.`)
      } else {
        alert('Reset failed. Please try again.')
      }
    } catch (err) {
      alert('Reset failed.')
    } finally {
      setResetting(false)
    }
  }

  function startTopicQuiz(topic: RoadmapTopic) {
    const params = new URLSearchParams({
      topic: topic.title,
      keywords: topic.keywords.join(','),
    })
    router.push(`/project/${projectId}/quiz?${params.toString()}`)
  }

  function studyTopic(topic: RoadmapTopic) {
    // Navigate to chat with a pre-filled message about this topic
    const message = encodeURIComponent(`Teach me about "${topic.title}"`)
    router.push(`/project/${projectId}?message=${message}`)
  }

  // Get mastery status for a roadmap topic
  function getTopicMastery(topic: RoadmapTopic) {
    if (!data?.concepts.all) return null
    const match = data.concepts.all.find(
      c => c.concept_name.toLowerCase() === topic.title.toLowerCase() ||
           topic.keywords.some(k => c.concept_name.toLowerCase().includes(k.toLowerCase()))
    )
    return match || null
  }

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', background: '#020617', display: 'flex',
        alignItems: 'center', justifyContent: 'center', color: 'white',
        fontFamily: 'Arial, sans-serif',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 32, marginBottom: 16 }}>⚡</div>
          <div style={{ color: '#94a3b8' }}>Loading your progress...</div>
        </div>
      </div>
    )
  }

  const proficiency = data?.proficiencyScore || 0
  const proficiencyColor = proficiency >= 70 ? '#22c55e' : proficiency >= 40 ? '#f59e0b' : '#ef4444'

  return (
    <div style={{ minHeight: '100vh', background: '#020617', color: 'white', fontFamily: 'Arial, sans-serif' }}>

      {/* TOP NAV */}
      <div style={{
        background: '#0f172a', borderBottom: '1px solid #1e293b',
        padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button
            onClick={() => router.push('/dashboard')}
            style={{ background: 'none', border: '1px solid #334155', color: '#94a3b8', padding: '8px 16px', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}
          >
            ← Dashboard
          </button>
          <div>
            <div style={{ fontSize: 20, fontWeight: 'bold' }}>{project?.name || 'Project'}</div>
            <div style={{ fontSize: 12, color: '#64748b' }}>{project?.description}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button
            onClick={() => router.push(`/project/${projectId}`)}
            style={{ background: '#2563eb', border: 'none', color: 'white', padding: '10px 24px', borderRadius: 10, cursor: 'pointer', fontWeight: 'bold', fontSize: 14 }}
          >
            📚 Start Learning
          </button>
          <button
            onClick={() => router.push(`/project/${projectId}/quiz`)}
            style={{ background: '#7c3aed', border: 'none', color: 'white', padding: '10px 24px', borderRadius: 10, cursor: 'pointer', fontWeight: 'bold', fontSize: 14 }}
          >
            🧠 Practice Quiz
          </button>
        </div>
      </div>

      {/* TABS */}
      <div style={{ background: '#0f172a', borderBottom: '1px solid #1e293b', padding: '0 32px', display: 'flex', gap: 4 }}>
        {[
          { key: 'overview', label: '📊 Progress Overview' },
          { key: 'roadmap', label: '🗺️ Course Roadmap' },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => {
              setActiveTab(tab.key as any)
              if (tab.key === 'roadmap' && !roadmap && !roadmapLoading) loadRoadmap()
            }}
            style={{
              padding: '12px 20px',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === tab.key ? '2px solid #2563eb' : '2px solid transparent',
              color: activeTab === tab.key ? '#60a5fa' : '#64748b',
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: activeTab === tab.key ? 500 : 400,
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div style={{ padding: '32px', maxWidth: 1400, margin: '0 auto' }}>

        {/* ─── OVERVIEW TAB ─── */}
        {activeTab === 'overview' && (
          <>
            {/* TOP STATS */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
              <div style={{ background: '#0f172a', border: `1px solid ${proficiencyColor}44`, borderRadius: 16, padding: 24, textAlign: 'center' }}>
                <div style={{ fontSize: 48, fontWeight: 'bold', color: proficiencyColor }}>{proficiency}%</div>
                <div style={{ color: '#94a3b8', fontSize: 13, marginTop: 4 }}>Proficiency Score</div>
                <div style={{ marginTop: 8, fontSize: 11, padding: '3px 10px', borderRadius: 99, background: `${proficiencyColor}22`, color: proficiencyColor, display: 'inline-block' }}>
                  {proficiency >= 70 ? 'Strong' : proficiency >= 40 ? 'Developing' : 'Getting Started'}
                </div>
              </div>

              <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 24, textAlign: 'center' }}>
                <div style={{ fontSize: 48, fontWeight: 'bold', color: '#38bdf8' }}>{data?.totalChunks || 0}</div>
                <div style={{ color: '#94a3b8', fontSize: 13, marginTop: 4 }}>Knowledge Chunks</div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 8 }}>from {data?.filesUploaded || 0} files</div>
              </div>

              <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 24, textAlign: 'center' }}>
                <div style={{ fontSize: 48, fontWeight: 'bold', color: '#a78bfa' }}>
                  {data?.quiz.totalAttempted && data.quiz.totalAttempted >= 10
                    ? `${data.quiz.accuracy}%`
                    : `${data?.quiz.totalAttempted || 0}/10`}
                </div>
                <div style={{ color: '#94a3b8', fontSize: 13, marginTop: 4 }}>Quiz Accuracy</div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 8 }}>
                  {(data?.quiz.totalAttempted || 0) < 10
                    ? `${10 - (data?.quiz.totalAttempted || 0)} more to unlock`
                    : `${data?.quiz.totalAttempted} questions attempted`}
                </div>
              </div>

              <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 24, textAlign: 'center' }}>
                <div style={{ fontSize: 48, fontWeight: 'bold', color: '#34d399' }}>{data?.totalMessages || 0}</div>
                <div style={{ color: '#94a3b8', fontSize: 13, marginTop: 4 }}>Tutor Interactions</div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 8 }}>
                  {data?.concepts.dueForReview || 0} concepts due for review
                </div>
              </div>
            </div>

            {/* MAIN GRID */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>

              {/* LEFT */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

                {/* Concept Mastery Map */}
                <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 24 }}>
                  <h3 style={{ margin: '0 0 16px', fontSize: 16 }}>🗺️ Concept Mastery Map</h3>
                  {(data?.concepts.all.length || 0) === 0 ? (
                    <div style={{ color: '#64748b', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>
                      Start chatting with your tutor to build your concept map
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {data?.concepts.all.map((concept: any) => (
                        <button
                          key={concept.id}
                          onClick={() => router.push(`/project/${projectId}/quiz?topic=${encodeURIComponent(concept.concept_name)}`)}
                          title={`${getMasteryLabel(concept.confidence_score)} — click to quiz on this topic`}
                          style={{
                            padding: '6px 12px', borderRadius: 99, fontSize: 12, cursor: 'pointer',
                            background: `${getMasteryColor(concept.confidence_score)}22`,
                            border: `1px solid ${getMasteryColor(concept.confidence_score)}44`,
                            color: getMasteryColor(concept.confidence_score),
                          }}
                        >
                          {concept.concept_name}
                        </button>
                      ))}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 16, marginTop: 16, flexWrap: 'wrap' }}>
                    {[
                      { label: 'Mastered', color: '#22c55e' },
                      { label: 'Practicing', color: '#3b82f6' },
                      { label: 'Learning', color: '#f59e0b' },
                      { label: 'Beginner', color: '#ef4444' },
                    ].map(item => (
                      <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div style={{ width: 10, height: 10, borderRadius: '50%', background: item.color }} />
                        <span style={{ fontSize: 11, color: '#94a3b8' }}>{item.label}</span>
                      </div>
                    ))}
                  </div>
                  {(data?.concepts.all.length || 0) > 0 && (
                    <div style={{ marginTop: 10, fontSize: 11, color: '#64748b' }}>
                      💡 Click any concept to start a quiz on that topic
                    </div>
                  )}
                </div>

                {/* Weak Concepts */}
                {(data?.concepts.weak.length || 0) > 0 && (
                  <div style={{ background: '#0f172a', border: '1px solid #ef444433', borderRadius: 16, padding: 24 }}>
                    <h3 style={{ margin: '0 0 16px', fontSize: 16, color: '#ef4444' }}>⚠️ Needs More Practice</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {data?.concepts.weak.map((concept: any) => (
                        <div key={concept.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#1e293b', padding: '10px 14px', borderRadius: 10 }}>
                          <div>
                            <div style={{ fontSize: 13 }}>{concept.concept_name}</div>
                            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
                              {concept.times_wrong} wrong / {concept.times_reviewed} reviews
                            </div>
                          </div>
                          <button
                            onClick={() => router.push(`/project/${projectId}/quiz?topic=${encodeURIComponent(concept.concept_name)}`)}
                            style={{ background: '#ef444422', border: '1px solid #ef444444', color: '#ef4444', padding: '6px 12px', borderRadius: 8, cursor: 'pointer', fontSize: 12 }}
                          >
                            Practice →
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Learning Path */}
                <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 24 }}>
                  <h3 style={{ margin: '0 0 16px', fontSize: 16 }}>🛤️ Learning Path</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {[
                      { label: 'Upload study materials', done: (data?.filesUploaded || 0) > 0, icon: '📄' },
                      { label: 'Start first chat session', done: (data?.totalMessages || 0) > 0, icon: '💬' },
                      { label: 'Complete 10 quiz questions', done: (data?.quiz.totalAttempted || 0) >= 10, icon: '🧠' },
                      { label: 'Master 5 concepts', done: (data?.concepts.mastered || 0) >= 5, icon: '⭐' },
                      { label: 'Reach 60% proficiency', done: proficiency >= 60, icon: '🎯' },
                      { label: 'Master all concepts', done: proficiency >= 90, icon: '🏆' },
                    ].map((step, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: step.done ? '#15803d22' : '#1e293b', borderRadius: 10, border: `1px solid ${step.done ? '#22c55e33' : '#334155'}` }}>
                        <div style={{ fontSize: 18 }}>{step.icon}</div>
                        <div style={{ fontSize: 13, color: step.done ? '#22c55e' : '#94a3b8' }}>{step.label}</div>
                        {step.done && <div style={{ marginLeft: 'auto', color: '#22c55e', fontSize: 16 }}>✓</div>}
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* RIGHT */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

                {/* Spaced Repetition Queue */}
                <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 24 }}>
                  <h3 style={{ margin: '0 0 16px', fontSize: 16 }}>🔄 Spaced Repetition Queue</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
                    {[
                      { value: data?.concepts.dueForReview || 0, label: 'Due Today', color: '#ef4444' },
                      { value: data?.concepts.learning || 0, label: 'In Progress', color: '#f59e0b' },
                      { value: data?.concepts.mastered || 0, label: 'Mastered', color: '#22c55e' },
                    ].map(item => (
                      <div key={item.label} style={{ background: '#1e293b', borderRadius: 12, padding: 16, textAlign: 'center' }}>
                        <div style={{ fontSize: 28, fontWeight: 'bold', color: item.color }}>{item.value}</div>
                        <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>{item.label}</div>
                      </div>
                    ))}
                  </div>
                  {(data?.concepts.dueForReview || 0) > 0 ? (
                    <button
                      onClick={() => router.push(`/project/${projectId}/quiz`)}
                      style={{ width: '100%', padding: '12px', background: '#7c3aed', border: 'none', borderRadius: 10, color: 'white', fontWeight: 'bold', cursor: 'pointer', fontSize: 14 }}
                    >
                      Review {data?.concepts.dueForReview} concepts now →
                    </button>
                  ) : (
                    <div style={{ textAlign: 'center', color: '#22c55e', fontSize: 13, padding: '10px', background: '#15803d22', borderRadius: 10 }}>
                      ✓ All caught up! No reviews due right now.
                    </div>
                  )}
                </div>

                {/* Knowledge Base */}
                <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 24 }}>
                  <h3 style={{ margin: '0 0 16px', fontSize: 16 }}>📁 Knowledge Base</h3>
                  {(data?.files.length || 0) === 0 ? (
                    <div style={{ color: '#64748b', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>
                      No files uploaded yet.
                      <br />
                      <button onClick={() => router.push(`/project/${projectId}`)} style={{ marginTop: 12, background: '#2563eb', border: 'none', color: 'white', padding: '8px 16px', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}>
                        Upload Study Materials
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {data?.files.map((file, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#1e293b', padding: '10px 14px', borderRadius: 10 }}>
                          <div style={{ fontSize: 18 }}>
                            {file.file_name.endsWith('.pdf') ? '📄' : file.file_name.endsWith('.docx') ? '📝' : '📎'}
                          </div>
                          <div>
                            <div style={{ fontSize: 12, wordBreak: 'break-word' }}>{file.file_name}</div>
                            <div style={{ fontSize: 10, color: '#64748b', marginTop: 2 }}>{new Date(file.created_at).toLocaleDateString()}</div>
                          </div>
                          <div style={{ marginLeft: 'auto', fontSize: 10, color: '#22c55e', background: '#15803d22', padding: '2px 8px', borderRadius: 99 }}>
                            Indexed ✓
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Overall Progress */}
                <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 24 }}>
                  <h3 style={{ margin: '0 0 16px', fontSize: 16 }}>📊 Overall Progress</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {[
                      { label: 'Knowledge Base', value: Math.min(100, Math.round((data?.totalChunks || 0) / 100 * 100)), color: '#38bdf8' },
                      { label: 'Concepts Mastered', value: data?.concepts.total ? Math.round(((data.concepts.mastered || 0) / data.concepts.total) * 100) : 0, color: '#22c55e' },
                      { label: 'Quiz Accuracy', value: data?.quiz.accuracy || 0, color: '#a78bfa' },
                      { label: 'Overall Proficiency', value: proficiency, color: proficiencyColor },
                    ].map((item, i) => (
                      <div key={i}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                          <span style={{ fontSize: 12, color: '#94a3b8' }}>{item.label}</span>
                          <span style={{ fontSize: 12, color: item.color }}>{Math.round(item.value)}%</span>
                        </div>
                        <div style={{ height: 8, background: '#1e293b', borderRadius: 4, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${item.value}%`, background: item.color, borderRadius: 4, transition: 'width 0.5s ease' }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Reset Options */}
                <div style={{ background: '#0f172a', border: '1px solid #ef444422', borderRadius: 16, padding: 24 }}>
                  <h3 style={{ margin: '0 0 6px', fontSize: 16, color: '#ef4444' }}>🗑️ Reset Options</h3>
                  <p style={{ fontSize: 12, color: '#64748b', marginBottom: 16, lineHeight: 1.6 }}>
                    Your uploaded PDFs and AI knowledge base are <strong style={{ color: '#94a3b8' }}>never deleted</strong> by these actions.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {[
                      { label: 'Clear chat history', type: 'chat' as const, desc: 'Removes conversation messages' },
                      { label: 'Reset quiz scores', type: 'quiz' as const, desc: 'Clears quiz history' },
                      { label: 'Reset concept map', type: 'concepts' as const, desc: 'Clears mastery tracking' },
                      { label: 'Full reset', type: 'full' as const, desc: 'Clears all progress data' },
                    ].map(item => (
                      <button
                        key={item.type}
                        onClick={() => handleReset(item.type)}
                        disabled={resetting}
                        style={{ padding: '10px 14px', background: 'transparent', border: '1px solid #ef444433', borderRadius: 10, color: resetting ? '#475569' : '#ef4444', cursor: resetting ? 'not-allowed' : 'pointer', fontSize: 12, textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                      >
                        <span>{item.label}</span>
                        <span style={{ color: '#64748b', fontSize: 11 }}>{item.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          </>
        )}

        {/* ─── ROADMAP TAB ─── */}
        {activeTab === 'roadmap' && (
          <div>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 22 }}>
                  {roadmap ? `📖 ${roadmap.subject}` : '📖 Course Roadmap'}
                </h2>
                {roadmap && (
                  <p style={{ color: '#94a3b8', fontSize: 13, marginTop: 6 }}>{roadmap.description}</p>
                )}
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                {roadmap && (
                  <button
                    onClick={() => loadRoadmap(true)}
                    disabled={roadmapLoading}
                    style={{ padding: '8px 16px', background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#94a3b8', cursor: 'pointer', fontSize: 12 }}
                  >
                    🔄 Regenerate
                  </button>
                )}
                {!roadmap && !roadmapLoading && (
                  <button
                    onClick={() => loadRoadmap()}
                    style={{ padding: '10px 24px', background: '#2563eb', border: 'none', borderRadius: 10, color: 'white', cursor: 'pointer', fontWeight: 'bold', fontSize: 14 }}
                  >
                    ✨ Generate Course Roadmap
                  </button>
                )}
              </div>
            </div>

            {/* Loading */}
            {roadmapLoading && (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <div style={{ fontSize: 32, marginBottom: 16 }}>🧠</div>
                <div style={{ color: '#94a3b8', fontSize: 14, marginBottom: 8 }}>Analysing your study materials...</div>
                <div style={{ color: '#64748b', fontSize: 12 }}>This takes 10–20 seconds. The AI is reading your PDFs and building a personalised course structure.</div>
              </div>
            )}

            {/* Error */}
            {roadmapError && !roadmapLoading && (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <div style={{ color: '#ef4444', marginBottom: 12 }}>⚠️ {roadmapError}</div>
                {roadmapError.includes('No content') ? (
                  <div style={{ color: '#64748b', fontSize: 13 }}>
                    Upload your study materials first, then generate the roadmap.
                    <br />
                    <button onClick={() => router.push(`/project/${projectId}`)} style={{ marginTop: 12, background: '#2563eb', border: 'none', color: 'white', padding: '8px 16px', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}>
                      Upload Materials
                    </button>
                  </div>
                ) : (
                  <button onClick={() => loadRoadmap()} style={{ background: '#2563eb', border: 'none', color: 'white', padding: '8px 16px', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}>
                    Try Again
                  </button>
                )}
              </div>
            )}

            {/* Empty state */}
            {!roadmap && !roadmapLoading && !roadmapError && (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>🗺️</div>
                <h3 style={{ marginBottom: 12, color: 'white' }}>Generate Your Course Roadmap</h3>
                <p style={{ color: '#94a3b8', fontSize: 14, maxWidth: 500, margin: '0 auto 24px', lineHeight: 1.7 }}>
                  LearnOS will read your uploaded PDFs and automatically extract all the topics you need to learn, ordered from foundational to advanced. Each topic links directly to a quiz.
                </p>
                {(data?.filesUploaded || 0) === 0 ? (
                  <div style={{ color: '#f59e0b', fontSize: 13 }}>
                    Upload study materials first to generate a roadmap.
                  </div>
                ) : (
                  <button
                    onClick={() => loadRoadmap()}
                    style={{ padding: '14px 32px', background: '#2563eb', border: 'none', borderRadius: 12, color: 'white', cursor: 'pointer', fontWeight: 'bold', fontSize: 15 }}
                  >
                    ✨ Generate Roadmap from My PDFs
                  </button>
                )}
              </div>
            )}

            {/* Roadmap topics grid */}
            {roadmap && !roadmapLoading && (
              <>
                {/* Stats bar */}
                <div style={{ display: 'flex', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
                  {[
                    { label: 'Total Topics', value: roadmap.totalTopics, color: '#38bdf8' },
                    { label: 'Concepts Tracked', value: data?.concepts.total || 0, color: '#a78bfa' },
                    { label: 'Mastered', value: data?.concepts.mastered || 0, color: '#22c55e' },
                  ].map(stat => (
                    <div key={stat.label} style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 12, padding: '12px 20px', textAlign: 'center', flex: 1, minWidth: 120 }}>
                      <div style={{ fontSize: 24, fontWeight: 'bold', color: stat.color }}>{stat.value}</div>
                      <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>{stat.label}</div>
                    </div>
                  ))}
                </div>

                {/* Topic cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
                  {roadmap.topics.map((topic, index) => {
                    const mastery = getTopicMastery(topic)
                    const masteryColor = mastery ? getMasteryColor(mastery.confidence_score) : '#475569'
                    const masteryLabel = mastery ? getMasteryLabel(mastery.confidence_score) : 'Not started'

                    return (
                      <div
                        key={topic.id}
                        style={{
                          background: '#0f172a',
                          border: `1px solid ${mastery ? masteryColor + '44' : '#1e293b'}`,
                          borderRadius: 16,
                          padding: 20,
                          position: 'relative',
                        }}
                      >
                        {/* Topic number + difficulty */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#1e293b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 'bold', color: '#94a3b8' }}>
                              {index + 1}
                            </div>
                            <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 99, background: difficultyBg[topic.difficulty] || '#1e293b', color: difficultyColor[topic.difficulty] || '#94a3b8' }}>
                              {topic.difficulty}
                            </span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <div style={{ width: 8, height: 8, borderRadius: '50%', background: masteryColor }} />
                            <span style={{ fontSize: 11, color: masteryColor }}>{masteryLabel}</span>
                          </div>
                        </div>

                        {/* Title + description */}
                        <h3 style={{ margin: '0 0 6px', fontSize: 15, color: 'white' }}>{topic.title}</h3>
                        <p style={{ margin: '0 0 12px', fontSize: 12, color: '#94a3b8', lineHeight: 1.5 }}>{topic.description}</p>

                        {/* Keywords */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 14 }}>
                          {topic.keywords.slice(0, 4).map(kw => (
                            <span key={kw} style={{ fontSize: 10, padding: '2px 6px', borderRadius: 4, background: '#1e293b', color: '#64748b' }}>
                              {kw}
                            </span>
                          ))}
                        </div>

                        {/* Time estimate */}
                        <div style={{ fontSize: 11, color: '#475569', marginBottom: 14 }}>
                          ⏱ ~{topic.estimatedMinutes} min
                        </div>

                        {/* Action buttons */}
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            onClick={() => studyTopic(topic)}
                            style={{ flex: 1, padding: '8px', background: '#2563eb22', border: '1px solid #2563eb44', borderRadius: 8, color: '#60a5fa', cursor: 'pointer', fontSize: 12, fontWeight: 500 }}
                          >
                            📚 Study
                          </button>
                          <button
                            onClick={() => startTopicQuiz(topic)}
                            style={{ flex: 1, padding: '8px', background: '#7c3aed22', border: '1px solid #7c3aed44', borderRadius: 8, color: '#a78bfa', cursor: 'pointer', fontSize: 12, fontWeight: 500 }}
                          >
                            🧠 Quiz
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