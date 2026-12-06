"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

function PaymentCancelledContent() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId");

  return (
    <main className="min-h-screen bg-[#071827] flex items-center justify-center px-6 text-white">
      <div className="max-w-lg w-full text-center bg-[#102638] border border-white/10 rounded-2xl p-10">
        <div className="text-6xl mb-6">⚠️</div>

        <p className="text-[#d6b56d] tracking-widest text-sm mb-3">
          YACHT BAY
        </p>

        <h1 className="text-3xl font-bold mb-4">
          Payment Cancelled
        </h1>

        <p className="text-gray-300 mb-6">
          Your PayPal payment was cancelled. Your booking has not been marked as paid.
          You can return and try again whenever you're ready.
        </p>

        {bookingId && (
          <p className="text-gray-400 text-sm mb-6 break-all">
            Booking Reference: {bookingId}
          </p>
        )}

        <a
          href="/booking"
          className="inline-block w-full bg-[#d6b56d] text-[#071827] font-bold py-4 hover:bg-white transition"
        >
          RETURN TO BOOKING
        </a>

        <a
          href="/"
          className="block mt-5 text-gray-400 hover:text-white"
        >
          Return Home
        </a>
      </div>
    </main>
  );
}

export default function PaymentCancelledPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#071827] flex items-center justify-center text-white">
          Loading...
        </main>
      }
    >
      <PaymentCancelledContent />
    </Suspense>
  );
}
