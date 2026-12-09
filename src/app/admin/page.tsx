
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

type Movie = {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  video_url: string | null;
  category: string | null;
  release_year: number | null;
};

export default function AdminPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [videoUrl, setVideoUrl] = useState("");

  const [movies, setMovies] = useState<Movie[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  async function fetchMovies() {
    const { data, error } = await supabase
      .from("Movies")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      alert(error.message);
      return;
    }

    setMovies(data || []);
  }

  function cancelEdit() {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setThumbnail("");
    setVideoUrl("");
  }

  function editMovie(movie: Movie) {
    setEditingId(movie.id);
    setTitle(movie.title || "");
    setDescription(movie.description || "");
    setThumbnail(movie.thumbnail_url || "");
    setVideoUrl(movie.video_url || "");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteMovie(id: string) {
    const confirmDelete = confirm(
      "Are you sure you want to delete this movie?"
    );

    if (!confirmDelete) return;

    const { data, error } = await supabase
      .from("Movies")
      .delete()
      .eq("id", id)
      .select();

    if (error) {
      alert(error.message);
      return;
    }

    if (!data || data.length === 0) {
      alert("Movie was not deleted. Please check permissions.");
      return;
    }

    alert("Movie deleted successfully!");

    if (editingId === id) {
      cancelEdit();
    }

    await fetchMovies();
  }

  async function addMovie(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);

    const movieData = {
      title,
      description,
      thumbnail_url: thumbnail,
      video_url: videoUrl,
      category: "Movie",
      release_year: new Date().getFullYear(),
    };

    let error;

    if (editingId) {
      const result = await supabase
        .from("Movies")
        .update(movieData)
        .eq("id", editingId);

      error = result.error;
    } else {
      const result = await supabase
        .from("Movies")
        .insert([movieData]);

      error = result.error;
    }

    setSaving(false);

    if (error) {
      alert(error.message);
      return;
    }

    alert(
      editingId
        ? "Movie updated successfully!"
        : "Movie added successfully!"
    );

    cancelEdit();
    await fetchMovies();
  }

  useEffect(() => {
    async function checkUser() {
      const { data } = await supabase.auth.getUser();

      if (!data.user) {
        router.replace("/auth");
        return;
      }

      const { data: admin, error: adminError } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (adminError || !admin) {
        router.replace("/dashboard");
        return;
      }

      setEmail(data.user.email ?? "");
      await fetchMovies();
      setLoading(false);
    }

    checkUser();
  }, [router]);

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 p-10 text-white">
        Loading Admin Panel...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 p-5 text-white sm:p-8">

      <h1 className="text-3xl font-black text-blue-400">
        WatchNepal Admin Panel
      </h1>

      <p className="mt-3 text-slate-300">
        Welcome, {email}
      </p>

      {/* ADD / EDIT MOVIE */}

      <div className="mt-10 rounded-2xl bg-slate-800 p-7">
        <h2 className="mb-6 text-2xl font-bold">
          {editingId ? "Edit Movie ✏️" : "Add New Movie 🎬"}
        </h2>

        <form onSubmit={addMovie} className="space-y-4">

          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Movie Title"
            className="w-full rounded-lg bg-slate-700 p-3 text-white"
          />

          <textarea
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Movie Description"
            className="w-full rounded-lg bg-slate-700 p-3 text-white"
          />

          <input
            value={thumbnail}
            onChange={(e) => setThumbnail(e.target.value)}
            placeholder="Thumbnail Image URL"
            className="w-full rounded-lg bg-slate-700 p-3 text-white"
          />

          <input
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="Video URL"
            className="w-full rounded-lg bg-slate-700 p-3 text-white"
          />

          <div className="flex flex-wrap gap-3">

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-6 py-3 font-bold text-white disabled:opacity-50"
            >
              {saving
                ? "Please wait..."
                : editingId
                ? "Update Movie"
                : "Add Movie"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="rounded-lg bg-gray-600 px-6 py-3 font-bold"
              >
                Cancel Edit
              </button>
            )}

          </div>
        </form>
      </div>

      {/* MANAGE MOVIES */}

      <section
        id="manage-movies"
        className="mt-10 scroll-mt-6 rounded-2xl bg-slate-800 p-7"
      >
        <h2 className="mb-6 text-2xl font-bold">
          Manage Movies 🎬
        </h2>

        <div className="space-y-4">

          {movies.map((movie) => (
            <div
              key={movie.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-700 p-4"
            >
              <div>
                <h3 className="font-bold">{movie.title}</h3>

                <p className="text-sm text-slate-300">
                  {movie.category} | {movie.release_year}
                </p>
              </div>

              <div className="flex gap-2">

                <button
                  onClick={() => editMovie(movie)}
                  className="rounded-lg bg-blue-600 px-4 py-2 font-semibold"
                >
                  Edit
                </button>

                <button
                  onClick={() => deleteMovie(movie.id)}
                  className="rounded-lg bg-red-600 px-4 py-2 font-semibold"
                >
                  Delete
                </button>

              </div>
            </div>
          ))}

          {movies.length === 0 && (
            <p className="text-slate-400">
              No movies added yet.
            </p>
          )}

        </div>
      </section>

      {/* PAYMENT MANAGEMENT */}

      <div className="mt-8 rounded-2xl border border-yellow-500/30 bg-slate-800 p-6">

        <h2 className="text-xl font-bold text-yellow-400">
          💳 Payment Management
        </h2>

        <p className="mt-2 text-slate-300">
          View payment requests and approve or reject subscriptions.
        </p>

        <a
          href="/admin/payments"
          className="mt-5 inline-block rounded-lg bg-yellow-600 px-6 py-3 font-bold text-white hover:bg-yellow-500"
        >
          Manage Payments →
        </a>

      </div>

      {/* ADMIN NAVIGATION CARDS */}

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

        <a
          href="#manage-movies"
          className="rounded-2xl bg-blue-700 p-7 transition hover:bg-blue-600"
        >
          <div className="text-4xl">🎬</div>

          <h2 className="mt-4 text-xl font-bold">
            Manage Movies
          </h2>

          <p className="mt-2 text-blue-100">
            Add and manage movie content.
          </p>
        </a>

        <a
          href="/admin/entertainment"
          className="rounded-2xl bg-cyan-700 p-7 transition hover:bg-cyan-600"
        >
          <div className="text-4xl">📺</div>

          <h2 className="mt-4 text-xl font-bold">
            Entertainment
          </h2>

          <p className="mt-2 text-cyan-100">
            Manage entertainment videos.
          </p>
        </a>

        <a
          href="/admin/cricket"
          className="rounded-2xl bg-purple-700 p-7 transition hover:bg-purple-600"
        >
          <div className="text-4xl">🏏</div>

          <h2 className="mt-4 text-xl font-bold">
            Live Cricket
          </h2>

          <p className="mt-2 text-purple-100">
            Manage authorized cricket coverage.
          </p>
        </a>

      </div>

      {/* BACK TO DASHBOARD */}

      <a
        href="/dashboard"
        className="mt-10 inline-block rounded-lg bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-700"
      >
        Back to Dashboard
      </a>

    </main>
  );
}
