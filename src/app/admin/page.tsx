
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function AdminPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [movies, setMovies] = useState<any[]>([]);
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

  function editMovie(movie: any) {
    setEditingId(movie.id);
    setTitle(movie.title || "");
    setDescription(movie.description || "");
    setThumbnail(movie.thumbnail_url || "");
    setVideoUrl(movie.video_url || "");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setTitle("");
    setDescription("");
    setThumbnail("");
    setVideoUrl("");
  }

  async function addMovie(e: React.FormEvent) {
    e.preventDefault();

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
      setLoading(false);

      await fetchMovies();
    }

    checkUser();
  }, [router]);

  if (loading) {
    return (
      <p className="p-10 text-white">
        Loading Admin Panel...
      </p>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 p-8 text-white">
      <h1 className="text-3xl font-black text-blue-400">
        WatchNepal Admin Panel
      </h1>

      <p className="mt-3 text-slate-300">
        Welcome, {email}
      </p>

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

          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-6 py-3 font-bold text-white"
          >
            {editingId ? "Update Movie" : "Add Movie"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              className="ml-3 rounded-lg bg-gray-600 px-6 py-3 font-bold"
            >
              Cancel Edit
            </button>
          )}
        </form>
      </div>

      <div className="mt-10 rounded-2xl bg-slate-800 p-7">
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
      </div>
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
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl bg-blue-700 p-7">
          <div className="text-4xl">🎬</div>
          <h2 className="mt-4 text-xl font-bold">
            Manage Movies
          </h2>
          <p className="mt-2 text-blue-100">
            Add and manage movie content.
          </p>
        </div>

        <div className="rounded-2xl bg-cyan-700 p-7">
          <div className="text-4xl">📺</div>
          <h2 className="mt-4 text-xl font-bold">
            Entertainment
          </h2>
          <p className="mt-2 text-cyan-100">
            Manage entertainment videos.
          </p>
        </div>

        <div className="rounded-2xl bg-purple-700 p-7">
          <div className="text-4xl">🏏</div>
          <h2 className="mt-4 text-xl font-bold">
            Live Cricket
          </h2>
          <p className="mt-2 text-purple-100">
            Manage authorized cricket coverage.
          </p>
        </div>
      </div>

      <a
        href="/dashboard"
        className="mt-10 inline-block rounded-lg bg-blue-600 px-5 py-3 font-semibold"
      >
        Back to Dashboard
      </a>
    </main>
  );
}
