
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function SubscribePage() {
  const router = useRouter();

  const [userId, setUserId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("eSewa");
  const [transactionId, setTransactionId] = useState("");
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function checkUser() {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        router.replace("/auth");
        return;
      }

      setUserId(data.user.id);
      setLoading(false);
    }

    checkUser();
  }, [router]);

  async function submitPayment(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setMessage("");
    setSuccess(false);

    if (!transactionId.trim()) {
      setMessage("Please enter your Transaction ID.");
      return;
    }

    if (!screenshot) {
      setMessage("Please upload your payment screenshot.");
      return;
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(screenshot.type)) {
      setMessage("Only JPG, PNG and WebP images are allowed.");
      return;
    }

    if (screenshot.size > 5 * 1024 * 1024) {
      setMessage("Screenshot must be smaller than 5 MB.");
      return;
    }

    setSubmitting(true);

    const safeName = screenshot.name.replace(/[^a-zA-Z0-9.-]/g, "_");
    const filePath = `${userId}/${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from("payment-screenshots")
      .upload(filePath, screenshot, {
        contentType: screenshot.type,
        upsert: false,
      });

    if (uploadError) {
      setMessage("Screenshot upload failed: " + uploadError.message);
      setSubmitting(false);
      return;
    }

    const { error: insertError } = await supabase
      .from("payment_requests")
      .insert({
        user_id: userId,
        payment_method: paymentMethod,
        transaction_id: transactionId.trim(),
        screenshot_path: filePath,
      });

    if (insertError) {
      await supabase.storage
        .from("payment-screenshots")
        .remove([filePath]);

      setMessage("Payment request failed: " + insertError.message);
      setSubmitting(false);
      return;
    }

    setSuccess(true);
    setMessage("Payment submitted successfully! Please wait for admin verification.");
    setTransactionId("");
    setScreenshot(null);

    const fileInput = document.getElementById(
      "payment-screenshot"
    ) as HTMLInputElement | null;

    if (fileInput) fileInput.value = "";

    setSubmitting(false);
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        Loading...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080b14] px-5 py-10 text-white">
      <div className="mx-auto max-w-xl">

        <div className="mb-8 text-center">
          <h1 className="text-3xl font-black">
            <span className="text-blue-500">WATCH</span>NEPAL
          </h1>
          <p className="mt-3 text-slate-400">
            Subscribe and enjoy premium entertainment.
          </p>
        </div>

        <div className="rounded-2xl border border-blue-500/30 bg-[#111827] p-7 shadow-xl">

          <div className="text-center">
            <p className="text-sm text-slate-400">
              Monthly Subscription
            </p>
            <h2 className="mt-2 text-5xl font-black">
              Rs. 50
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Valid for 30 Days
            </p>
          </div>

          <div className="my-7 space-y-3 text-sm text-slate-300">
            <p>✓ Movies and Entertainment</p>
            <p>✓ Cricket Updates</p>
            <p>✓ Premium Content Access</p>
          </div>

          <div className="border-t border-white/10 pt-6">
            <h2 className="text-xl font-bold">
              1. Choose Payment Method
            </h2>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod("eSewa")}
                className={`rounded-xl border p-4 font-bold transition ${
                  paymentMethod === "eSewa"
                    ? "border-green-500 bg-green-500/15 text-green-400"
                    : "border-white/10 bg-slate-900 text-slate-300"
                }`}
              >
                eSewa
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("Khalti")}
                className={`rounded-xl border p-4 font-bold transition ${
                  paymentMethod === "Khalti"
                    ? "border-purple-500 bg-purple-500/15 text-purple-400"
                    : "border-white/10 bg-slate-900 text-slate-300"
                }`}
              >
                Khalti
              </button>
            </div>

            <div className="mt-5 rounded-xl bg-slate-900 p-5">
              <p className="text-sm text-slate-400">
                Send Rs. 50 to this {paymentMethod} number:
              </p>

              <p className="mt-2 text-2xl font-black tracking-wider text-white">
                9817071263
              </p>

              <p className="mt-2 text-xs text-slate-400">
                Please verify the recipient name in your payment app before sending.
              </p>
            </div>
          </div>

          <form onSubmit={submitPayment} className="mt-8 space-y-5">

            <h2 className="text-xl font-bold">
              2. Submit Payment Details
            </h2>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-300">
                Transaction ID
              </label>

              <input
                type="text"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="Enter your transaction ID"
                required
                className="w-full rounded-xl border border-white/10 bg-slate-900 p-4 text-white outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-300">
                Payment Screenshot
              </label>

              <input
                id="payment-screenshot"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                required
                onChange={(e) =>
                  setScreenshot(e.target.files?.[0] || null)
                }
                className="w-full rounded-xl border border-white/10 bg-slate-900 p-3 text-sm text-slate-300 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:font-semibold file:text-white"
              />

              <p className="mt-2 text-xs text-slate-500">
                JPG, PNG or WebP. Maximum size 5 MB.
              </p>
            </div>

            {message && (
              <div
                className={`rounded-xl p-4 text-sm ${
                  success
                    ? "bg-green-500/10 text-green-400"
                    : "bg-red-500/10 text-red-400"
                }`}
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-blue-600 px-5 py-4 font-bold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Submitting..." : "Submit Payment"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs leading-6 text-slate-500">
            Your subscription will be activated only after admin verifies your payment.
          </p>
        </div>

        <button
          onClick={() => router.push("/dashboard")}
          className="mt-6 w-full text-center text-sm text-slate-400 hover:text-white"
        >
          ← Back to Dashboard
        </button>

      </div>
    </main>
  );
}
