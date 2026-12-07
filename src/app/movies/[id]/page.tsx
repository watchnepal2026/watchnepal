
"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Hls from "hls.js";
import { supabase } from "@/lib/supabase";

function MovieDetailsContent() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const videoRef = useRef<HTMLVideoElement>(null);

  const [movie, setMovie] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [playError, setPlayError] = useState("");

  useEffect(() => {
    async function checkAccessAndFetchMovie() {
      const { data: { user }, error: authError } =
        await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/auth");
        return;
      }

      const { data: subscription, error: subscriptionError } =
        await supabase
          .from("subscriptions")
          .select("id")
          .eq("user_id", user.id)
          .eq("status", "active")
          .gt("expires_at", new Date().toISOString())
          .limit(1)
          .maybeSingle();

      if (subscriptionError) {
        setError("Unable to verify subscription.");
        setLoading(false);
        return;
      }

      if (!subscription) {
        router.replace("/subscribe");
        return;
      }

      const { data, error } = await supabase
        .from("Movies")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        setError("Movie could not be loaded.");
      } else {
        setMovie(data);
      }

      setLoading(false);
    }

    checkAccessAndFetchMovie();
  }, [id, router]);

  useEffect(() => {
    const video = videoRef.current;
    const url = movie?.video_url;

    if (!video || !url) return;

    setPlayError("");

    const isHls = /\.m3u8($|[?#])/i.test(url);

    if (isHls) {
      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = url;
      } else if (Hls.isSupported()) {
        const hls = new Hls();
        hls.loadSource(url);
        hls.attachMedia(video);

        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (data.fatal) {
            setPlayError(
              "Streaming could not be played. Check the video source."
            );
          }
        });

        return () => hls.destroy();
      } else {
        setPlayError(
          "This browser does not support this streaming format."
        );
      }
    } else {
      video.src = url;
    }

    return () => {
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [movie]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080b14] text-white">
        <p className="animate-pulse text-blue-400">
          Loading movie...
        </p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-[#080b14] p-8 text-white">
        <p className="text-red-400">{error}</p>
        <button
          onClick={() => router.push("/dashboard")}
          className="mt-5 rounded-lg bg-blue-600 px-5 py-3 font-bold"
        >
          Back to Home
        </button>
      </main>
    );
  }

  if (!movie) {
    return (
      <main className="min-h-screen bg-[#080b14] p-8 text-white">
        Movie not found.
      </main>
    );
  }

  const videoUrl = movie.video_url || "";

  const isEmbed =
    /\/embed\/|youtube\.com\/embed\//i.test(videoUrl);

  return (
    <main className="min-h-screen bg-[#080b14] text-white">

      {/* Navigation */}
      <nav className="border-b border-white/10 bg-[#080b14] px-5 py-5 sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between">

          <a href="/dashboard" className="text-2xl font-black">
            <span className="text-blue-500">WATCH</span>
            <span>NEPAL</span>
          </a>

          <a
            href="/dashboard"
            className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            ← Back to Home
          </a>
        </div>
      </nav>

      {/* Movie Hero */}
      <section className="relative overflow-hidden border-b border-white/5 bg-gradient-to-br from-[#14213d] via-[#10152a] to-[#080b14]">

        {movie.thumbnail_url && (
          <div
            className="absolute inset-0 bg-cover bg-center opacity-15 blur-sm"
            style={{
              backgroundImage: `url("${movie.thumbnail_url}")`
            }}
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-r from-[#080b14]/90 via-[#080b14]/75 to-[#080b14]/90" />

        <div className="relative mx-auto flex max-w-7xl flex-col gap-9 px-6 py-14 sm:px-10 md:flex-row md:items-center md:py-20">

          <div className="w-full max-w-xs shrink-0">
            {movie.thumbnail_url ? (
              <img
                src={movie.thumbnail_url}
                alt={movie.title}
                className="aspect-[2/3] w-full rounded-2xl object-cover shadow-2xl shadow-black/60"
              />
            ) : (
              <div className="flex aspect-[2/3] w-full items-center justify-center rounded-2xl bg-slate-800 text-7xl">
                🎬
              </div>
            )}
          </div>

          <div className="max-w-2xl">
            <span className="rounded-full border border-blue-400/30 bg-blue-400/10 px-4 py-2 text-xs font-bold tracking-widest text-blue-300">
              WATCHNEPAL MOVIES
            </span>

            <h1 className="mt-6 text-4xl font-black leading-tight sm:text-6xl">
              {movie.title}
            </h1>

            <div className="mt-5 flex flex-wrap gap-3 text-sm text-slate-300">
              {movie.release_year && (
                <span>{movie.release_year}</span>
              )}

              {movie.category && (
                <span className="rounded-md bg-white/10 px-3 py-1">
                  {movie.category}
                </span>
              )}
            </div>

            <p className="mt-6 whitespace-pre-line text-base leading-8 text-slate-300">
              {movie.description || "Enjoy this movie on WatchNepal."}
            </p>

            <a
              href="#player"
              className="mt-8 inline-block rounded-xl bg-blue-600 px-8 py-4 font-bold shadow-lg shadow-blue-600/20 transition hover:bg-blue-500"
            >
              ▶ Watch Now
            </a>
          </div>
        </div>
      </section>

      {/* Video Player */}
      <section
        id="player"
        className="mx-auto max-w-7xl scroll-mt-8 px-5 py-14 sm:px-8"
      >
        <div className="mb-6">
          <p className="text-xs font-bold tracking-widest text-blue-400">
            NOW PLAYING
          </p>

          <h2 className="mt-2 text-2xl font-black sm:text-3xl">
            Watch {movie.title}
          </h2>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl shadow-black/40">
          {videoUrl ? (
            isEmbed ? (
              <iframe
                src={videoUrl}
                title={movie.title}
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                className="aspect-video w-full"
              />
            ) : (
              <video
                ref={videoRef}
                controls
                playsInline
                preload="metadata"
                className="aspect-video w-full bg-black"
              />
            )
          ) : (
            <div className="flex aspect-video flex-col items-center justify-center bg-[#111827] px-5 text-center">
              <span className="text-5xl">🎬</span>
              <h3 className="mt-5 text-xl font-bold">
                Video Coming Soon
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                This movie is not available for playback yet.
              </p>
            </div>
          )}
        </div>

        {playError && (
          <p className="mt-4 rounded-lg bg-red-500/10 p-4 text-sm text-red-400">
            {playError}
          </p>
        )}

        {videoUrl && (
          <a
            href={videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-block rounded-lg border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            Open Original Video Source ↗
          </a>
        )}

        <div className="mt-10 rounded-2xl border border-white/10 bg-[#111827] p-6">
          <h3 className="text-lg font-bold">
            Enjoying WatchNepal?
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            Discover more movies and entertainment on WatchNepal.
          </p>

          <a
            href="/dashboard"
            className="mt-5 inline-block font-bold text-blue-400 hover:text-blue-300"
          >
            ← Explore More Movies
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#060810] px-6 py-8 text-center">
        <p className="font-black">
          <span className="text-blue-500">WATCH</span>NEPAL
        </p>

        <p className="mt-3 text-xs text-slate-600">
          © 2026 WatchNepal. All rights reserved.
        </p>
      </footer>
    </main>
  );
}

export default function MovieDetailsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#080b14] p-10 text-white">
          Loading movie...
        </main>
      }
    >
      <MovieDetailsContent />
    </Suspense>
  );
}
