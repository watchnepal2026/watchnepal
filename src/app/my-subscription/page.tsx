
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Subscription = {
  plan: string;
  status: string;
  starts_at: string | null;
  expires_at: string | null;
};

type Payment = {
  id: string;
  payment_method: string;
  transaction_id: string;
  status: string;
  created_at: string;
};

export default function MySubscriptionPage() {
  const router = useRouter();

  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const { data: authData } = await supabase.auth.getUser();

      if (!authData.user) {
        router.replace("/auth");
        return;
      }

      const { data: subData, error: subError } = await supabase
        .from("subscriptions")
        .select("plan, status, starts_at, expires_at")
        .eq("user_id", authData.user.id)
        .maybeSingle();

      if (subError) {
        alert("Subscription error: " + subError.message);
      } else {
        setSubscription(subData);
      }

      const { data: paymentData, error: paymentError } = await supabase
        .from("payment_requests")
        .select("id, payment_method, transaction_id, status, created_at")
        .eq("user_id", authData.user.id)
        .order("created_at", { ascending: false });

      if (paymentError) {
        alert("Payment history error: " + paymentError.message);
      } else {
        setPayments(paymentData || []);
      }

      setLoading(false);
    }

    loadData();
  }, [router]);

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 p-10 text-white">
        Loading Subscription...
      </main>
    );
  }

  const expiryDate = subscription?.expires_at
    ? new Date(subscription.expires_at)
    : null;

  const now = new Date();

  const isActive =
    subscription?.status === "active" &&
    expiryDate !== null &&
    expiryDate.getTime() > now.getTime();

  const remainingDays = isActive && expiryDate
    ? Math.ceil(
        (expiryDate.getTime() - now.getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : 0;

  function formatDate(date: string | null) {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-white">
      <div className="mx-auto max-w-3xl">

        <h1 className="text-3xl font-black text-blue-400">
          My Subscription
        </h1>

        <p className="mt-2 text-slate-400">
          Manage your WatchNepal membership.
        </p>

        <div className="mt-8 rounded-2xl border border-white/10 bg-slate-900 p-7">

          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-bold">
              Monthly Plan
            </h2>

            <span
              className={`rounded-full px-4 py-2 text-sm font-bold ${
                isActive
                  ? "bg-green-500/15 text-green-400"
                  : "bg-red-500/15 text-red-400"
              }`}
            >
              {isActive ? "ACTIVE" : "INACTIVE / EXPIRED"}
            </span>
          </div>

          <h3 className="mt-6 text-4xl font-black">
            Rs. 50
          </h3>

          <p className="mt-1 text-sm text-slate-400">
            30 Days Membership
          </p>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">

            <div className="rounded-xl bg-slate-800 p-5">
              <p className="text-sm text-slate-400">
                Subscription Started
              </p>
              <p className="mt-2 font-bold">
                {formatDate(subscription?.starts_at || null)}
              </p>
            </div>

            <div className="rounded-xl bg-slate-800 p-5">
              <p className="text-sm text-slate-400">
                Expiry Date
              </p>
              <p className="mt-2 font-bold">
                {formatDate(subscription?.expires_at || null)}
              </p>
            </div>

          </div>

          <div className="mt-6 rounded-xl bg-blue-600/10 p-5">
            <p className="text-sm text-blue-300">
              Remaining Subscription
            </p>
            <p className="mt-2 text-3xl font-black text-blue-400">
              {remainingDays} Days
            </p>
          </div>

          {!isActive && (
            <button
              onClick={() => router.push("/subscribe")}
              className="mt-6 w-full rounded-lg bg-blue-600 p-4 font-bold hover:bg-blue-500"
            >
              Renew Subscription
            </button>
          )}

        </div>

        <div className="mt-10 rounded-2xl bg-slate-900 p-7">

          <h2 className="text-2xl font-bold">
            Payment History
          </h2>

          <div className="mt-6 space-y-4">

            {payments.map((payment) => (
              <div
                key={payment.id}
                className="rounded-xl bg-slate-800 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-bold">
                    {payment.payment_method}
                  </p>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      payment.status === "approved"
                        ? "bg-green-500/15 text-green-400"
                        : payment.status === "pending"
                        ? "bg-yellow-500/15 text-yellow-400"
                        : "bg-red-500/15 text-red-400"
                    }`}
                  >
                    {payment.status.toUpperCase()}
                  </span>
                </div>

                <p className="mt-3 break-all text-sm text-slate-300">
                  Transaction ID: {payment.transaction_id}
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  {formatDate(payment.created_at)}
                </p>
              </div>
            ))}

            {payments.length === 0 && (
              <p className="text-slate-400">
                No payment history found.
              </p>
            )}

          </div>
        </div>

        <button
          onClick={() => router.push("/dashboard")}
          className="mt-8 rounded-lg bg-slate-700 px-6 py-3 font-semibold hover:bg-slate-600"
        >
          ← Back to Dashboard
        </button>

      </div>
    </main>
  );
}
