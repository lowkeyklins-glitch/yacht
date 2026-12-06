import { NextResponse } from "next/server";
import { supabaseAdmin } from "../../../../lib/supabase";

async function getPayPalAccessToken() {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
  const baseUrl = process.env.PAYPAL_BASE_URL?.replace(/\/+$/, "");

  if (
    !clientId ||
    !clientSecret ||
    baseUrl !== "https://api-m.paypal.com"
  ) {
    throw new Error("PayPal Live configuration is missing or invalid.");
  }

  const credentials = Buffer.from(
    `${clientId}:${clientSecret}`
  ).toString("base64");

  const response = await fetch(`${baseUrl}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error("PayPal authentication failed.");
  }

  return data.access_token as string;
}

export async function POST(request: Request) {
  try {
    const { orderId, bookingId } = await request.json();

    if (
      typeof orderId !== "string" ||
      typeof bookingId !== "string"
    ) {
      return NextResponse.json(
        { error: "Missing payment information." },
        { status: 400 }
      );
    }

    const { data: booking, error } = await supabaseAdmin
      .from("yacht_bookings")
      .select("id, payment_status, deposit_amount")
      .eq("id", bookingId)
      .single();

    if (error || !booking) {
      return NextResponse.json(
        { error: "Booking not found." },
        { status: 404 }
      );
    }

    if (booking.payment_status !== "pending") {
      return NextResponse.json(
        { error: "Booking is not awaiting payment." },
        { status: 400 }
      );
    }

    const accessToken = await getPayPalAccessToken();
    const baseUrl = process.env.PAYPAL_BASE_URL!.replace(/\/+$/, "");

    const response = await fetch(
      `${baseUrl}/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
        cache: "no-store",
      }
    );

    const capture = await response.json();

    if (!response.ok || capture.status !== "COMPLETED") {
      console.error("PayPal capture failed:", capture);

      throw new Error("PayPal payment was not completed.");
    }

    const purchaseUnit = capture.purchase_units?.[0];
    const payment = purchaseUnit?.payments?.captures?.[0];

    if (
      purchaseUnit?.custom_id !== bookingId ||
      payment?.status !== "COMPLETED" ||
      payment?.amount?.currency_code !== "USD" ||
      Number(payment?.amount?.value) !== Number(booking.deposit_amount)
    ) {
      throw new Error("Payment verification failed.");
    }

    const { error: updateError } = await supabaseAdmin
      .from("yacht_bookings")
      .update({
        payment_status: "paid",
      })
      .eq("id", bookingId)
      .eq("payment_status", "pending");

    if (updateError) {
      console.error("Supabase payment update failed:", updateError);
      throw new Error("Payment received but booking update failed.");
    }

    return NextResponse.json({
      success: true,
      message: "Payment successfully verified.",
      bookingId,
      captureId: payment.id,
    });

  } catch (error) {
    console.error("Payment capture error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Payment capture failed.",
      },
      { status: 500 }
    );
  }
}