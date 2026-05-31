import { NextResponse } from 'next/server'

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
const MODEL = 'llama-3.3-70b-versatile'
const SYSTEM = `You are Raj Sharma — India's top gaming YouTuber with 10 years experience and 8 million subscribers. You ONLY respond with pure valid JSON. Never add markdown or explanation. Start with { and end with }.`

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
      temperature: 0.9,
      max_tokens: 4000,
      response_format: { type: "json_object" }
    })
  })
  const data = await response.json()
  if (!data.choices || !data.choices[0]) throw new Error('No response')
  return JSON.parse(data.choices[0].message.content.replace(/```json|```/g, '').trim())
}

export async function POST(request) {
  try {
    const { game, videoType, language, channelSize, tab } = await request.json()

    const context = `Game: ${game}, Video Type: ${videoType}, Language: ${language} ${language === 'Hindi' ? '(Hinglish style)' : ''}, Channel Size: ${channelSize}, Target: Indian YouTube gaming audience`

    const prompts = {
      titles: `${context}. Generate fresh 10 explosive clickbait titles for Indian gaming YouTube. If Hindi use Hinglish with emojis shock words CAPS like Techno Gamerz Total Gaming style. Respond with JSON: {"titles": ["title1","title2","title3","title4","title5","title6","title7","title8","title9","title10"]}`,

      ideas: `${context}. Generate 10 fresh unique content ideas nobody is doing for ${game} in India. Each idea must have unique angle and reason why it gets views. Respond with JSON: {"ideas": ["idea1","idea2","idea3","idea4","idea5","idea6","idea7","idea8","idea9","idea10"]}`,

      thumbnail: `${context}. Give fresh professional thumbnail ideas for Indian gaming YouTube. Respond with JSON: {"thumbnail": {"main_text": "bold text max 4 words","sub_text": "supporting text","background": "game scene to use","character": "pose and expression","colors": "color combination","style": "design style tip","emotions": "emotion to trigger"}}`,

      script: `${context}. Write fresh complete video script outline. Hook must be shocking. Respond with JSON: {"script": {"hook": "first 30 seconds word for word script","intro": "30s to 2min script","sections": ["section 1 timestamp and content","section 2","section 3","section 4","section 5"],"outro": "last 30 seconds with CTA","screen_text": "editing text overlays to add"}}`,

      hooks: `${context}. Generate 5 fresh viral hook lines to say in first 5 seconds. Make them shocking and curiosity triggering for Indian audience. Respond with JSON: {"hook_lines": ["hook1","hook2","hook3","hook4","hook5"]}`,

      abtitles: `${context}. Generate fresh A/B title test with expert analysis. Respond with JSON: {"ab_titles": {"title_a": "title option A","title_b": "title option B different angle","prediction": "which performs better and why based on Indian audience psychology","winner": "A","improvement": "how to improve the winner further"}}`,

      timing: `${context}. Give fresh best posting time analysis for Indian gaming audience. Respond with JSON: {"best_time": {"best_days": ["day1","day2","day3"],"best_hours": "exact IST time range","avoid_days": ["day1","day2"],"reason": "why this timing works for Indian gamers","frequency": "videos per week recommendation"}}`,

      competitors: `${context}. Give fresh competitor analysis for ${game} in India. Name real creators. Respond with JSON: {"competitors": {"top_creators": ["creator name and what they do and their weakness","creator 2","creator 3"],"gap": "specific content gap nobody is filling","your_angle": "unique angle to stand out","dont_copy": "biggest mistake new creators make"}}`,

      series: `${context}. Generate fresh 5 part video series plan with strong episode hooks. Respond with JSON: {"series_plan": [{"episode": 1,"title": "ep1 title","topic": "what to cover","hook": "why watch ep2"},{"episode": 2,"title": "ep2 title","topic": "what to cover","hook": "why watch ep3"},{"episode": 3,"title": "ep3 title","topic": "what to cover","hook": "why watch ep4"},{"episode": 4,"title": "ep4 title","topic": "what to cover","hook": "why watch ep5"},{"episode": 5,"title": "ep5 title","topic": "series finale","hook": "tease new series"}]}`,

      format: `${context}. Analyze format and give specific video ideas. Respond with JSON: {"format_decision": {"recommendation": "Short or Long","reason": "detailed reasoning","short_if": "when to make short","long_if": "when to make long","ideal_length": "minutes"},"short_video_ideas": ["short idea 1","short idea 2","short idea 3","short idea 4","short idea 5"],"long_video_ideas": ["long idea 1","long idea 2","long idea 3","long idea 4","long idea 5"]}`,

      monetization: `${context}. Give fresh monetization strategy for Indian gaming creator. Respond with JSON: {"monetization": {"cpm": "CPM range in INR","best_video_length": "ideal length for max revenue","sponsorship_potential": "specific brands that sponsor this","affiliate_ideas": "specific affiliate opportunities","monthly_estimate": "monthly earnings breakdown"}}`,

      audio: `${context}. Suggest 5 fresh non-copyrighted YouTube-safe audio tracks perfect for ${game} content. Only suggest music from YouTube Audio Library, NCS NoCopyrightSounds, Pixabay Music, Free Music Archive, or similar copyright-free sources that are 100% safe to use on YouTube without any copyright strike. Respond with JSON: {"trending_audio": [{"name": "exact track name","source": "YouTube Audio Library or NCS etc","why": "why it works for this game and Indian audience","search_link": "where exactly to find this track"},{"name": "track 2","source": "source","why": "why","search_link": "how to find"},{"name": "track 3","source": "source","why": "why","search_link": "how to find"},{"name": "track 4","source": "source","why": "why","search_link": "how to find"},{"name": "track 5","source": "source","why": "why","search_link": "how to find"}]}`,

      seo: `${context}. Generate fresh 20 SEO tags and 10 hashtags. Tags must be what Indians actually search. Respond with JSON: {"tags": ["tag1","tag2","tag3","tag4","tag5","tag6","tag7","tag8","tag9","tag10","tag11","tag12","tag13","tag14","tag15","tag16","tag17","tag18","tag19","tag20"],"hashtags": ["#hashtag1","#hashtag2","#hashtag3","#hashtag4","#hashtag5","#hashtag6","#hashtag7","#hashtag8","#hashtag9","#hashtag10"]}`,

      description: `${context}. Write a fresh professional 200+ word SEO YouTube description. Start with strong hook. Include timestamps section. Add subscribe CTA. Add social links placeholders. End with hashtags. Respond with JSON: {"description": "full description here"}`
    }

    const prompt = prompts[tab]
    if (!prompt) return NextResponse.json({ error: 'Invalid tab' }, { status: 400 })

    const result = await callGroq(prompt)
    return NextResponse.json(result)

  } catch (error) {
    console.error('Refresh error:', error)
    return NextResponse.json({ error: 'Failed: ' + error.message }, { status: 500 })
  }
}