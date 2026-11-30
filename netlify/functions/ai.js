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

    if (!cleanKey) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'API-ключ не передан' }),
      };
    }

    const models = [
      'openrouter/free',
      'google/gemma-3-27b-it:free',
      'meta-llama/llama-3.3-70b-instruct:free',
      'mistralai/mistral-small-3.1-24b-instruct:free',
    ];

    let lastError = 'Серверы моделей перегружены';

    for (const model of models) {
      const res = await fetch('https://openrouter.ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + cleanKey,
          'HTTP-Referer': 'https://netlify.app',
          'X-Title': 'MyFlow',
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
          temperature: 0.9,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        lastError =
          'OpenRouter ' +
          res.status +
          ': ' +
          (errData.error?.message || res.statusText);
        if (res.status === 401) break;
        continue;
      }

      const data = await res.json();
      const reply = data.choices?.[0]?.message?.content?.trim() || '';
      if (reply) {
        return {
          statusCode: 200,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reply, model }),
        };
      }
    }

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
