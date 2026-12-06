import { NextResponse } from "next/server";
import { supabaseAdmin } from "../../../../lib/supabase";

async function readPayPalResponse(response: Response) {
  const text = await response.text();

  try {
    return JSON.parse(text);
  } catch {
    console.error("PayPal returned a non-JSON response:", {
      status: response.status,
      response: text.slice(0, 500),
    });

    throw new Error(
      `PayPal returned an unexpected response. HTTP status: ${response.status}. Check your PayPal URL and credentials.`
    );
  }
}

async function getPayPalAccessToken() {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
  const baseUrl = process.env.PAYPAL_BASE_URL?.replace(/\/+$/, "");

 const missingVariables = [];

if (!clientId) missingVariables.push("PAYPAL_CLIENT_ID");
if (!clientSecret) missingVariables.push("PAYPAL_CLIENT_SECRET");
if (!baseUrl) missingVariables.push("PAYPAL_BASE_URL");

if (missingVariables.length > 0) {
  throw new Error(
    `Missing PayPal variables: ${missingVariables.join(", ")}`
  );
}
if (baseUrl !== "https://api-m.paypal.com") {
  throw new Error("Only PayPal Live API is allowed.");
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

  const data = await readPayPalResponse(response);

  if (!response.ok) {
    console.error("PayPal authentication failed:", data);
    throw new Error("PayPal authentication failed. Check your credentials.");
  }

  if (!data.access_token) {
    throw new Error("PayPal did not return an access token.");
  }

  return data.access_token as string;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const bookingId = body.bookingId;

    if (
      typeof bookingId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(bookingId)
    ) {
      return NextResponse.json(
        { error: "Invalid booking reference." },
        { status: 400 }
      );
    }

    const { data: booking, error: bookingError } = await supabaseAdmin
      .from("yacht_bookings")
      .select("id, deposit_amount, payment_status")
      .eq("id", bookingId)
      .single();

    if (bookingError || !booking) {
      console.error("Booking lookup failed:", bookingError);

      return NextResponse.json(
        { error: "Booking not found. Check the database booking record." },
        { status: 404 }
      );
    }

    if (booking.payment_status !== "pending") {
      return NextResponse.json(
        { error: "This booking is not awaiting payment." },
        { status: 400 }
      );
    }

    const deposit = Number(booking.deposit_amount);

    if (!Number.isFinite(deposit) || deposit <= 0) {
      return NextResponse.json(
        { error: "Invalid booking deposit amount." },
        { status: 400 }
      );
    }
const baseUrl = process.env.PAYPAL_BASE_URL?.replace(/\/+$/, "");

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  new URL(request.url).origin
).replace(/\/+$/, "");
   
    const accessToken = await getPayPalAccessToken();

    const response = await fetch(`${baseUrl}/v2/checkout/orders`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "PayPal-Request-Id": booking.id,
      },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [
          {
            reference_id: booking.id,
            custom_id: booking.id,
            description: "Yacht Bay 50% Booking Deposit",
            amount: {
              currency_code: "USD",
              value: deposit.toFixed(2),
            },
          },
        ],
        payment_source: {
          paypal: {
            experience_context: {
              brand_name: "Yacht Bay",
              user_action: "PAY_NOW",
              return_url: `${siteUrl}/booking/payment-success?bookingId=${booking.id}`,
              cancel_url: `${siteUrl}/booking/payment-cancelled?bookingId=${booking.id}`,
            },
          },
        },
      }),
      cache: "no-store",
    });

    const order = await readPayPalResponse(response);

    if (!response.ok) {
      console.error("PayPal order creation failed:", order);

      throw new Error(
        order.message || "PayPal could not create the payment order."
      );
    }

    const approvalUrl = order.links?.find(
      (link: { rel: string; href: string }) =>
        link.rel === "payer-action" || link.rel === "approve"
    )?.href;

    if (!approvalUrl || !order.id) {
      throw new Error("PayPal did not return a valid payment approval link.");
    }

    return NextResponse.json({
      success: true,
      orderId: order.id,
      approvalUrl,
    });

  } catch (error) {
    console.error("Yacht Bay PayPal error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not start PayPal payment.",
      },
      { status: 500 }
    );
  }
}
