import { ChatPanel } from '@/components/ChatPanel';
import { VideoPromptForm } from '@/components/VideoPromptForm';

export default function HomePage() {
  return (
    <div className="space-y-10">
      <header className="space-y-4 text-center">
        <p className="mx-auto inline-flex items-center rounded-full border border-sky-500/40 bg-sky-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-sky-200">
          Azure OpenAI Sora 2 Playground
        </p>
        <h1 className="text-4xl font-bold sm:text-5xl">Sora 2 Mischief Studio</h1>
        <p className="mx-auto max-w-2xl text-base text-slate-300">
          Spark a dialogue with Azure&apos;s Sora 2 creative assistant, iterate on ideas, and fire off video generation jobs without leaving the browser.
          This starter ships with REST API routes that proxy to Azure OpenAI so you can keep your keys server-side.
        </p>
      </header>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <ChatPanel />
        <VideoPromptForm />
      </div>
      <footer className="text-center text-xs text-slate-500">
        <p>
          Remember to populate the required environment variables before running <code>npm run dev</code>.
        </p>
      </footer>
    </div>
  );
}
