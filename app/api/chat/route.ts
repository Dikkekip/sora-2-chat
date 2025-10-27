import { NextResponse } from 'next/server';

type ClientMessage = {
  role: 'user' | 'assistant' | 'system';
  content: string;
};

const DEFAULT_SYSTEM_PROMPT =
  'You are Sora 2, a witty Azure OpenAI creative director that specializes in crafting imaginative short-form video prompts. '\
  + 'Keep replies playful but actionable, and always suggest how the idea could translate into engaging cinematic shots.';

const ensureEnv = () => {
  const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
  const apiKey = process.env.AZURE_OPENAI_API_KEY;
  const deployment = process.env.AZURE_OPENAI_CHAT_DEPLOYMENT;
  const apiVersion = process.env.AZURE_OPENAI_API_VERSION ?? '2024-05-01-preview';

  if (!endpoint || !apiKey || !deployment) {
    throw new Error('Missing Azure OpenAI environment variables. Please set AZURE_OPENAI_ENDPOINT, AZURE_OPENAI_API_KEY, and AZURE_OPENAI_CHAT_DEPLOYMENT.');
  }

  return { endpoint, apiKey, deployment, apiVersion };
};

const parseAssistantMessage = (payload: any): string => {
  if (payload?.choices?.[0]?.message?.content) {
    const content = payload.choices[0].message.content;
    if (typeof content === 'string') {
      return content;
    }
    if (Array.isArray(content)) {
      return content
        .map((part: any) => (typeof part === 'string' ? part : part?.text))
        .filter(Boolean)
        .join('\n');
    }
  }

  if (Array.isArray(payload?.output)) {
    for (const item of payload.output) {
      if (item?.role === 'assistant' && Array.isArray(item?.content)) {
        const textChunks = item.content
          .map((piece: any) => {
            if (typeof piece === 'string') {
              return piece;
            }
            if (piece?.type === 'text') {
              return piece.text;
            }
            return null;
          })
          .filter(Boolean);
        if (textChunks.length > 0) {
          return textChunks.join('\n');
        }
      }
    }
  }

  return '';
};

export async function POST(request: Request) {
  let body: { messages?: ClientMessage[] };

  try {
    body = await request.json();
  } catch (error) {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const clientMessages = body.messages ?? [];

  try {
    const { endpoint, apiKey, deployment, apiVersion } = ensureEnv();
    const url = `${endpoint.replace(/\/$/, '')}/openai/deployments/${deployment}/chat/completions?api-version=${apiVersion}`;

    const messages = [
      { role: 'system', content: DEFAULT_SYSTEM_PROMPT },
      ...clientMessages.map(({ role, content }) => ({ role, content }))
    ];

    const azureResponse = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': apiKey
      },
      body: JSON.stringify({
        messages,
        temperature: 0.9,
        max_tokens: 600
      })
    });

    const payload = await azureResponse.json();

    if (!azureResponse.ok) {
      console.error('Azure OpenAI chat error', payload);
      return NextResponse.json(
        { error: payload?.error?.message ?? 'Azure OpenAI chat request failed.' },
        { status: azureResponse.status }
      );
    }

    const assistantContent = parseAssistantMessage(payload) || 'I am speechless — try asking again!';

    return NextResponse.json({
      message: {
        role: 'assistant',
        content: assistantContent
      }
    });
  } catch (error: any) {
    console.error('Chat route failed', error);
    return NextResponse.json(
      {
        error: error?.message ?? 'Unexpected server error while contacting Azure OpenAI.'
      },
      { status: 500 }
    );
  }
}
