'use client';

import { FormEvent, useMemo, useState } from 'react';

type ChatRole = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
}

interface ChatPanelProps {
  initialMessages?: ChatMessage[];
}

export function ChatPanel({ initialMessages = [] }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const conversation = useMemo(
    () =>
      messages.filter((message) => message.role !== 'system'),
    [messages]
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!input.trim()) {
      return;
    }

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: input.trim()
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messages: [...conversation, userMessage].map(({ role, content }) => ({
            role,
            content
          }))
        })
      });

      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }

      const data = await response.json();
      const assistantContent: string = data?.message?.content ?? 'No response received.';

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: assistantContent
        }
      ]);
    } catch (err) {
      console.error(err);
      setError('Unable to talk to Sora 2 right now. Please confirm your Azure configuration and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="space-y-4 bg-slate-900/60 border border-slate-700 rounded-2xl p-6 shadow-xl">
      <header className="space-y-2">
        <h2 className="text-2xl font-semibold">Chat with Sora 2</h2>
        <p className="text-sm text-slate-300">
          Brainstorm vivid storyboards and get guidance from Azure&apos;s Sora 2 video model before turning ideas into motion.
        </p>
      </header>
      <div className="h-80 overflow-y-auto space-y-3 rounded-xl bg-slate-950/40 p-4 border border-slate-800">
        {conversation.length === 0 ? (
          <p className="text-sm text-slate-400">
            Start the conversation with a playful idea — Sora 2 loves wacky characters and cinematic mashups!
          </p>
        ) : (
          conversation.map((message) => (
            <article
              key={message.id}
              className={`rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap border ${
                message.role === 'assistant'
                  ? 'bg-sky-500/10 border-sky-500/40'
                  : 'bg-slate-800/60 border-slate-700'
              }`}
            >
              <strong className="block mb-1 uppercase tracking-wide text-xs text-slate-400">
                {message.role === 'assistant' ? 'Sora 2' : 'You'}
              </strong>
              {message.content}
            </article>
          ))
        )}
      </div>
      <form onSubmit={handleSubmit} className="space-y-3">
        <textarea
          name="prompt"
          required
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask for a dancing platypus on Mars, an unexpected heist, or whatever your imagination dreams up."
          className="w-full min-h-[120px] resize-y rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
        />
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-slate-400">
            {isLoading ? 'Sora 2 is thinking...' : 'Powered by Azure OpenAI Sora 2 video intelligence'}
          </p>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 disabled:opacity-60"
          >
            {isLoading ? 'Sending...' : 'Send to Sora 2'}
          </button>
        </div>
        {error && <p className="text-sm text-rose-400">{error}</p>}
      </form>
    </section>
  );
}
