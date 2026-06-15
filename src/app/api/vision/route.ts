import { NextRequest, NextResponse } from 'next/server';

const GEMINI_VISION_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

export async function POST(req: NextRequest) {
  try {
    const { image, prompt } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return NextResponse.json({ erro: 'API key não configurada' }, { status: 500 });

    const contents = [{
      role: 'user',
      parts: [
        { text: prompt },
        { inlineData: { mimeType: 'image/jpeg', data: image } },
      ],
    }];

    const res = await fetch(`${GEMINI_VISION_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        generationConfig: { temperature: 0.4, maxOutputTokens: 1024 },
      }),
    });

    if (!res.ok) {
      const err = await res.json();
      return NextResponse.json({ erro: err.error?.message }, { status: res.status });
    }

    const data = await res.json();
    const resposta = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Não foi possível analisar a imagem.';
    return NextResponse.json({ resposta });
  } catch {
    return NextResponse.json({ erro: 'Erro interno' }, { status: 500 });
  }
}
