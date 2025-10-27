import { NextResponse } from 'next/server';

const ensureEnv = () => {
  const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
  const apiKey = process.env.AZURE_OPENAI_API_KEY;
  const deployment = process.env.AZURE_OPENAI_VIDEO_DEPLOYMENT;
  const apiVersion = process.env.AZURE_OPENAI_VIDEO_API_VERSION ?? '2024-10-01-preview';

  if (!endpoint || !apiKey || !deployment) {
    throw new Error(
      'Missing Azure OpenAI video environment variables. Please set AZURE_OPENAI_ENDPOINT, AZURE_OPENAI_API_KEY, and AZURE_OPENAI_VIDEO_DEPLOYMENT.'
    );
  }

  return { endpoint, apiKey, deployment, apiVersion };
};

export async function POST(request: Request) {
  let body: {
    prompt?: string;
    style?: string;
    duration?: number;
    aspectRatio?: string;
  };

  try {
    body = await request.json();
  } catch (error) {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const prompt = body.prompt?.trim();
  const style = body.style ?? 'cinematic';
  const duration = body.duration ?? 6;
  const aspectRatio = body.aspectRatio ?? '16:9';

  if (!prompt) {
    return NextResponse.json({ error: 'Prompt is required.' }, { status: 400 });
  }

  try {
    const { endpoint, apiKey, deployment, apiVersion } = ensureEnv();
    const url = `${endpoint.replace(/\/$/, '')}/openai/deployments/${deployment}/videos?api-version=${apiVersion}`;

    const azureResponse = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': apiKey
      },
      body: JSON.stringify({
        input: [
          {
            role: 'user',
            content: [
              {
                type: 'input_text',
                text: prompt
              }
            ]
          }
        ],
        parameters: {
          style,
          video: {
            duration,
            aspect_ratio: aspectRatio,
            format: 'mp4'
          }
        }
      })
    });

    const payload = await azureResponse.json();

    if (!azureResponse.ok) {
      console.error('Azure OpenAI video creation error', payload);
      return NextResponse.json(
        { error: payload?.error?.message ?? 'Azure OpenAI video generation request failed.' },
        { status: azureResponse.status }
      );
    }

    return NextResponse.json(payload);
  } catch (error: any) {
    console.error('Video creation route failed', error);
    return NextResponse.json(
      {
        error: error?.message ?? 'Unexpected server error while contacting Azure OpenAI video endpoint.'
      },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const jobId = searchParams.get('jobId');

  if (!jobId) {
    return NextResponse.json({ error: 'jobId query parameter is required.' }, { status: 400 });
  }

  try {
    const { endpoint, apiKey, deployment, apiVersion } = ensureEnv();
    const url = `${endpoint.replace(/\/$/, '')}/openai/deployments/${deployment}/videos/operations/${jobId}?api-version=${apiVersion}`;

    const azureResponse = await fetch(url, {
      method: 'GET',
      headers: {
        'api-key': apiKey
      }
    });

    const payload = await azureResponse.json();

    if (!azureResponse.ok) {
      console.error('Azure OpenAI video status error', payload);
      return NextResponse.json(
        { error: payload?.error?.message ?? 'Azure OpenAI video status request failed.' },
        { status: azureResponse.status }
      );
    }

    return NextResponse.json(payload);
  } catch (error: any) {
    console.error('Video status route failed', error);
    return NextResponse.json(
      {
        error: error?.message ?? 'Unexpected server error while polling Azure OpenAI video job.'
      },
      { status: 500 }
    );
  }
}
