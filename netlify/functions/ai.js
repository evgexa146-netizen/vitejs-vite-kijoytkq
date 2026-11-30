export async function handler(event) {
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
      },
      body: '',
    };
  }

  try {
    const { apiKey, systemPrompt, userPrompt } = JSON.parse(event.body || '{}');
    const cleanKey = (apiKey || process.env.OPENROUTER_API_KEY || '').replace(
      /[^\x21-\x7E]/g,
      ''
    );

    const models = [
      'google/gemma-3-27b-it:free',
      'meta-llama/llama-3.3-70b-instruct:free',
      'qwen/qwen-2.5-72b-instruct:free',
      'deepseek/deepseek-r1:free',
      'openrouter/free',
    ];

    let lastError = 'Серверы моделей заняты';

    if (cleanKey) {
      for (const model of models) {
        try {
          const res = await fetch('https://openrouter.ai', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: 'Bearer ' + cleanKey,
              'HTTP-Referer': 'https://netlify.app',
              'X-Title': 'MyVibeApp',
            },
            body: JSON.stringify({
              model: model,
              messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt },
              ],
              temperature: 0.9,
            }),
          });

          if (!res.ok) {
            const errText = await res.text().catch(() => '');
            lastError =
              'OpenRouter ' + res.status + ': ' + errText.slice(0, 120);
            if (res.status === 401) break;
            continue;
          }

          const data = await res.json();
          const reply =
            Array.isArray(data.choices) && data.choices.at(0)?.message?.content
              ? data.choices.at(0).message.content.trim()
              : '';

          if (reply) {
            return {
              statusCode: 200,
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ reply, model }),
            };
          }
        } catch (e) {
          lastError = e.message || 'Ошибка соединения с OpenRouter';
        }
      }
    }

    // Резервный серверный канал (без CORS-ограничений Safari)
    try {
      const seed = Math.floor(Math.random() * 99999999);
      const url =
        'https://pollinations.ai' +
        encodeURIComponent(userPrompt) +
        '?system=' +
        encodeURIComponent(systemPrompt) +
        '&model=openai&seed=' +
        seed;

      const fallbackRes = await fetch(url);
      if (fallbackRes.ok) {
        const fallbackText = (await fallbackRes.text()).trim();
        if (
          fallbackText &&
          fallbackText.length > 5 &&
          !fallbackText.startsWith('<')
        ) {
          return {
            statusCode: 200,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ reply: fallbackText, model: 'ServerAI' }),
          };
        }
      }
    } catch {}

    return {
      statusCode: 502,
      body: JSON.stringify({ error: lastError }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message || 'Ошибка прокси-сервера' }),
    };
  }
}
