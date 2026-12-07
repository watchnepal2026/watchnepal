
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Video = {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  video_url: string;
  category: string | null;
  created_at: string;
};

export default function EntertainmentPage() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function fetchVideos() {
      console.log("WatchNepal: Fetching entertainment videos...");

      setLoading(true);
      setErrorMessage("");

      const { data, error } = await supabase
        .from("Entertainment")
        .select("*")
        .order("created_at", { ascending: false });

      console.log("Supabase returned data:", data);
      console.log("Supabase returned error:", error);

      if (error) {
        setErrorMessage(error.message);
        setVideos([]);
      } else {
        setVideos(data || []);
      }

      setLoading(false);
    }

    fetchVideos();
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white sm:p-8">
      <h1 className="text-3xl font-black text-cyan-400">
        📺 WatchNepal Entertainment
      </h1>

      <p className="mt-4 text-slate-300">
        Enjoy shows, videos and original entertainment content.
      </p>

      {selectedVideo && (
        <section className="mt-8 rounded-2xl bg-slate-800 p-5">
          <h2 className="mb-4 text-2xl font-bold">
            {selectedVideo.title}
          </h2>

          <video
            key={selectedVideo.video_url}
            controls
            autoPlay
            className="w-full rounded-xl"
          >
            <source src={selectedVideo.video_url} />
            Your browser does not support video playback.
          </video>

          <p className="mt-4 text-slate-300">
            {selectedVideo.description}
          </p>

          <button
            onClick={() => setSelectedVideo(null)}
            className="mt-4 rounded-lg bg-red-600 px-5 py-2 font-semibold"
          >
            Close Video
          </button>
        </section>
      )}

      <section className="mt-8">
        <h2 className="mb-6 text-2xl font-bold">
          Featured Videos
        </h2>

        {loading ? (
          <p className="text-slate-400">Loading videos...</p>
        ) : errorMessage ? (
          <p className="rounded-lg bg-red-900 p-4 text-red-200">
            Supabase Error: {errorMessage}
          </p>
        ) : videos.length === 0 ? (
          <p className="text-slate-400">
            No videos available right now.
          </p>
        ) : (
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
                    className="h-52 w-full object-cover"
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

                  <button
                    onClick={() => setSelectedVideo(video)}
                    className="mt-4 rounded-lg bg-cyan-600 px-5 py-2 font-bold hover:bg-cyan-700"
                  >
                    ▶ Play Video
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <a
        href="/dashboard"
        className="mt-10 inline-block rounded-lg bg-blue-600 px-5 py-3 font-semibold"
      >
        Back to Dashboard
      </a>
    </main>
  );
}
