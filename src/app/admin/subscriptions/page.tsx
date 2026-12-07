
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

type Subscription = {
  id: string;
  user_id: string;
  plan: string;
  status: string;
  starts_at: string | null;
  expires_at: string | null;
  created_at: string;
};

export default function AdminSubscriptionsPage() {
  const router = useRouter();

  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function checkAdmin() {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/auth");
      return false;
    }

    const { data: admin } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!admin) {
      router.replace("/dashboard");
      return false;
    }

    return true;
  }

  async function fetchSubscriptions() {
    setLoading(true);

    const allowed = await checkAdmin();

    if (!allowed) {
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("subscriptions")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      setSubscriptions(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  async function activateSubscription(id: string) {
    const startsAt = new Date();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    const { error } = await supabase
      .from("subscriptions")
      .update({
        plan: "monthly",
        status: "active",
        starts_at: startsAt.toISOString(),
        expires_at: expiresAt.toISOString(),
      })
      .eq("id", id);

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Subscription activated for 30 days.");
      fetchSubscriptions();
    }
  }

  async function expireSubscription(id: string) {
    const { error } = await supabase
      .from("subscriptions")
      .update({
        status: "inactive",
      })
      .eq("id", id);

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Subscription expired.");
      fetchSubscriptions();
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 p-10 text-white">
        Loading subscriptions...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto max-w-6xl">

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-blue-400">
              Subscription Management
            </h1>
            <p className="mt-2 text-slate-400">
              Manage WatchNepal monthly subscriptions.
            </p>
          </div>

          <button
            onClick={() => router.push("/admin")}
            className="rounded-lg bg-slate-700 px-5 py-3 font-bold"
          >
            Back to Admin
          </button>
        </div>

        {message && (
          <div className="mt-6 rounded-lg bg-slate-800 p-4 text-blue-300">
            {message}
          </div>
        )}

        <div className="mt-8 overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left">
            <thead className="bg-slate-800">
              <tr>
                <th className="p-4">User ID</th>
                <th className="p-4">Plan</th>
                <th className="p-4">Status</th>
                <th className="p-4">Expiry</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {subscriptions.map((sub) => (
                <tr key={sub.id} className="border-t border-slate-800">
                  <td className="p-4 text-xs">
                    {sub.user_id}
                  </td>

                  <td className="p-4">
                    {sub.plan}
                  </td>

                  <td className="p-4">
                    <span className={
                      sub.status === "active"
                        ? "font-bold text-green-400"
                        : "font-bold text-red-400"
                    }>
                      {sub.status}
                    </span>
                  </td>

                  <td className="p-4 text-sm">
                    {sub.expires_at
                      ? new Date(sub.expires_at).toLocaleDateString()
                      : "Not set"}
                  </td>

                  <td className="p-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => activateSubscription(sub.id)}
                        className="rounded-lg bg-green-700 px-3 py-2 text-sm font-bold"
                      >
                        Activate 30 Days
                      </button>

                      <button
                        onClick={() => expireSubscription(sub.id)}
                        className="rounded-lg bg-red-700 px-3 py-2 text-sm font-bold"
                      >
                        Expire
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {subscriptions.length === 0 && (
          <p className="mt-8 text-center text-slate-400">
            No subscription records found.
          </p>
        )}

      </div>
    </main>
  );
}
