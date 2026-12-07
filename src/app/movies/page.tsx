
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Movie = {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  category: string | null;
  release_year: number | null;
};

export default function MoviesPage() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchMovies() {
      const { data, error } = await supabase
        .from("movies")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Movies error:", error.message);
        setError("Movies load हुन सकेन।");
      } else {
        setMovies(data || []);
      }

      setLoading(false);
    }

    fetchMovies();
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto max-w-7xl">
        <Link href="/" className="text-cyan-400">
          ← Home
        </Link>

        <h1 className="mt-6 text-3xl font-bold">
          WatchNepal Movies
        </h1>

        {loading && <p className="mt-6">Loading movies...</p>}

        {error && <p className="mt-6 text-red-400">{error}</p>}

        {!loading && !error && movies.length === 0 && (
          <p className="mt-6 text-slate-400">
            No movies available yet.
          </p>
        )}

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {movies.map((movie) => (
            <Link
              href={`/movies/${movie.id}`}
              key={movie.id}
              className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900"
            >
              {movie.thumbnail_url && (
                <img
                  src={movie.thumbnail_url}
                  alt={movie.title}
                  className="h-52 w-full object-cover"
                />
              )}

              <div className="p-5">
                <h2 className="text-xl font-bold">
                  {movie.title}
                </h2>

                <p className="mt-2 text-sm text-slate-400">
                  {movie.description}
                </p>

                <p className="mt-3 text-sm text-cyan-400">
                  {movie.category} {movie.release_year}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
