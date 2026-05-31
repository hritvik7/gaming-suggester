'use client'
import { useState, useEffect } from 'react'

interface Episode { episode: number; title: string; topic: string; hook: string }
interface AudioItem { name: string; why: string; source?: string; search_link?: string }
interface TrendingGame { game: string; reason: string; trend_score: number; category: string; hot: boolean }

interface ResultType {
  titles: string[]
  tags: string[]
  hashtags: string[]
  ideas: string[]
  description: string
  pro_tip: string
  thumbnail: { main_text: string; sub_text: string; background: string; character: string; colors: string; style: string; emotions: string }
  script: { hook: string; intro: string; sections: string[]; outro: string; screen_text: string }
  best_time: { best_days: string[]; best_hours: string; avoid_days: string[]; reason: string; frequency: string }
  competitors: { top_creators: string[]; gap: string; your_angle: string; dont_copy: string }
  hook_lines: string[]
  ab_titles: { title_a: string; title_b: string; prediction: string; winner: string; improvement: string }
  series_plan: Episode[]
  monetization: { cpm: string; best_video_length: string; sponsorship_potential: string; affiliate_ideas: string; monthly_estimate: string }
  format_decision: { recommendation: string; reason: string; short_if: string; long_if: string; ideal_length: string }
  short_video_ideas: string[]
  long_video_ideas: string[]
  trending_audio: AudioItem[]
}

const STORAGE_KEY = 'gaming_suggester_history'

export default function Home() {
  const [selectedGame, setSelectedGame] = useState('')
  const [videoType, setVideoType] = useState('')
  const [language, setLanguage] = useState('Hindi')
  const [channelSize, setChannelSize] = useState('Small (0-10k)')
  const [result, setResult] = useState<ResultType | null>(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState('')
  const [activeTab, setActiveTab] = useState('titles')
  const [history, setHistory] = useState<{game: string; videoType: string; date: string; result: ResultType}[]>([])
  const [showHistory, setShowHistory] = useState(false)
  const [trending, setTrending] = useState<TrendingGame[]>([])
  const [trendingLoading, setTrendingLoading] = useState(false)
  const [tabLoading, setTabLoading] = useState(false)

  const games = ['BGMI', 'Free Fire', 'GTA V', 'Minecraft', 'Valorant', 'COD Mobile', 'FIFA', 'God of War']
  const videoTypes = ['Gameplay', 'Tips & Tricks', 'Tutorial', 'Challenge', 'Review', 'News & Updates']
  const channelSizes = ['Small (0-10k)', 'Medium (10k-100k)', 'Large (100k+)']
  const tabs = [
    { id: 'titles', label: '🎯 Titles' },
    { id: 'ideas', label: '💡 Ideas' },
    { id: 'thumbnail', label: '🖼️ Thumbnail' },
    { id: 'script', label: '🎬 Script' },
    { id: 'hooks', label: '🔥 Hooks' },
    { id: 'abtitles', label: '⚔️ A/B Test' },
    { id: 'timing', label: '⏰ Timing' },
    { id: 'competitors', label: '🕵️ Competitors' },
    { id: 'series', label: '📺 Series' },
    { id: 'format', label: '📐 Format' },
    { id: 'monetization', label: '💰 Monetize' },
    { id: 'audio', label: '🎵 Audio' },
    { id: 'seo', label: '🏷️ SEO' },
    { id: 'description', label: '📝 Description' },
  ]

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) setHistory(JSON.parse(saved))
    fetchTrending()
  }, [])

  const fetchTrending = async () => {
    setTrendingLoading(true)
    try {
      const res = await fetch('/api/trending')
      const data = await res.json()
      if (data.trending) setTrending(data.trending)
    } catch {}
    setTrendingLoading(false)
  }

  const saveToHistory = (game: string, videoType: string, result: ResultType) => {
    const newEntry = { game, videoType, date: new Date().toLocaleDateString('en-IN'), result }
    const updated = [newEntry, ...history].slice(0, 10)
    setHistory(updated)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  }

  const handleGenerate = async () => {
    if (!selectedGame || !videoType) { alert('Please select a game and video type!'); return }
    setLoading(true)
    setResult(null)
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ game: selectedGame, videoType, language, channelSize })
      })
      const data = await response.json()
      if (data.error) { alert('Error: ' + data.error) }
      else { setResult(data); setActiveTab('titles'); saveToHistory(selectedGame, videoType, data) }
    } catch { alert('Something went wrong!') }
    setLoading(false)
  }

  const handleTabRefresh = async () => {
    if (!result) { alert('Please generate content first!'); return }
    if (!selectedGame || !videoType) { alert('Please select game and video type first!'); return }
    setTabLoading(true)
    try {
      const response = await fetch('/api/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ game: selectedGame, videoType, language, channelSize, tab: activeTab })
      })
      const data = await response.json()
      if (data.error) { alert('Error: ' + data.error) }
      else { setResult(prev => prev ? { ...prev, ...data } : prev) }
    } catch { alert('Refresh failed!') }
    setTabLoading(false)
  }

  const copy = (text: string, label: string) => {
    if (!text) return
    navigator.clipboard.writeText(text)
    setCopied(label)
    setTimeout(() => setCopied(''), 2000)
  }

  const exportTXT = () => {
    if (!result) return
    const content = `GAMING CONTENT PLAN — ${selectedGame} | ${videoType} | ${language}
Generated: ${new Date().toLocaleDateString('en-IN')}
${'='.repeat(60)}

👑 PRO TIP
${result.pro_tip}

🎯 10 TITLES
${result.titles?.map((t, i) => `${i + 1}. ${t}`).join('\n')}

💡 10 IDEAS
${result.ideas?.map((t, i) => `${i + 1}. ${t}`).join('\n')}

🏷️ SEO TAGS
${result.tags?.join(', ')}

📢 HASHTAGS
${result.hashtags?.join(' ')}

🖼️ THUMBNAIL
Main Text: ${result.thumbnail?.main_text}
Sub Text: ${result.thumbnail?.sub_text}
Background: ${result.thumbnail?.background}
Character: ${result.thumbnail?.character}
Colors: ${result.thumbnail?.colors}
Style: ${result.thumbnail?.style}
Emotion: ${result.thumbnail?.emotions}

🎬 SCRIPT
HOOK: ${result.script?.hook}
INTRO: ${result.script?.intro}
OUTRO: ${result.script?.outro}

⏰ BEST TIME
Days: ${result.best_time?.best_days?.join(', ')}
Hours: ${result.best_time?.best_hours}
Frequency: ${result.best_time?.frequency}

💰 MONETIZATION
CPM: ${result.monetization?.cpm}
Monthly Estimate: ${result.monetization?.monthly_estimate}

📝 DESCRIPTION
${result.description}`

    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${selectedGame}_${videoType}_content_plan.txt`
    a.click()
  }

  return (
    <main className="min-h-screen bg-gray-950 text-white p-4">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-block bg-purple-900 rounded-full px-4 py-1 text-xs text-purple-300 mb-3">🏆 10 Year Expert Creator Mode</div>
          <h1 className="text-4xl font-bold text-purple-400 mb-1">🎮 Gaming Content Suggester</h1>
          <p className="text-gray-400 text-sm">Professional AI Tools for Indian Gaming Creators</p>
          <button onClick={() => setShowHistory(!showHistory)} className="mt-2 text-xs text-purple-400 hover:text-purple-300 underline">
            {showHistory ? 'Hide History' : '📂 View Saved History'}
          </button>
        </div>

        {/* History */}
        {showHistory && history.length > 0 && (
          <div className="bg-gray-900 rounded-xl p-4 mb-4">
            <h3 className="text-purple-400 font-bold mb-3">📂 Recent Generations</h3>
            <div className="space-y-2">
              {history.map((h, i) => (
                <div key={i} className="flex justify-between items-center bg-gray-800 p-3 rounded-lg">
                  <span className="text-sm">{h.game} — {h.videoType} <span className="text-gray-500 text-xs ml-2">{h.date}</span></span>
                  <button onClick={() => { setResult(h.result); setShowHistory(false); setActiveTab('titles') }} className="text-xs bg-purple-700 hover:bg-purple-600 px-3 py-1 rounded-full">Load</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Trending Games */}
        <div className="bg-gray-900 rounded-xl p-4 mb-4">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-purple-400 font-bold">🔥 Trending Games in India Right Now</h3>
            <button onClick={fetchTrending} disabled={trendingLoading} className="text-xs bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded-full">
              {trendingLoading ? '⏳' : '🔄 Refresh'}
            </button>
          </div>
          {trendingLoading ? (
            <div className="text-center py-4 text-gray-400 text-sm">⏳ Loading trending games...</div>
          ) : trending.length === 0 ? (
            <div className="text-center py-4 text-gray-400 text-sm">Click Refresh to load trending games</div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {trending.map((t, i) => (
                <div key={i} onClick={() => setSelectedGame(t.game)}
                  className={`p-3 rounded-lg cursor-pointer transition-all border ${selectedGame === t.game ? 'border-purple-500 bg-purple-900' : 'border-gray-700 bg-gray-800 hover:bg-gray-700'}`}>
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-bold">{t.game} {t.hot && '🔥'}</span>
                    <span className="text-xs bg-gray-700 px-2 py-0.5 rounded-full">{t.category}</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-1.5 mb-1">
                    <div className="bg-purple-500 h-1.5 rounded-full transition-all" style={{ width: `${t.trend_score}%` }}></div>
                  </div>
                  <p className="text-xs text-gray-400 line-clamp-2">{t.reason}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Channel Size */}
        <div className="bg-gray-900 rounded-xl p-4 mb-4">
          <label className="block text-sm font-medium text-gray-300 mb-3">📊 Channel Size</label>
          <div className="grid grid-cols-3 gap-2">
            {channelSizes.map((size) => (
              <button key={size} onClick={() => setChannelSize(size)}
                className={`p-2 rounded-lg text-xs font-medium transition-all ${channelSize === size ? 'bg-purple-600 text-white ring-2 ring-purple-400' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}>
                {size}
              </button>
            ))}
          </div>
        </div>

        {/* Game Selection */}
        <div className="bg-gray-900 rounded-xl p-4 mb-4">
          <label className="block text-sm font-medium text-gray-300 mb-3">🕹️ Select Your Game</label>
          <div className="grid grid-cols-4 gap-2">
            {games.map((game) => (
              <button key={game} onClick={() => setSelectedGame(game)}
                className={`p-2 rounded-lg text-sm font-medium transition-all ${selectedGame === game ? 'bg-purple-600 text-white ring-2 ring-purple-400' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}>
                {game}
              </button>
            ))}
          </div>
        </div>

        {/* Video Type */}
        <div className="bg-gray-900 rounded-xl p-4 mb-4">
          <label className="block text-sm font-medium text-gray-300 mb-3">🎬 Video Type</label>
          <div className="grid grid-cols-3 gap-2">
            {videoTypes.map((type) => (
              <button key={type} onClick={() => setVideoType(type)}
                className={`p-2 rounded-lg text-sm font-medium transition-all ${videoType === type ? 'bg-purple-600 text-white ring-2 ring-purple-400' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}>
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Language */}
        <div className="bg-gray-900 rounded-xl p-4 mb-6">
          <label className="block text-sm font-medium text-gray-300 mb-3">🌐 Language</label>
          <div className="grid grid-cols-2 gap-2">
            {['Hindi', 'English'].map((lang) => (
              <button key={lang} onClick={() => setLanguage(lang)}
                className={`p-2 rounded-lg text-sm font-medium transition-all ${language === lang ? 'bg-purple-600 text-white ring-2 ring-purple-400' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}>
                {lang}
              </button>
            ))}
          </div>
        </div>

        {/* Generate Button */}
        <button onClick={handleGenerate} disabled={loading}
          className="w-full py-4 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-900 rounded-xl font-bold text-lg transition-all mb-8 shadow-lg shadow-purple-900">
          {loading ? '⏳ Expert AI Analyzing...' : '✨ Generate Full Content Plan'}
        </button>

        {result && (
          <div>
            {/* Pro Tip */}
            <div className="bg-gradient-to-r from-yellow-900 to-orange-900 rounded-xl p-5 border border-yellow-700 mb-5">
              <h2 className="text-yellow-400 font-bold text-lg mb-2">👑 Pro Tip from 10 Year Expert</h2>
              <p className="text-yellow-100 text-sm leading-relaxed">{result.pro_tip}</p>
            </div>

            {/* Export */}
            <button onClick={exportTXT} className="w-full py-3 bg-green-700 hover:bg-green-600 rounded-xl font-bold text-sm mb-5 transition-all">
              📥 Export Full Content Plan as TXT File
            </button>

            {/* Tabs */}
            <div className="flex flex-wrap gap-2 mb-4">
              {tabs.map((tab) => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${activeTab === tab.id ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}>
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="bg-gray-900 rounded-xl p-5">

              {/* Refresh Button */}
              <div className="flex justify-end mb-4">
                <button onClick={handleTabRefresh} disabled={tabLoading}
                  className="flex items-center gap-2 text-xs bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 px-4 py-2 rounded-full transition-all">
                  {tabLoading ? '⏳ Refreshing...' : '🔄 Refresh This Tab'}
                </button>
              </div>

              {/* Titles */}
              {activeTab === 'titles' && (
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-purple-400 font-bold text-lg">🎯 10 Clickbait Titles</h2>
                    <button onClick={() => copy(result.titles?.join('\n'), 'titles')} className="text-xs bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded-full">
                      {copied === 'titles' ? '✅ Copied!' : '📋 Copy All'}
                    </button>
                  </div>
                  <ul className="space-y-2">
                    {result.titles?.map((title, i) => (
                      <li key={i} className="bg-gray-800 p-3 rounded-lg text-sm flex justify-between items-center group">
                        <span><span className="text-purple-400 font-bold mr-2">{i + 1}.</span>{title}</span>
                        <button onClick={() => copy(title, `t${i}`)} className="opacity-0 group-hover:opacity-100 text-xs ml-2 shrink-0">{copied === `t${i}` ? '✅' : '📋'}</button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Ideas */}
              {activeTab === 'ideas' && (
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-purple-400 font-bold text-lg">💡 10 Content Ideas</h2>
                    <button onClick={() => copy(result.ideas?.join('\n'), 'ideas')} className="text-xs bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded-full">
                      {copied === 'ideas' ? '✅ Copied!' : '📋 Copy All'}
                    </button>
                  </div>
                  <ul className="space-y-2">
                    {result.ideas?.map((idea, i) => (
                      <li key={i} className="bg-gray-800 p-3 rounded-lg text-sm flex justify-between items-center group">
                        <span><span className="text-green-400 font-bold mr-2">{i + 1}.</span>{idea}</span>
                        <button onClick={() => copy(idea, `id${i}`)} className="opacity-0 group-hover:opacity-100 text-xs ml-2 shrink-0">{copied === `id${i}` ? '✅' : '📋'}</button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Thumbnail */}
              {activeTab === 'thumbnail' && (
                <div>
                  <h2 className="text-purple-400 font-bold text-lg mb-4">🖼️ Thumbnail Ideas</h2>
                  <div className="space-y-3">
                    {result.thumbnail && [
                      { label: '📝 Main Text', value: result.thumbnail.main_text },
                      { label: '✏️ Sub Text', value: result.thumbnail.sub_text },
                      { label: '🌄 Background', value: result.thumbnail.background },
                      { label: '🧍 Character', value: result.thumbnail.character },
                      { label: '🎨 Colors', value: result.thumbnail.colors },
                      { label: '🖼️ Style', value: result.thumbnail.style },
                      { label: '😱 Emotion to Trigger', value: result.thumbnail.emotions },
                    ].map((item, i) => (
                      <div key={i} className="bg-gray-800 p-3 rounded-lg flex justify-between items-start group">
                        <div>
                          <span className="text-purple-400 text-xs font-bold block mb-1">{item.label}</span>
                          <span className="text-sm">{item.value}</span>
                        </div>
                        <button onClick={() => copy(item.value, `th${i}`)} className="opacity-0 group-hover:opacity-100 text-xs ml-2 shrink-0">{copied === `th${i}` ? '✅' : '📋'}</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Script */}
              {activeTab === 'script' && result.script && (
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-purple-400 font-bold text-lg">🎬 Video Script Outline</h2>
                    <button onClick={() => copy(`HOOK:\n${result.script.hook}\n\nINTRO:\n${result.script.intro}\n\nOUTRO:\n${result.script.outro}`, 'script')} className="text-xs bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded-full">
                      {copied === 'script' ? '✅ Copied!' : '📋 Copy'}
                    </button>
                  </div>
                  <div className="space-y-3">
                    <div className="bg-red-900 border border-red-700 p-4 rounded-lg">
                      <span className="text-red-300 text-xs font-bold block mb-2">🔴 HOOK — First 30 Seconds (Most Important!)</span>
                      <p className="text-sm leading-relaxed">{result.script.hook}</p>
                    </div>
                    <div className="bg-gray-800 p-4 rounded-lg">
                      <span className="text-yellow-400 text-xs font-bold block mb-2">🟡 INTRO — 30s to 2min</span>
                      <p className="text-sm leading-relaxed">{result.script.intro}</p>
                    </div>
                    {result.script.sections?.map((section, i) => (
                      <div key={i} className="bg-gray-800 p-4 rounded-lg">
                        <span className="text-green-400 text-xs font-bold block mb-2">🟢 SECTION {i + 1}</span>
                        <p className="text-sm leading-relaxed">{section}</p>
                      </div>
                    ))}
                    <div className="bg-blue-900 border border-blue-700 p-4 rounded-lg">
                      <span className="text-blue-300 text-xs font-bold block mb-2">🔵 OUTRO</span>
                      <p className="text-sm leading-relaxed">{result.script.outro}</p>
                    </div>
                    <div className="bg-gray-800 p-4 rounded-lg">
                      <span className="text-purple-400 text-xs font-bold block mb-2">💻 Screen Text Overlays</span>
                      <p className="text-sm leading-relaxed">{result.script.screen_text}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Hooks */}
              {activeTab === 'hooks' && (
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-purple-400 font-bold text-lg">🔥 5 Viral Hook Lines</h2>
                    <button onClick={() => copy(result.hook_lines?.join('\n'), 'hooks')} className="text-xs bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded-full">
                      {copied === 'hooks' ? '✅ Copied!' : '📋 Copy All'}
                    </button>
                  </div>
                  <p className="text-gray-400 text-xs mb-4">Say one of these in your FIRST 5 SECONDS to stop viewers from scrolling</p>
                  <ul className="space-y-3">
                    {result.hook_lines?.map((hook, i) => (
                      <li key={i} className="bg-red-900 border border-red-800 p-4 rounded-lg text-sm flex justify-between items-start group">
                        <span><span className="text-red-400 font-bold mr-2">{i + 1}.</span>{hook}</span>
                        <button onClick={() => copy(hook, `h${i}`)} className="opacity-0 group-hover:opacity-100 text-xs ml-2 shrink-0">{copied === `h${i}` ? '✅' : '📋'}</button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* A/B Test */}
              {activeTab === 'abtitles' && result.ab_titles && (
                <div>
                  <h2 className="text-purple-400 font-bold text-lg mb-4">⚔️ A/B Title Test</h2>
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className={`p-4 rounded-xl border-2 ${result.ab_titles.winner === 'A' ? 'border-green-500 bg-green-900' : 'border-gray-700 bg-gray-800'}`}>
                      <span className="text-xs font-bold block mb-2 text-gray-400">TITLE A {result.ab_titles.winner === 'A' && '👑 WINNER'}</span>
                      <p className="text-sm">{result.ab_titles.title_a}</p>
                    </div>
                    <div className={`p-4 rounded-xl border-2 ${result.ab_titles.winner === 'B' ? 'border-green-500 bg-green-900' : 'border-gray-700 bg-gray-800'}`}>
                      <span className="text-xs font-bold block mb-2 text-gray-400">TITLE B {result.ab_titles.winner === 'B' && '👑 WINNER'}</span>
                      <p className="text-sm">{result.ab_titles.title_b}</p>
                    </div>
                  </div>
                  <div className="bg-gray-800 p-4 rounded-lg mb-3">
                    <span className="text-yellow-400 text-xs font-bold block mb-2">🧠 Expert Analysis</span>
                    <p className="text-sm leading-relaxed">{result.ab_titles.prediction}</p>
                  </div>
                  <div className="bg-purple-900 p-4 rounded-lg">
                    <span className="text-purple-300 text-xs font-bold block mb-2">⚡ How to Improve Winner</span>
                    <p className="text-sm leading-relaxed">{result.ab_titles.improvement}</p>
                  </div>
                </div>
              )}

              {/* Timing */}
              {activeTab === 'timing' && result.best_time && (
                <div>
                  <h2 className="text-purple-400 font-bold text-lg mb-4">⏰ Best Time to Post</h2>
                  <div className="space-y-3">
                    <div className="bg-green-900 border border-green-700 p-4 rounded-lg">
                      <span className="text-green-400 text-xs font-bold block mb-2">✅ Best Days</span>
                      <div className="flex gap-2 flex-wrap">{result.best_time.best_days?.map((day, i) => <span key={i} className="bg-green-700 px-3 py-1 rounded-full text-xs">{day}</span>)}</div>
                    </div>
                    <div className="bg-blue-900 border border-blue-700 p-4 rounded-lg">
                      <span className="text-blue-400 text-xs font-bold block mb-2">🕐 Best Time IST</span>
                      <p className="text-sm font-bold">{result.best_time.best_hours}</p>
                    </div>
                    <div className="bg-red-900 border border-red-700 p-4 rounded-lg">
                      <span className="text-red-400 text-xs font-bold block mb-2">❌ Avoid</span>
                      <div className="flex gap-2 flex-wrap">{result.best_time.avoid_days?.map((day, i) => <span key={i} className="bg-red-700 px-3 py-1 rounded-full text-xs">{day}</span>)}</div>
                    </div>
                    <div className="bg-gray-800 p-4 rounded-lg">
                      <span className="text-yellow-400 text-xs font-bold block mb-2">📊 Why This Works</span>
                      <p className="text-sm leading-relaxed">{result.best_time.reason}</p>
                    </div>
                    <div className="bg-purple-900 p-4 rounded-lg">
                      <span className="text-purple-300 text-xs font-bold block mb-2">📅 Upload Frequency</span>
                      <p className="text-sm font-bold">{result.best_time.frequency}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Competitors */}
              {activeTab === 'competitors' && result.competitors && (
                <div>
                  <h2 className="text-purple-400 font-bold text-lg mb-4">🕵️ Competitor Analysis</h2>
                  <div className="space-y-3">
                    <div className="bg-gray-800 p-4 rounded-lg">
                      <span className="text-red-400 text-xs font-bold block mb-3">👥 Top Creators in This Niche</span>
                      <ul className="space-y-2">{result.competitors.top_creators?.map((c, i) => <li key={i} className="text-sm border-l-2 border-red-500 pl-3">{c}</li>)}</ul>
                    </div>
                    <div className="bg-green-900 border border-green-700 p-4 rounded-lg">
                      <span className="text-green-400 text-xs font-bold block mb-2">🎯 The GAP Nobody Is Covering</span>
                      <p className="text-sm leading-relaxed">{result.competitors.gap}</p>
                    </div>
                    <div className="bg-blue-900 border border-blue-700 p-4 rounded-lg">
                      <span className="text-blue-400 text-xs font-bold block mb-2">⚡ Your Unique Angle</span>
                      <p className="text-sm leading-relaxed">{result.competitors.your_angle}</p>
                    </div>
                    <div className="bg-red-900 border border-red-700 p-4 rounded-lg">
                      <span className="text-red-400 text-xs font-bold block mb-2">⚠️ Don't Do This</span>
                      <p className="text-sm leading-relaxed">{result.competitors.dont_copy}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Series */}
              {activeTab === 'series' && (
                <div>
                  <h2 className="text-purple-400 font-bold text-lg mb-4">📺 5 Part Video Series Plan</h2>
                  <div className="space-y-3">
                    {result.series_plan?.map((ep, i) => (
                      <div key={i} className="bg-gray-800 p-4 rounded-lg border-l-4 border-purple-500">
                        <span className="text-purple-400 text-xs font-bold block mb-1">EPISODE {ep.episode}</span>
                        <p className="text-sm font-bold mb-2">{ep.title}</p>
                        <p className="text-xs text-gray-400 mb-2">📌 {ep.topic}</p>
                        <p className="text-xs text-yellow-400">🎣 {ep.hook}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Format */}
              {activeTab === 'format' && result.format_decision && (
                <div>
                  <h2 className="text-purple-400 font-bold text-lg mb-4">📐 Short vs Long Form</h2>
                  <div className="space-y-4">
                    <div className={`p-5 rounded-xl border-2 text-center ${result.format_decision.recommendation === 'Short' ? 'border-blue-500 bg-blue-900' : 'border-purple-500 bg-purple-900'}`}>
                      <span className="text-2xl font-bold block">{result.format_decision.recommendation === 'Short' ? '📱 YouTube Short' : '🎬 Long Form Video'}</span>
                      <span className="text-sm text-gray-300 mt-1 block">Ideal Length: {result.format_decision.ideal_length}</span>
                    </div>
                    <div className="bg-gray-800 p-4 rounded-lg">
                      <span className="text-yellow-400 text-xs font-bold block mb-2">🧠 Expert Reasoning</span>
                      <p className="text-sm leading-relaxed">{result.format_decision.reason}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-blue-900 p-3 rounded-lg">
                        <span className="text-blue-400 text-xs font-bold block mb-2">📱 Make Short When:</span>
                        <p className="text-xs leading-relaxed">{result.format_decision.short_if}</p>
                      </div>
                      <div className="bg-purple-900 p-3 rounded-lg">
                        <span className="text-purple-400 text-xs font-bold block mb-2">🎬 Make Long When:</span>
                        <p className="text-xs leading-relaxed">{result.format_decision.long_if}</p>
                      </div>
                    </div>
                    {result.short_video_ideas && (
                      <div className="bg-blue-900 border border-blue-700 p-4 rounded-lg">
                        <div className="flex justify-between items-center mb-3">
                          <span className="text-blue-300 text-sm font-bold">📱 5 YouTube Short Ideas for {selectedGame}</span>
                          <button onClick={() => copy(result.short_video_ideas?.join('\n'), 'shortideas')} className="text-xs bg-blue-700 hover:bg-blue-600 px-3 py-1 rounded-full">
                            {copied === 'shortideas' ? '✅' : '📋 Copy'}
                          </button>
                        </div>
                        <ul className="space-y-2">
                          {result.short_video_ideas.map((idea, i) => (
                            <li key={i} className="bg-blue-800 p-3 rounded-lg text-xs flex justify-between items-start group">
                              <span><span className="text-blue-300 font-bold mr-2">{i + 1}.</span>{idea}</span>
                              <button onClick={() => copy(idea, `si${i}`)} className="opacity-0 group-hover:opacity-100 ml-2 shrink-0">{copied === `si${i}` ? '✅' : '📋'}</button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {result.long_video_ideas && (
                      <div className="bg-purple-900 border border-purple-700 p-4 rounded-lg">
                        <div className="flex justify-between items-center mb-3">
                          <span className="text-purple-300 text-sm font-bold">🎬 5 Long Form Video Ideas for {selectedGame}</span>
                          <button onClick={() => copy(result.long_video_ideas?.join('\n'), 'longideas')} className="text-xs bg-purple-700 hover:bg-purple-600 px-3 py-1 rounded-full">
                            {copied === 'longideas' ? '✅' : '📋 Copy'}
                          </button>
                        </div>
                        <ul className="space-y-2">
                          {result.long_video_ideas.map((idea, i) => (
                            <li key={i} className="bg-purple-800 p-3 rounded-lg text-xs flex justify-between items-start group">
                              <span><span className="text-purple-300 font-bold mr-2">{i + 1}.</span>{idea}</span>
                              <button onClick={() => copy(idea, `li${i}`)} className="opacity-0 group-hover:opacity-100 ml-2 shrink-0">{copied === `li${i}` ? '✅' : '📋'}</button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Monetization */}
              {activeTab === 'monetization' && result.monetization && (
                <div>
                  <h2 className="text-purple-400 font-bold text-lg mb-4">💰 Monetization Strategy</h2>
                  <div className="space-y-3">
                    {[
                      { label: '💵 Expected CPM (INR)', value: result.monetization.cpm },
                      { label: '⏱️ Best Length for Revenue', value: result.monetization.best_video_length },
                      { label: '🏢 Potential Sponsors', value: result.monetization.sponsorship_potential },
                      { label: '🔗 Affiliate Ideas', value: result.monetization.affiliate_ideas },
                      { label: '📊 Monthly Estimate', value: result.monetization.monthly_estimate },
                    ].map((item, i) => (
                      <div key={i} className="bg-gray-800 p-4 rounded-lg flex justify-between items-start group">
                        <div>
                          <span className="text-yellow-400 text-xs font-bold block mb-2">{item.label}</span>
                          <p className="text-sm leading-relaxed">{item.value}</p>
                        </div>
                        <button onClick={() => copy(item.value, `mn${i}`)} className="opacity-0 group-hover:opacity-100 text-xs ml-2 shrink-0">{copied === `mn${i}` ? '✅' : '📋'}</button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Audio */}
              {activeTab === 'audio' && (
                <div>
                  <h2 className="text-purple-400 font-bold text-lg mb-2">🎵 Non-Copyright YouTube Safe Audio</h2>
                  <p className="text-green-400 text-xs mb-4">✅ All suggestions are copyright-free and safe to use on YouTube</p>
                  <div className="space-y-3">
                    {result.trending_audio?.map((audio, i) => (
                      <div key={i} className="bg-gray-800 p-4 rounded-lg">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex gap-3 items-start">
                            <span className="text-purple-400 font-bold text-lg shrink-0">{i + 1}</span>
                            <div>
                              <p className="text-sm font-bold mb-1">{audio.name}</p>
                              <span className="bg-green-900 text-green-300 text-xs px-2 py-0.5 rounded-full">
                                ✅ {audio.source || 'Copyright Free'}
                              </span>
                            </div>
                          </div>
                          <button onClick={() => copy(audio.name, `au${i}`)} className="text-xs bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded-full shrink-0">
                            {copied === `au${i}` ? '✅' : '📋'}
                          </button>
                        </div>
                        <p className="text-xs text-gray-400 mt-2 ml-8">{audio.why}</p>
                        {audio.search_link && (
                          <p className="text-xs text-blue-400 mt-1 ml-8">🔍 {audio.search_link}</p>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 bg-blue-900 border border-blue-700 p-4 rounded-lg">
                    <p className="text-blue-300 text-xs font-bold mb-2">📌 Where to Find Free Music for YouTube</p>
                    <ul className="space-y-1 text-xs text-blue-200">
                      <li>🎵 <strong>YouTube Audio Library</strong> — studio.youtube.com → Audio Library</li>
                      <li>🎵 <strong>NCS (NoCopyrightSounds)</strong> — youtube.com/NoCopyrightSounds</li>
                      <li>🎵 <strong>Pixabay Music</strong> — pixabay.com/music</li>
                      <li>🎵 <strong>Free Music Archive</strong> — freemusicarchive.org</li>
                      <li>🎵 <strong>Uppbeat</strong> — uppbeat.io (free tier available)</li>
                    </ul>
                  </div>
                </div>
              )}

              {/* SEO */}
              {activeTab === 'seo' && (
                <div className="space-y-5">
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <h2 className="text-purple-400 font-bold text-lg">🏷️ 20 SEO Tags</h2>
                      <button onClick={() => copy(result.tags?.join(', '), 'tags')} className="text-xs bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded-full">
                        {copied === 'tags' ? '✅ Copied!' : '📋 Copy All'}
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {result.tags?.map((tag, i) => (
                        <span key={i} onClick={() => copy(tag, `tg${i}`)} className="bg-purple-900 hover:bg-purple-700 cursor-pointer text-purple-200 px-3 py-1 rounded-full text-xs transition-all">
                          {copied === `tg${i}` ? '✅' : tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <h2 className="text-purple-400 font-bold text-lg">📢 10 Hashtags</h2>
                      <button onClick={() => copy(result.hashtags?.join(' '), 'hashtags')} className="text-xs bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded-full">
                        {copied === 'hashtags' ? '✅ Copied!' : '📋 Copy All'}
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {result.hashtags?.map((tag, i) => (
                        <span key={i} onClick={() => copy(tag, `ht${i}`)} className="bg-blue-900 hover:bg-blue-700 cursor-pointer text-blue-200 px-3 py-1 rounded-full text-xs transition-all">
                          {copied === `ht${i}` ? '✅' : tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Description */}
              {activeTab === 'description' && (
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-purple-400 font-bold text-lg">📝 SEO Description</h2>
                    <button onClick={() => copy(result.description, 'desc')} className="text-xs bg-gray-700 hover:bg-gray-600 px-3 py-1 rounded-full">
                      {copied === 'desc' ? '✅ Copied!' : '📋 Copy'}
                    </button>
                  </div>
                  <div className="bg-gray-800 p-4 rounded-lg text-sm leading-relaxed whitespace-pre-line">
                    {result.description}
                  </div>
                </div>
              )}

            </div>
          </div>
        )}
      </div>
    </main>
  )
}