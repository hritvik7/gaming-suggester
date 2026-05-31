import { NextResponse } from 'next/server'

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
const MODEL = 'llama-3.3-70b-versatile'
const SYSTEM = `You are Raj Sharma — India's top gaming YouTuber with 10 years experience and 8 million subscribers. You have deep knowledge of YouTube SEO, Indian gaming audience psychology, viral content strategy, and monetization. You ONLY respond with pure valid JSON. Never add markdown, backticks, or explanation. Start with { and end with }.`

async function callGroq(prompt) {
  const response = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: 'system', content: SYSTEM },
        { role: 'user', content: prompt }
      ],
      temperature: 0.85,
      max_tokens: 4000,
      response_format: { type: "json_object" }
    })
  })
  const data = await response.json()
  if (!data.choices || !data.choices[0]) throw new Error('No response from Groq')
  const text = data.choices[0].message.content
  return JSON.parse(text.replace(/```json|```/g, '').trim())
}

export async function POST(request) {
  try {
    const { game, videoType, language, channelSize } = await request.json()

    const context = `
Game: ${game}
Video Type: ${videoType}
Language: ${language} ${language === 'Hindi' ? '(use Hinglish — mix Hindi and English like top Indian YouTubers)' : ''}
Channel Size: ${channelSize}
Target: Indian YouTube gaming audience aged 13-28
`

    const prompt1 = `You are Raj Sharma with 10 years YouTube experience. ${context}

Generate Part 1 of content plan. Respond ONLY with this JSON:
{
  "titles": [
    "title 1 - explosive clickbait with emojis shock words CAPS like Techno Gamerz Total Gaming style",
    "title 2",
    "title 3",
    "title 4",
    "title 5",
    "title 6",
    "title 7",
    "title 8",
    "title 9",
    "title 10"
  ],
  "tags": [
    "tag1","tag2","tag3","tag4","tag5",
    "tag6","tag7","tag8","tag9","tag10",
    "tag11","tag12","tag13","tag14","tag15",
    "tag16","tag17","tag18","tag19","tag20"
  ],
  "hashtags": ["#hashtag1","#hashtag2","#hashtag3","#hashtag4","#hashtag5","#hashtag6","#hashtag7","#hashtag8","#hashtag9","#hashtag10"],
  "ideas": [
    "idea 1 - unique angle with hook and why it gets views in India",
    "idea 2",
    "idea 3",
    "idea 4",
    "idea 5",
    "idea 6",
    "idea 7",
    "idea 8",
    "idea 9",
    "idea 10"
  ],
  "description": "Full professional 200+ word SEO YouTube description. Start with strong hook. Include what video covers. Add TIMESTAMPS section with placeholders. Add Subscribe Like Share CTA. Add social links placeholders. End with tags. Use emojis throughout.",
  "pro_tip": "One golden tip only a 10 year Indian gaming creator would know specific to ${game} ${videoType} combination.",
  "hook_lines": [
    "hook line 1 say this in first 5 seconds to stop viewer scrolling",
    "hook line 2",
    "hook line 3",
    "hook line 4",
    "hook line 5"
  ],
  "ab_titles": {
    "title_a": "clickbait title option A",
    "title_b": "clickbait title option B different angle from A",
    "prediction": "detailed analysis of which performs better based on Indian audience psychology and current trends",
    "winner": "A",
    "improvement": "how to make the winning title even more clickbait"
  }
}`

    const prompt2 = `You are Raj Sharma with 10 years YouTube experience. ${context}

Generate Part 2 of content plan. Respond ONLY with this JSON:
{
  "thumbnail": {
    "main_text": "bold text to put on thumbnail max 4 words",
    "sub_text": "smaller supporting text below main text",
    "background": "exact game scene or moment to use as background",
    "character": "character pose facial expression and what they should be doing",
    "colors": "specific color combination that works best for this game",
    "style": "overall thumbnail design style and layout tip",
    "emotions": "exact emotion thumbnail should trigger in viewer and why they will click"
  },
  "script": {
    "hook": "Complete word for word script for first 30 seconds. Must shock or surprise viewer immediately.",
    "intro": "Complete script for 30 seconds to 2 minutes. Introduce yourself what video covers why viewer should watch till end.",
    "sections": [
      "Section 1 timestamp 2:00 what exactly to cover and how to present it",
      "Section 2 timestamp 5:00 what exactly to cover",
      "Section 3 timestamp 8:00 what exactly to cover",
      "Section 4 timestamp 12:00 what exactly to cover",
      "Section 5 timestamp 15:00 what exactly to cover and how to build to climax"
    ],
    "outro": "Complete script for last 30 seconds. Thank viewers. Ask to subscribe. Tease next video.",
    "screen_text": "What text overlays and graphics to add during editing to increase engagement"
  },
  "best_time": {
    "best_days": ["Friday","Saturday","Sunday"],
    "best_hours": "7PM to 10PM IST",
    "avoid_days": ["Monday","Tuesday"],
    "reason": "detailed reason why this timing works specifically for Indian gaming audience and this game",
    "frequency": "exact number of videos per week recommended for this channel size to grow fast"
  },
  "competitors": {
    "top_creators": [
      "Creator name what they specifically do for ${game} and their weakness you can exploit",
      "Creator name their style gap in their content",
      "Creator name what makes them popular what they miss"
    ],
    "gap": "Specific content gap in Indian ${game} YouTube space that nobody is filling right now",
    "your_angle": "Exact unique angle and personality style that will make this creator stand out from everyone",
    "dont_copy": "Biggest mistake new ${game} creators make that kills their growth be very specific"
  },
  "series_plan": [
    {"episode": 1, "title": "episode 1 clickbait title", "topic": "exactly what to cover in detail", "hook": "what cliffhanger to make viewer come back for episode 2"},
    {"episode": 2, "title": "episode 2 clickbait title", "topic": "exactly what to cover", "hook": "hook for episode 3"},
    {"episode": 3, "title": "episode 3 clickbait title", "topic": "exactly what to cover", "hook": "hook for episode 4"},
    {"episode": 4, "title": "episode 4 clickbait title", "topic": "exactly what to cover", "hook": "hook for episode 5"},
    {"episode": 5, "title": "episode 5 clickbait title", "topic": "series finale how to end with a bang", "hook": "tease new series"}
  ],
  "monetization": {
    "cpm": "realistic CPM range in INR for ${game} gaming content in India",
    "best_video_length": "exact ideal video length in minutes for maximum ad revenue for ${game}",
    "sponsorship_potential": "specific Indian and global brands that actively sponsor ${game} content with deal size estimate",
    "affiliate_ideas": "specific products and Amazon Flipkart affiliate opportunities for ${game} videos",
    "monthly_estimate": "realistic monthly earnings breakdown for ${channelSize} channel making ${videoType} on ${game}"
  },
  "format_decision": {
    "recommendation": "Short or Long",
    "reason": "detailed expert reasoning based on ${game} audience behavior and current Indian YouTube trends",
    "short_if": "exact conditions and situations when this should be a YouTube Short",
    "long_if": "exact conditions when this should be long form video",
    "ideal_length": "exact ideal length in minutes for maximum retention for Indian audience"
  },
  "short_video_ideas": [
    "short video idea 1 for ${game}",
    "short video idea 2",
    "short video idea 3",
    "short video idea 4",
    "short video idea 5"
  ],
  "long_video_ideas": [
    "long video idea 1 for ${game}",
    "long video idea 2",
    "long video idea 3",
    "long video idea 4",
    "long video idea 5"
  ],
  "trending_audio": [
    {"name": "exact non-copyrighted audio track name", "source": "YouTube Audio Library or NCS or Pixabay Music", "why": "exactly why this works for ${game} content and Indian audience", "search_link": "where exactly to find this track"},
    {"name": "audio 2", "source": "source name", "why": "why it works", "search_link": "where to find"},
    {"name": "audio 3", "source": "source name", "why": "why it works", "search_link": "where to find"},
    {"name": "audio 4", "source": "source name", "why": "why it works", "search_link": "where to find"},
    {"name": "audio 5", "source": "source name", "why": "why it works", "search_link": "where to find"}
  ]
}`

    const [part1, part2] = await Promise.all([
      callGroq(prompt1),
      callGroq(prompt2)
    ])

    const result = { ...part1, ...part2 }
    return NextResponse.json(result)

  } catch (error) {
    console.error('Full error:', error)
    return NextResponse.json({ error: 'Failed: ' + error.message }, { status: 500 })
  }
}