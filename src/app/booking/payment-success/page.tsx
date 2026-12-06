"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId");
  const orderId = searchParams.get("token");

  const [message, setMessage] = useState("Verifying your payment...");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function capturePayment() {
      if (!bookingId || !orderId) {
        setMessage("Payment details are missing. Please contact support.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          "/api/bookings/paypal/capture-order",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ bookingId, orderId }),
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Payment verification failed.");
        }

        setMessage(
          "Your payment has been confirmed. Your booking is successful!"
        );
      } catch (error) {
        setMessage(
          error instanceof Error
            ? error.message
            : "We could not verify your payment. Please contact support."
        );
      } finally {
        setLoading(false);
      }
    }

    capturePayment();
  }, [bookingId, orderId]);

  return (
    <main className="min-h-screen bg-[#07111f] flex items-center justify-center px-6">
      <div className="max-w-lg w-full text-center bg-[#101e30] border border-white/10 rounded-2xl p-10">
        <div className="text-5xl mb-6">
          {loading ? "⏳" : message.includes("confirmed") ? "✅" : "⚠️"}
        </div>

        <h1 className="text-3xl font-bold text-white mb-4">
          {loading
            ? "Verifying Payment"
            : message.includes("confirmed")
              ? "Booking Confirmed"
              : "Payment Verification"}
        </h1>

        <p className="text-gray-300 mb-8">{message}</p>

        {!loading && (
          <a
            href="/"
            className="inline-block bg-yellow-500 hover:bg-yellow-400 text-black font-semibold px-8 py-3 rounded-lg"
          >
            Return Home
          </a>
        )}
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#07111f] flex items-center justify-center text-white">
          Loading payment details...
        </main>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
