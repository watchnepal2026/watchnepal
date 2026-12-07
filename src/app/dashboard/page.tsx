
"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

type Movie = {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  category: string | null;
  release_year: number | null;
};

type Video = {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  category: string | null;
};

export default function DashboardPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const filteredMovies = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return movies;

    return movies.filter((movie) =>
      movie.title.toLowerCase().includes(query)
    );
  }, [movies, search]);

  useEffect(() => {
    async function checkAccess() {
      const { data, error: authError } =
        await supabase.auth.getUser();

      if (authError || !data.user) {
        router.replace("/auth");
        return;
      }

      setEmail(data.user.email ?? "");

      const { data: subscription, error: subscriptionError } =
        await supabase
          .from("subscriptions")
          .select("id")
          .eq("user_id", data.user.id)
          .eq("status", "active")
          .gt("expires_at", new Date().toISOString())
          .limit(1)
          .maybeSingle();

      if (subscriptionError) {
        setError("Unable to verify your subscription. Please try again.");
        setLoading(false);
        return;
      }

      if (!subscription) {
        router.replace("/subscribe");
        return;
      }

      const { data: movieData, error: movieError } =
        await supabase
          .from("Movies")
          .select("*")
          .order("created_at", { ascending: false });

      if (movieError) {
        console.error("Movies error:", movieError.message);
      } else {
        setMovies(movieData || []);
      }

      const { data: videoData, error: videoError } =
        await supabase
          .from("Entertainment")
          .select("*")
          .order("created_at", { ascending: false });

      if (videoError) {
        console.error("Entertainment error:", videoError.message);
      } else {
        setVideos(videoData || []);
      }

      setLoading(false);
    }

    checkAccess();
  }, [router]);

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/auth");
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080b14] text-white">
        <p className="animate-pulse text-lg text-blue-400">
          Loading WatchNepal...
        </p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-[#080b14] p-10 text-white">
        <p className="text-red-400">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-5 rounded-lg bg-blue-600 px-5 py-2"
        >
          Try Again
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080b14] text-white">

      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#080b14]/95 px-5 py-4 backdrop-blur-xl sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between">

          <a href="/dashboard" className="text-2xl font-black tracking-tight">
            <span className="text-blue-500">WATCH</span>
            <span className="text-white">NEPAL</span>
          </a>

          <div className="hidden items-center gap-7 text-sm font-medium text-slate-300 md:flex">
            <a href="/dashboard" className="text-blue-400">Home</a>
            <a href="#movies" className="transition hover:text-blue-400">Movies</a>
            <a href="/cricket" className="transition hover:text-blue-400">Cricket</a>
            <a href="/entertainment" className="transition hover:text-blue-400">Entertainment</a>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden max-w-40 truncate text-xs text-slate-400 lg:block">
              {email}
            </span>

            <button
              onClick={logout}
              className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-400 transition hover:bg-red-500 hover:text-white"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/5 bg-gradient-to-br from-[#101d3b] via-[#10152a] to-[#080b14]">
        <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-blue-600/20 blur-[100px]" />
        <div className="absolute -bottom-32 left-1/4 h-72 w-72 rounded-full bg-purple-600/10 blur-[100px]" />

        <div className="relative mx-auto max-w-7xl px-6 py-20 sm:px-10 sm:py-28">
          <div className="max-w-2xl">

            <span className="rounded-full border border-blue-400/30 bg-blue-400/10 px-4 py-2 text-xs font-bold tracking-widest text-blue-300">
              YOUR ENTERTAINMENT DESTINATION
            </span>

            <h1 className="mt-7 text-4xl font-black leading-tight sm:text-6xl">
              Unlimited Entertainment.
              <span className="mt-2 block text-blue-400">
                One Place.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
              Discover movies, enjoy entertainment and stay connected
              with cricket. Everything you love, in one place.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href="#movies"
                className="rounded-xl bg-blue-600 px-7 py-3.5 font-bold shadow-lg shadow-blue-600/20 transition hover:bg-blue-500"
              >
                Explore Movies →
              </a>

              <a
                href="/cricket"
                className="rounded-xl border border-white/20 bg-white/5 px-7 py-3.5 font-bold transition hover:bg-white/10"
              >
                🏏 Live Cricket
              </a>
            </div>

            <p className="mt-8 text-sm text-slate-500">
              Welcome back, {email}
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">

        {/* Movie Search */}
        <section id="movies" className="scroll-mt-24">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-widest text-blue-400">
                DISCOVER YOUR NEXT WATCH
              </p>
              <h2 className="mt-2 text-3xl font-black">
                Explore Movies
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Search and find your favourite movies.
              </p>
            </div>

            <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300">
              {movies.length} Movies
            </span>
          </div>

          <div className="mb-9 rounded-2xl border border-white/10 bg-[#111827] p-3 shadow-xl sm:p-4">
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#080b14] px-4 py-1">
              <span className="text-xl text-blue-400">⌕</span>

              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search movies by title..."
                className="w-full bg-transparent py-3 text-white outline-none placeholder:text-slate-500"
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="text-sm text-slate-400 hover:text-white"
                >
                  Clear
                </button>
              )}
            </div>

            <p className="mt-3 px-2 text-xs text-slate-500">
              {search.trim()
                ? `${filteredMovies.length} result(s) found`
                : `${movies.length} movies available`}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4 xl:grid-cols-5">
            {filteredMovies.map((movie) => (
              <a
                key={movie.id}
                href={`/movies/${movie.id}`}
                className="group overflow-hidden rounded-2xl border border-white/5 bg-[#111827] transition duration-300 hover:-translate-y-1 hover:border-blue-500/50 hover:shadow-xl hover:shadow-blue-900/20"
              >
                <div className="relative aspect-[2/3] overflow-hidden bg-slate-800">
                  {movie.thumbnail_url ? (
                    <img
                      src={movie.thumbnail_url}
                      alt={movie.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-slate-800 to-slate-950 text-5xl">
                      🎬
                    </div>
                  )}

                  <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition group-hover:bg-black/50">
                    <span className="scale-75 rounded-full bg-blue-600 px-5 py-3 font-bold opacity-0 transition group-hover:scale-100 group-hover:opacity-100">
                      ▶ Play
                    </span>
                  </div>
                </div>

                <div className="p-4">
                  <h3 className="truncate font-bold text-white">
                    {movie.title}
                  </h3>

                  <p className="mt-2 text-xs text-slate-500">
                    {movie.release_year || movie.category || "Watch Movie"}
                  </p>
                </div>
              </a>
            ))}
          </div>

          {filteredMovies.length === 0 && (
            <div className="rounded-2xl border border-white/10 bg-[#111827] py-16 text-center">
              <div className="text-4xl">🎬</div>
              <p className="mt-4 font-semibold text-slate-300">
                {search.trim()
                  ? "No movies found. Try another name."
                  : "No movies available right now."}
              </p>
            </div>
          )}
        </section>

        {/* Cricket Section */}
        <section className="mt-20">
          <div className="relative overflow-hidden rounded-3xl border border-blue-400/20 bg-gradient-to-r from-blue-950 via-blue-900 to-indigo-950 p-8 sm:p-12">
            <div className="absolute -right-10 -top-10 text-[180px] opacity-10">
              🏏
            </div>

            <div className="relative max-w-xl">
              <span className="text-xs font-bold tracking-widest text-blue-300">
                SPORTS & CRICKET
              </span>

              <h2 className="mt-4 text-3xl font-black sm:text-4xl">
                Cricket Zone
              </h2>

              <p className="mt-4 leading-7 text-blue-100/80">
                Explore cricket match schedules, live updates and
                authorized match streams.
              </p>

              <a
                href="/cricket"
                className="mt-7 inline-block rounded-xl bg-white px-6 py-3 font-bold text-blue-900 transition hover:bg-blue-100"
              >
                Explore Cricket →
              </a>
            </div>
          </div>
        </section>

        {/* Entertainment Section */}
        <section className="mt-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-widest text-cyan-400">
                MORE TO ENJOY
              </p>
              <h2 className="mt-2 text-3xl font-black">
                Entertainment
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Videos, shows and original content.
              </p>
            </div>

            <a
              href="/entertainment"
              className="text-sm font-semibold text-cyan-400 hover:text-cyan-300"
            >
              View All →
            </a>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {videos.slice(0, 6).map((video) => (
              <div
                key={video.id}
                className="overflow-hidden rounded-2xl border border-white/10 bg-[#111827] transition hover:border-cyan-500/40"
              >
                {video.thumbnail_url ? (
                  <img
                    src={video.thumbnail_url}
                    alt={video.title}
                    className="h-48 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-48 items-center justify-center bg-gradient-to-br from-cyan-950 to-slate-900 text-5xl">
                    📺
                  </div>
                )}

                <div className="p-5">
                  <h3 className="text-lg font-bold">
                    {video.title}
                  </h3>

                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-400">
                    {video.description}
                  </p>

                  <p className="mt-3 text-xs font-semibold text-cyan-400">
                    {video.category || "Entertainment"}
                  </p>

                  <a
                    href="/entertainment"
                    className="mt-4 inline-block text-sm font-bold text-white hover:text-cyan-400"
                  >
                    Explore Videos →
                  </a>
                </div>
              </div>
            ))}

            {videos.length === 0 && (
              <p className="text-slate-400">
                No entertainment videos available right now.
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="mt-16 border-t border-white/10 bg-[#060810] px-6 py-10 text-center">
        <h2 className="text-xl font-black">
          <span className="text-blue-500">WATCH</span>NEPAL
        </h2>

        <p className="mt-3 text-sm text-slate-500">
          Your Entertainment Destination.
        </p>

        <p className="mt-5 text-xs text-slate-600">
          © 2026 WatchNepal. All rights reserved.
        </p>
      </footer>
    </main>
  );
}
