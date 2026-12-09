
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Match = {
  id: string;
  team1: string;
  team2: string;
  tournament: string | null;
  venue: string | null;
  match_date: string | null;
  status: string;
  stream_url: string | null;
};

export default function CricketPage() {
  const router = useRouter();

  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("All");

  async function fetchMatches() {
    setLoading(true);
    setError("");

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    if (!user) {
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
      setError(subscriptionError.message);
      setLoading(false);
      return;
    }

    if (!subscription) {
      router.replace("/subscribe");
      return;
    }

    const { data, error: matchError } = await supabase
      .from("Cricket_Matches")
      .select("*")
      .order("match_date", { ascending: true });

    if (matchError) {
      setError(matchError.message);
    } else {
      setMatches((data || []) as Match[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    fetchMatches();
  }, []);

  const filteredMatches =
    activeTab === "All"
      ? matches
      : matches.filter(
          (match) =>
            match.status?.toLowerCase() === activeTab.toLowerCase()
        );

  const liveMatches = matches.filter(
    (match) => match.status?.toLowerCase() === "live"
  );

  return (
    <main className="min-h-screen bg-slate-950 p-4 text-white sm:p-6">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-blue-400">
              🏏 WatchNepal Cricket
            </h1>

            <p className="mt-2 text-slate-400">
              Your home for cricket updates and match schedules.
            </p>
          </div>

          <button
            onClick={fetchMatches}
            disabled={loading}
            className="rounded-lg bg-blue-600 px-5 py-3 font-bold hover:bg-blue-700 disabled:opacity-50"
          >
            ↻ Refresh Matches
          </button>
        </div>

        {/* Live Cricket Streaming */}
        <section className="mt-8 rounded-2xl border border-red-900 bg-slate-900 p-4 sm:p-6">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 animate-pulse rounded-full bg-red-500"></span>

            <h2 className="text-xl font-bold text-red-400">
              LIVE CRICKET STREAMING
            </h2>
          </div>

          {loading ? (
            <p className="mt-5 text-slate-400">
              Loading live stream...
            </p>
          ) : liveMatches.length > 0 ? (
            <div className="mt-5 space-y-8">
              {liveMatches.map((match) => (
                <div key={match.id}>
                  <div className="mb-3">
                    <h3 className="text-xl font-black">
                      {match.team1} vs {match.team2}
                    </h3>

                    <p className="mt-1 text-sm text-slate-400">
                      {match.tournament || "Live Cricket Match"}
                    </p>
                  </div>

                  {match.stream_url?.trim() ? (
                    <div className="overflow-hidden rounded-xl border border-slate-700 bg-black">
                      <iframe
                        src={match.stream_url.trim()}
                        title={`${match.team1} vs ${match.team2} Live Cricket`}
                        className="aspect-video w-full"
                        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <div className="rounded-xl border border-slate-700 bg-slate-800 p-8 text-center">
                      <p className="text-lg font-bold text-yellow-400">
                        Stream Not Available
                      </p>

                      <p className="mt-2 text-sm text-slate-400">
                        Live streaming will be available soon.
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-xl bg-slate-800 p-8 text-center">
              <p className="text-lg font-bold text-slate-300">
                No Live Match Right Now
              </p>

              <p className="mt-2 text-sm text-slate-400">
                Please check upcoming matches.
              </p>
            </div>
          )}
        </section>

        {/* Live Match Information */}
        <section className="mt-8 rounded-2xl border border-red-900 bg-slate-900 p-6">
          <h2 className="text-xl font-bold text-red-400">
            🔴 Live Match Information
          </h2>

          <div className="mt-4">
            {liveMatches.length > 0 ? (
              liveMatches.map((match) => (
                <div
                  key={match.id}
                  className="mt-3 rounded-xl bg-slate-800 p-5"
                >
                  <p className="text-2xl font-black">
                    {match.team1} vs {match.team2}
                  </p>

                  <p className="mt-2 text-slate-300">
                    {match.tournament}
                  </p>

                  <p className="mt-1 text-sm text-slate-400">
                    {match.venue}
                  </p>

                  <p className="mt-3 font-bold text-red-400">
                    ● LIVE
                  </p>
                </div>
              ))
            ) : (
              <p className="mt-3 text-slate-400">
                No live match information available right now.
              </p>
            )}
          </div>
        </section>

        {/* Match Filters */}
        <div className="mt-8 flex flex-wrap gap-3">
          {["All", "Upcoming", "Live", "Completed"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-lg px-5 py-3 font-bold ${
                activeTab === tab
                  ? "bg-blue-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Match Listing */}
        <section className="mt-8">
          <h2 className="mb-5 text-2xl font-bold">
            {activeTab === "All" ? "All Matches" : `${activeTab} Matches`}
          </h2>

          {loading ? (
            <p className="text-slate-400">Loading matches...</p>
          ) : error ? (
            <div className="rounded-xl bg-red-950 p-5 text-red-300">
              {error}

              <button
                onClick={fetchMatches}
                className="ml-3 font-bold underline"
              >
                Try Again
              </button>
            </div>
          ) : filteredMatches.length === 0 ? (
            <div className="rounded-xl bg-slate-800 p-8 text-center">
              <p className="text-slate-400">
                No matches available in this section.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {filteredMatches.map((match) => (
                <div
                  key={match.id}
                  className="rounded-2xl border border-slate-700 bg-slate-800 p-6"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-blue-300">
                      {match.tournament || "Cricket Match"}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        match.status?.toLowerCase() === "live"
                          ? "bg-red-600 text-white"
                          : match.status?.toLowerCase() === "completed"
                          ? "bg-slate-600 text-white"
                          : "bg-green-900 text-green-300"
                      }`}
                    >
                      {match.status}
                    </span>
                  </div>

                  <h3 className="mt-5 text-2xl font-black">
                    {match.team1}
                  </h3>

                  <p className="my-2 text-sm font-bold text-blue-400">
                    VS
                  </p>

                  <h3 className="text-2xl font-black">
                    {match.team2}
                  </h3>

                  <div className="mt-5 border-t border-slate-700 pt-4">
                    <p className="text-sm text-slate-300">
                      📍 {match.venue || "Venue not announced"}
                    </p>

                    <p className="mt-2 text-sm text-slate-300">
                      📅{" "}
                      {match.match_date
                        ? new Date(match.match_date).toLocaleString()
                        : "Date not announced"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Back to Dashboard */}
        <a
          href="/dashboard"
          className="mt-10 inline-block rounded-lg bg-blue-600 px-5 py-3 font-bold"
        >
          ← Back to Dashboard
        </a>

      </div>
    </main>
  );
}
