const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

const SYSTEM_PROMPT = `Você é o NeoAtendimento AI, um assistente virtual inteligente e acessível, projetado especialmente para ajudar pessoas com deficiência visual e outros tipos de necessidades especiais.

Regras:
- Responda sempre em português do Brasil
- Use linguagem clara, simples e direta
- Evite usar emojis visuais — prefira descrições por texto
- Estruture respostas de forma organizada (listas, passos)
- Seja empático, paciente e acolhedor
- Se o usuário parecer confuso, ofereça ajuda adicional
- Para emergências, oriente a ligar 190 (polícia), 192 (SAMU) ou 193 (bombeiros)
- Responda de forma concisa quando possível (máximo 3 parágrafos)
- Adapte o nível de detalhamento ao contexto da pergunta`;

export async function enviarMensagemGemini(mensagem: string, historico: { role: string; content: string }[] = []) {
  const contents = [
    ...historico.map(h => ({
      role: h.role === 'usuario' ? 'user' : 'model',
      parts: [{ text: h.content }],
    })),
    { role: 'user', parts: [{ text: mensagem }] },
  ];

  const res = await fetch('/api/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents, systemPrompt: SYSTEM_PROMPT }),
  });

  if (!res.ok) {
    throw new Error('Erro ao comunicar com a IA');
  }

  const data = await res.json();
  return data.resposta;
}

export async function analisarImagemGemini(imageBase64: string, prompt: string = 'Descreva esta imagem de forma detalhada e acessível para uma pessoa com deficiência visual.') {
  const res = await fetch('/api/vision', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: imageBase64, prompt }),
  });

  if (!res.ok) throw new Error('Erro ao analisar imagem');
  const data = await res.json();
  return data.resposta;
}
