
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

type PaymentRequest = {
  id: string;
  user_id: string;
  payment_method: string;
  transaction_id: string;
  screenshot_path: string;
  status: string;
  created_at: string;
};

export default function AdminPaymentsPage() {
  const router = useRouter();

  const [requests, setRequests] = useState<PaymentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState("");

  async function fetchRequests() {
    const { data, error } = await supabase
      .from("payment_requests")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      alert("Payment requests error: " + error.message);
      return;
    }

    setRequests(data || []);
  }

  useEffect(() => {
    async function checkAdmin() {
      const { data } = await supabase.auth.getUser();

      if (!data.user) {
        router.replace("/auth");
        return;
      }

      const { data: admin, error } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (error || !admin) {
        router.replace("/dashboard");
        return;
      }

      setAdminEmail(data.user.email || "");
      await fetchRequests();
      setLoading(false);
    }

    checkAdmin();
  }, [router]);

  async function viewScreenshot(path: string) {
    const { data, error } = await supabase.storage
      .from("payment-screenshots")
      .createSignedUrl(path, 300);

    if (error || !data?.signedUrl) {
      alert("Could not open screenshot: " + (error?.message || "Unknown error"));
      return;
    }

    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  }

  async function approvePayment(request: PaymentRequest) {
    const confirmed = confirm(
      "Have you verified this payment in your eSewa/Khalti account? Approve this request and activate 30 days?"
    );

    if (!confirmed) return;

    setProcessingId(request.id);

    const now = new Date();
    const expiresAt = new Date(now);
    expiresAt.setDate(expiresAt.getDate() + 30);

    const { data: subscription, error: findError } = await supabase
      .from("subscriptions")
      .select("id")
      .eq("user_id", request.user_id)
      .maybeSingle();

    if (findError) {
      alert("Subscription lookup failed: " + findError.message);
      setProcessingId(null);
      return;
    }

    let subscriptionError;

    if (subscription) {
      const result = await supabase
        .from("subscriptions")
        .update({
          plan: "monthly",
          status: "active",
          starts_at: now.toISOString(),
          expires_at: expiresAt.toISOString(),
        })
        .eq("id", subscription.id);

      subscriptionError = result.error;
    } else {
      const result = await supabase
        .from("subscriptions")
        .insert({
          user_id: request.user_id,
          plan: "monthly",
          status: "active",
          starts_at: now.toISOString(),
          expires_at: expiresAt.toISOString(),
        });

      subscriptionError = result.error;
    }

    if (subscriptionError) {
      alert("Subscription activation failed: " + subscriptionError.message);
      setProcessingId(null);
      return;
    }

    const { error: paymentError } = await supabase
      .from("payment_requests")
      .update({ status: "approved" })
      .eq("id", request.id)
      .eq("status", "pending");

    if (paymentError) {
      alert(
        "Subscription activated, but payment status update failed: " +
          paymentError.message
      );
      setProcessingId(null);
      await fetchRequests();
      return;
    }

    alert("Payment approved! Subscription activated for 30 days.");

    setProcessingId(null);
    await fetchRequests();
  }

  async function rejectPayment(request: PaymentRequest) {
    const confirmed = confirm("Are you sure you want to reject this payment?");

    if (!confirmed) return;

    setProcessingId(request.id);

    const { error } = await supabase
      .from("payment_requests")
      .update({ status: "rejected" })
      .eq("id", request.id)
      .eq("status", "pending");

    if (error) {
      alert("Reject failed: " + error.message);
    } else {
      alert("Payment request rejected.");
    }

    setProcessingId(null);
    await fetchRequests();
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 p-10 text-white">
        Loading Payment Requests...
      </main>
    );
  }

  const pendingCount = requests.filter(
    (request) => request.status === "pending"
  ).length;

  return (
    <main className="min-h-screen bg-slate-950 p-5 text-white sm:p-8">
      <div className="mx-auto max-w-5xl">

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-blue-400">
              WatchNepal Payments
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              Admin: {adminEmail}
            </p>
          </div>

          <button
            onClick={() => router.push("/admin")}
            className="rounded-lg bg-slate-700 px-4 py-2 font-semibold"
          >
            Back to Admin
          </button>
        </div>

        <div className="mt-8 rounded-2xl border border-yellow-500/30 bg-yellow-500/10 p-6">
          <p className="text-sm text-yellow-300">Pending Requests</p>
          <h2 className="mt-2 text-4xl font-black">
            {pendingCount}
          </h2>
        </div>

        <div className="mt-8 flex items-center justify-between gap-3">
          <h2 className="text-2xl font-bold">
            Payment Requests
          </h2>

          <button
            onClick={fetchRequests}
            className="rounded-lg bg-blue-600 px-4 py-2 font-semibold"
          >
            Refresh
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {requests.map((request) => (
            <div
              key={request.id}
              className="rounded-2xl border border-white/10 bg-slate-900 p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-lg font-bold">
                    {request.payment_method}
                  </p>
                  <p className="mt-1 text-sm text-slate-400">
                    Rs. 50 / 30 Days
                  </p>
                </div>

                <span
                  className={`rounded-full px-4 py-2 text-sm font-bold ${
                    request.status === "pending"
                      ? "bg-yellow-500/15 text-yellow-400"
                      : request.status === "approved"
                      ? "bg-green-500/15 text-green-400"
                      : "bg-red-500/15 text-red-400"
                  }`}
                >
                  {request.status.toUpperCase()}
                </span>
              </div>

              <div className="mt-5 space-y-2 break-all text-sm text-slate-300">
                <p>
                  <strong>Transaction ID:</strong>{" "}
                  {request.transaction_id}
                </p>
                <p>
                  <strong>User ID:</strong> {request.user_id}
                </p>
                <p>
                  <strong>Submitted:</strong>{" "}
                  {new Date(request.created_at).toLocaleString()}
                </p>
              </div>

              <button
                onClick={() => viewScreenshot(request.screenshot_path)}
                className="mt-5 rounded-lg bg-slate-700 px-4 py-3 font-semibold hover:bg-slate-600"
              >
                View Payment Screenshot
              </button>

              {request.status === "pending" && (
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    disabled={processingId === request.id}
                    onClick={() => approvePayment(request)}
                    className="rounded-lg bg-green-600 px-6 py-3 font-bold disabled:opacity-50"
                  >
                    {processingId === request.id ? "Processing..." : "Approve"}
                  </button>

                  <button
                    disabled={processingId === request.id}
                    onClick={() => rejectPayment(request)}
                    className="rounded-lg bg-red-600 px-6 py-3 font-bold disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}

          {requests.length === 0 && (
            <div className="rounded-xl bg-slate-900 p-8 text-center text-slate-400">
              No payment requests found.
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
