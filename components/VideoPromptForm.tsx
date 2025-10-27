'use client';

import { FormEvent, useState } from 'react';

interface VideoJob {
  id: string;
  status: string;
  result?: {
    video?: {
      url?: string;
    };
    thumbnail?: {
      url?: string;
    };
  };
  error?: {
    code?: string;
    message?: string;
  };
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function VideoPromptForm() {
  const [prompt, setPrompt] = useState('A flamboyant llama running a futuristic coffee shop on the moon.');
  const [style, setStyle] = useState('stylized');
  const [duration, setDuration] = useState(5);
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [job, setJob] = useState<VideoJob | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setIsLoading(true);
    setError(null);
    setJob(null);

    try {
      const response = await fetch('/api/video', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prompt,
          style,
          duration,
          aspectRatio
        })
      });

      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }

      const createdJob: VideoJob = await response.json();
      setJob(createdJob);
      await pollJob(createdJob.id);
    } catch (err) {
      console.error(err);
      setError('Azure was unable to accept the video prompt. Double-check your deployment, API version, and quota.');
    } finally {
      setIsLoading(false);
    }
  };

  const pollJob = async (jobId: string) => {
    let attempts = 0;
    const maxAttempts = 30;

    while (attempts < maxAttempts) {
      attempts += 1;
      try {
        const response = await fetch(`/api/video?jobId=${jobId}`);
        if (!response.ok) {
          throw new Error(`Status check failed: ${response.status}`);
        }

        const currentJob: VideoJob = await response.json();
        setJob(currentJob);

        if (currentJob.status === 'succeeded' || currentJob.status === 'failed' || currentJob.status === 'cancelled') {
          return;
        }
      } catch (err) {
        console.error(err);
        setError('Could not refresh the job status.');
        return;
      }

      await sleep(4000);
    }

    setError('Timed out while waiting for the video to finish rendering.');
  };

  const videoUrl = job?.result?.video?.url;
  const thumbnailUrl = job?.result?.thumbnail?.url;

  return (
    <section className="space-y-4 bg-slate-900/60 border border-slate-700 rounded-2xl p-6 shadow-xl">
      <header className="space-y-2">
        <h2 className="text-2xl font-semibold">Generate a Silly Sora 2 Video</h2>
        <p className="text-sm text-slate-300">
          Submit a detailed prompt and watch Azure spin up a short-form masterpiece powered by Sora 2.
        </p>
      </header>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block space-y-2">
          <span className="text-sm font-medium text-slate-200">Prompt</span>
          <textarea
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            required
            minLength={10}
            className="w-full min-h-[140px] resize-y rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
            placeholder="Describe the scene, characters, mood, and camera movement you want Sora 2 to render."
          />
        </label>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-slate-200">Style</span>
            <select
              value={style}
              onChange={(event) => setStyle(event.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              <option value="cinematic">Cinematic</option>
              <option value="stylized">Stylized</option>
              <option value="documentary">Documentary</option>
              <option value="hand-drawn">Hand-drawn</option>
            </select>
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-slate-200">Duration (seconds)</span>
            <input
              type="number"
              min={2}
              max={20}
              value={duration}
              onChange={(event) => setDuration(Number.parseInt(event.target.value, 10))}
              className="rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium text-slate-200">Aspect Ratio</span>
            <select
              value={aspectRatio}
              onChange={(event) => setAspectRatio(event.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              <option value="16:9">16:9 (landscape)</option>
              <option value="9:16">9:16 (vertical)</option>
              <option value="1:1">1:1 (square)</option>
              <option value="21:9">21:9 (ultra-wide)</option>
            </select>
          </label>
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex items-center rounded-lg bg-violet-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-violet-400 disabled:opacity-60"
        >
          {isLoading ? 'Submitting prompt…' : 'Generate funny video'}
        </button>
        {error && <p className="text-sm text-rose-400">{error}</p>}
      </form>
      {job && (
        <aside className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/40 p-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-slate-200">Job ID:</span>
            <code className="rounded bg-slate-900 px-2 py-1 text-xs text-slate-400">{job.id}</code>
          </div>
          <p>
            <span className="font-semibold text-slate-200">Status:</span> {job.status}
          </p>
          {job.error && (
            <p className="text-rose-400">
              {job.error.code ? `${job.error.code}: ` : ''}
              {job.error.message ?? 'Unknown error'}
            </p>
          )}
          {thumbnailUrl && !videoUrl && (
            <img
              src={thumbnailUrl}
              alt="Video thumbnail"
              className="w-full rounded-lg border border-slate-800"
            />
          )}
          {videoUrl && (
            <div className="space-y-2">
              <video
                className="w-full rounded-lg border border-slate-800"
                controls
                src={videoUrl}
              />
              <a
                href={videoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-900 transition hover:bg-slate-200"
              >
                Open video in new tab
              </a>
            </div>
          )}
        </aside>
      )}
    </section>
  );
}
