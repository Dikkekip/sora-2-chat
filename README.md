# Sora 2 Mischief Studio

A Next.js 14 frontend that lets you brainstorm with Sora 2 running on Azure OpenAI and launch video generation jobs powered by the latest video preview APIs. The application keeps all API calls on the server so you can safely use your Azure credentials while iterating on hilarious storyboards.

## Features

- 💬 **Playful chat assistant** – talk to Sora 2 about potential story beats and receive structured guidance for video prompts.
- 🎬 **Video job launcher** – submit prompts, pick a style, duration, and aspect ratio, and monitor the rendering job until the MP4 URL is ready.
- 🔒 **Secure server routes** – environment variables are resolved on the server and proxied via `/api/chat` and `/api/video` routes.
- 🪄 **Modern UX** – lightweight Tailwind-free styling with a responsive two-column layout.

## Prerequisites

1. An Azure subscription with access to Azure OpenAI and Sora 2 preview deployments for chat and video generation.
2. Node.js 18 or newer.
3. npm 9 or newer (yarn/pnpm will also work if you prefer).

## Getting started

1. **Install dependencies**

   ```bash
   npm install
   ```

   > If you are behind a corporate proxy, make sure your npm proxy configuration allows access to `registry.npmjs.org`.

2. **Create your environment file**

   Copy the sample file and update it with your Azure resource details:

   ```bash
   cp .env.example .env.local
   ```

   | Variable | Description |
   | --- | --- |
   | `AZURE_OPENAI_ENDPOINT` | The base URL of your Azure OpenAI resource (e.g. `https://contoso.openai.azure.com`). |
   | `AZURE_OPENAI_API_KEY` | A key generated from the Azure OpenAI portal. |
   | `AZURE_OPENAI_CHAT_DEPLOYMENT` | The deployment name for a chat-capable Sora 2 model (used for brainstorming). |
   | `AZURE_OPENAI_API_VERSION` | API version for the chat endpoint (see the [video generation quickstart](https://learn.microsoft.com/azure/ai-foundry/openai/video-generation-quickstart)). |
   | `AZURE_OPENAI_VIDEO_DEPLOYMENT` | The deployment name for the Sora 2 video generator. |
   | `AZURE_OPENAI_VIDEO_API_VERSION` | API version for the video endpoint. |

3. **Run the development server**

   ```bash
   npm run dev
   ```

   Then open [http://localhost:3000](http://localhost:3000) to start chatting and generating videos.

## Azure API usage

- The chat route proxies to `chat/completions` so message history never leaves your backend.
- The video route calls the `videos` REST API twice: once to create a job, and then repeatedly to poll `/videos/operations/{jobId}`.
- All requests include your Azure API key in the `api-key` header. Never expose this from the browser.

> ⚠️ API shapes can change during preview. If Azure updates the request/response contracts, adjust `app/api/chat/route.ts` and `app/api/video/route.ts` accordingly.

## Project structure

```
app/
  api/
    chat/route.ts     # Chat proxy to Azure OpenAI
    video/route.ts    # Video job creation + polling proxy
  globals.css         # Global styling
  layout.tsx          # Root layout
  page.tsx            # Landing page
components/
  ChatPanel.tsx       # Chat UI component
  VideoPromptForm.tsx # Video prompt + polling component
```

## Next steps

- Add authentication to restrict access to trusted teammates.
- Persist chat history or video job logs with your favourite database.
- Swap the polling logic for Azure Event Grid notifications when available.
