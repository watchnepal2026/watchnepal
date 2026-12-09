
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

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

export default function AdminCricketPage() {
  const router = useRouter();

  const [matches, setMatches] = useState<Match[]>([]);
  const [team1, setTeam1] = useState("");
  const [team2, setTeam2] = useState("");
  const [tournament, setTournament] = useState("");
  const [venue, setVenue] = useState("");
  const [matchDate, setMatchDate] = useState("");
  const [status, setStatus] = useState("Upcoming");
  const [streamUrl, setStreamUrl] = useState("");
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

      await fetchMatches();
      setLoading(false);
    }

    checkAdmin();
  }, [router]);

  async function fetchMatches() {
    const { data, error } = await supabase
      .from("Cricket_Matches")
      .select("*")
      .order("match_date", { ascending: true });

    if (error) {
      setMessage(error.message);
    } else {
      setMatches(data || []);
    }
  }

  function resetForm() {
    setTeam1("");
    setTeam2("");
    setTournament("");
    setVenue("");
    setMatchDate("");
    setStatus("Upcoming");
    setStreamUrl("");
    setEditingId(null);
  }

  function editMatch(match: Match) {
    setEditingId(match.id);
    setTeam1(match.team1);
    setTeam2(match.team2);
    setTournament(match.tournament || "");
    setVenue(match.venue || "");
    setStreamUrl(match.stream_url || "");

    setMatchDate(
      match.match_date
        ? new Date(
            new Date(match.match_date).getTime() -
              new Date(match.match_date).getTimezoneOffset() * 60000
          )
            .toISOString()
            .slice(0, 16)
        : ""
    );

    setStatus(match.status || "Upcoming");
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveMatch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const matchData = {
      team1,
      team2,
      tournament,
      venue,
      match_date: matchDate
        ? new Date(matchDate).toISOString()
        : null,
      status,
      stream_url: streamUrl.trim() || null,
    };

    const { error } = editingId
      ? await supabase
          .from("Cricket_Matches")
          .update(matchData)
          .eq("id", editingId)
      : await supabase
          .from("Cricket_Matches")
          .insert(matchData);

    if (error) {
      setMessage(error.message);
    } else {
      setMessage(
        editingId
          ? "Match updated successfully!"
          : "Match added successfully!"
      );

      resetForm();
      await fetchMatches();
    }

    setSaving(false);
  }

  async function deleteMatch(id: string) {
    if (!confirm("Are you sure you want to delete this match?")) {
      return;
    }

    const { error } = await supabase
      .from("Cricket_Matches")
      .delete()
      .eq("id", id);

    if (error) {
      setMessage(error.message);
    } else {
      if (editingId === id) resetForm();

      setMessage("Match deleted successfully!");
      await fetchMatches();
    }
  }

  if (loading) {
    return <p className="p-8 text-white">Loading...</p>;
  }

  return (
    <main className="min-h-screen bg-slate-950 p-4 text-white sm:p-6">
      <div className="mx-auto max-w-6xl">

        <h1 className="text-3xl font-black text-blue-400">
          🏏 Cricket Admin Panel
        </h1>

        <form
          onSubmit={saveMatch}
          className="mt-8 max-w-2xl space-y-4 rounded-2xl bg-slate-800 p-6"
        >
          <h2 className="text-2xl font-bold">
            {editingId ? "Edit Match" : "Add New Match"}
          </h2>

          <input
            required
            value={team1}
            onChange={(e) => setTeam1(e.target.value)}
            placeholder="Team 1"
            className="w-full rounded-lg bg-slate-700 p-3"
          />

          <input
            required
            value={team2}
            onChange={(e) => setTeam2(e.target.value)}
            placeholder="Team 2"
            className="w-full rounded-lg bg-slate-700 p-3"
          />

          <input
            value={tournament}
            onChange={(e) => setTournament(e.target.value)}
            placeholder="Tournament"
            className="w-full rounded-lg bg-slate-700 p-3"
          />

          <input
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            placeholder="Venue"
            className="w-full rounded-lg bg-slate-700 p-3"
          />

          <label className="block text-sm text-slate-300">
            Match Date and Time
          </label>

          <input
            type="datetime-local"
            value={matchDate}
            onChange={(e) => setMatchDate(e.target.value)}
            className="w-full rounded-lg bg-slate-700 p-3"
          />

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-lg bg-slate-700 p-3"
          >
            <option value="Upcoming">Upcoming</option>
            <option value="Live">Live</option>
            <option value="Completed">Completed</option>
          </select>

          <div>
            <label className="mb-2 block font-semibold text-green-400">
              📺 Live Streaming URL
            </label>

            <input
              type="url"
              value={streamUrl}
              onChange={(e) => setStreamUrl(e.target.value)}
              placeholder="Paste authorized streaming URL here"
              className="w-full rounded-lg border border-green-700 bg-slate-700 p-3"
            />

            <p className="mt-2 text-xs text-slate-400">
              Enter the authorized streaming page or embed URL for this match.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-6 py-3 font-bold disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingId
                ? "Update Match"
                : "Add Match"}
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
            All Matches
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            {matches.map((match) => (
              <div
                key={match.id}
                className="rounded-xl bg-slate-800 p-5"
              >
                <h3 className="text-xl font-bold">
                  {match.team1} vs {match.team2}
                </h3>

                <p className="mt-2 text-slate-300">
                  {match.tournament}
                </p>

                <p className="text-sm text-slate-400">
                  {match.venue}
                </p>

                <p className="mt-2 text-sm text-blue-300">
                  {match.match_date
                    ? new Date(match.match_date).toLocaleString()
                    : "Date not set"}
                </p>

                <p className="mt-2">{match.status}</p>

                <p className="mt-3 break-all text-sm text-green-400">
                  {match.stream_url
                    ? `Streaming URL: ${match.stream_url}`
                    : "No streaming URL added"}
                </p>

                <div className="mt-4 flex gap-3">
                  <button
                    onClick={() => editMatch(match)}
                    className="rounded-lg bg-yellow-600 px-4 py-2 font-semibold"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => deleteMatch(match.id)}
                    className="rounded-lg bg-red-600 px-4 py-2 font-semibold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}

            {matches.length === 0 && (
              <p className="text-slate-400">
                No matches added yet.
              </p>
            )}
          </div>
        </section>

        <a
          href="/dashboard"
          className="mt-8 inline-block rounded-lg bg-slate-700 px-5 py-3"
        >
          Back to Dashboard
        </a>

      </div>
    </main>
  );
}
