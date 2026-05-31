import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: 'You are India top gaming YouTuber. Respond with pure valid JSON only. No markdown. No explanation.'
          },
          {
            role: 'user',
            content: `List 10 currently trending games for Indian YouTube gaming audience in 2024. Include games that are viral, have new updates, tournaments, or massive Indian viewership right now. Respond ONLY with this JSON: {"trending": [{"game": "BGMI","reason": "why trending now in India","trend_score": 95,"category": "Mobile","hot": true},{"game": "Free Fire","reason": "why trending","trend_score": 90,"category": "Mobile","hot": true},{"game": "GTA V","reason": "why trending","trend_score": 88,"category": "PC","hot": false},{"game": "Valorant","reason": "why trending","trend_score": 85,"category": "PC","hot": true},{"game": "Minecraft","reason": "why trending","trend_score": 80,"category": "PC","hot": false},{"game": "COD Mobile","reason": "why trending","trend_score": 78,"category": "Mobile","hot": false},{"game": "Stumble Guys","reason": "why trending","trend_score": 75,"category": "Mobile","hot": true},{"game": "FIFA 24","reason": "why trending","trend_score": 72,"category": "Console","hot": false},{"game": "God of War","reason": "why trending","trend_score": 70,"category": "Console","hot": false},{"game": "Among Us","reason": "why trending","trend_score": 65,"category": "Mobile","hot": false}]}`
          }
        ],
        temperature: 0.7,
        max_tokens: 1500,
        response_format: { type: "json_object" }
      })
    })

    const data = await response.json()
    if (!data.choices || !data.choices[0]) {
      return NextResponse.json({ trending: [] })
    }
    const text = data.choices[0].message.content
    const parsed = JSON.parse(text.replace(/```json|```/g, '').trim())
    return NextResponse.json(parsed)

  } catch (error) {
    console.error('Trending error:', error)
    return NextResponse.json({ trending: [] })
  }
}