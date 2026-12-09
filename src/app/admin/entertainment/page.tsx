
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

type Video = {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  video_url: string;
  category: string | null;
  created_at: string;
};

export default function AdminEntertainmentPage() {
  const router = useRouter();

  const [videos, setVideos] = useState<Video[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [category, setCategory] = useState("Entertainment");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    async function checkAdmin() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/auth");
        return;
      }

      const { data, error } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error || !data) {
        router.replace("/dashboard");
        return;
      }

      await fetchVideos();
      setLoading(false);
    }

    checkAdmin();
  }, [router]);

  async function fetchVideos() {
    const { data, error } = await supabase
      .from("Entertainment")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      setVideos(data || []);
    }
  }

  function resetForm() {
    setTitle("");
    setDescription("");
    setThumbnailUrl("");
    setVideoUrl("");
    setCategory("Entertainment");
    setEditingId(null);
  }

  function editVideo(video: Video) {
    setEditingId(video.id);
    setTitle(video.title);
    setDescription(video.description || "");
    setThumbnailUrl(video.thumbnail_url || "");
    setVideoUrl(video.video_url);
    setCategory(video.category || "Entertainment");
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveVideo(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setMessage("");

    const videoData = {
      title: title.trim(),
      description: description.trim() || null,
      thumbnail_url: thumbnailUrl.trim() || null,
      video_url: videoUrl.trim(),
      category: category.trim() || null,
    };

    const { error } = editingId
      ? await supabase
          .from("Entertainment")
          .update(videoData)
          .eq("id", editingId)
      : await supabase
          .from("Entertainment")
          .insert(videoData);

    if (error) {
      setMessage("Error: " + error.message);
    } else {
      setMessage(
        editingId
          ? "Video updated successfully!"
          : "Video added successfully!"
      );

      resetForm();
      await fetchVideos();
    }

    setSaving(false);
  }

  async function deleteVideo(id: string) {
    if (!confirm("Are you sure you want to delete this video?")) {
      return;
    }

    const { error } = await supabase
      .from("Entertainment")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage("Error: " + error.message);
    } else {
      if (editingId === id) {
        resetForm();
      }

      setMessage("Video deleted successfully!");
      await fetchVideos();
    }
  }

  if (loading) {
    return (
      <p className="min-h-screen bg-slate-950 p-8 text-white">
        Loading...
      </p>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white sm:p-8">
      <div className="mx-auto max-w-6xl">

        <h1 className="text-3xl font-black text-cyan-400">
          📺 Entertainment Admin Panel
        </h1>

        <form
          onSubmit={saveVideo}
          className="mt-8 max-w-2xl space-y-4 rounded-2xl bg-slate-800 p-6"
        >
          <h2 className="text-2xl font-bold">
            {editingId ? "Edit Video" : "Add New Video"}
          </h2>

          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Video Title"
            className="w-full rounded-lg bg-slate-700 p-3"
          />

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Video Description"
            rows={3}
            className="w-full rounded-lg bg-slate-700 p-3"
          />

          <input
            value={thumbnailUrl}
            onChange={(e) => setThumbnailUrl(e.target.value)}
            placeholder="Thumbnail Image URL"
            className="w-full rounded-lg bg-slate-700 p-3"
          />

          <input
            required
            type="url"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="Video URL"
            className="w-full rounded-lg bg-slate-700 p-3"
          />

          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Category"
            className="w-full rounded-lg bg-slate-700 p-3"
          />

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-cyan-600 px-6 py-3 font-bold disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingId
                ? "Update Video"
                : "Add Video"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg bg-slate-600 px-6 py-3 font-bold"
              >
                Cancel Edit
              </button>
            )}
          </div>

          {message && (
            <p className="text-sm text-cyan-300">{message}</p>
          )}
        </form>

        <section className="mt-10">
          <h2 className="mb-5 text-2xl font-bold">
            All Entertainment Videos ({videos.length})
          </h2>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {videos.map((video) => (
              <div
                key={video.id}
                className="overflow-hidden rounded-xl bg-slate-800"
              >
                {video.thumbnail_url && (
                  <img
                    src={video.thumbnail_url}
                    alt={video.title}
                    className="h-48 w-full object-cover"
                  />
                )}

                <div className="p-5">
                  <h3 className="text-xl font-bold">
                    {video.title}
                  </h3>

                  <p className="mt-2 text-sm text-slate-300">
                    {video.description}
                  </p>

                  <p className="mt-2 text-sm text-cyan-400">
                    {video.category}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      onClick={() => editVideo(video)}
                      className="rounded-lg bg-yellow-600 px-4 py-2 font-semibold"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => deleteVideo(video.id)}
                      className="rounded-lg bg-red-600 px-4 py-2 font-semibold"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {videos.length === 0 && (
              <p className="text-slate-400">
                No entertainment videos added yet.
              </p>
            )}
          </div>
        </section>

        <a
          href="/admin"
          className="mt-8 inline-block rounded-lg bg-blue-600 px-5 py-3 font-semibold"
        >
          Back to Admin Panel
        </a>

      </div>
    </main>
  );
}
