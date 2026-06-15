import { NextRequest, NextResponse } from 'next/server';

const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

export async function POST(req: NextRequest) {
  try {
    const { contents, systemPrompt } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return NextResponse.json({ erro: 'API key não configurada' }, { status: 500 });

    const body: Record<string, unknown> = { contents };
    if (systemPrompt) {
      body.systemInstruction = { parts: [{ text: systemPrompt }] };
    }
    body.generationConfig = {
      temperature: 0.7,
      topP: 0.95,
      topK: 40,
      maxOutputTokens: 2048,
    };

    const res = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.json();
      return NextResponse.json({ erro: err.error?.message || 'Erro na API' }, { status: res.status });
    }

    const data = await res.json();
    const resposta = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sem resposta.';
    return NextResponse.json({ resposta });
  } catch (e) {
    return NextResponse.json({ erro: 'Erro interno' }, { status: 500 });
  }
}
