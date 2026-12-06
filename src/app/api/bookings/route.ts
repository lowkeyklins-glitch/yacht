import { NextResponse } from "next/server";
import { supabaseAdmin } from "../../lib/supabase";

const packagePrices: Record<string, Record<string, number>> = {
  "Yacht Rentals": {
    "45ft - Silver Package": 1150,
    "55ft - Diamond Package": 1350,
    "55ft - Pink Package": 1550,
    "55ft - Platinum Package": 1700,
    "60ft - Sunset Elite Package": 1950,
    "70ft - Prestige Package": 2500,
    "75ft - Ultra Luxury": 2800,
    "85ft - Imperial Package": 3100,
  },
  "Jet Ski Rentals": {
    "Single Rider": 150,
    "Double Rider": 175,
    "Jet Ski Tour": 200,
  },
  "Adventure Tours": {
    "ATV Adventure Experience": 150,
    "Slingshot Rental Experience": 175,
    "Miami Beach Adventure": 350,
  },
};

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      customer_name,
      customer_email,
      customer_phone,
      service_category,
      package_name,
      booking_date,
      number_of_guests,
      activities,
      special_requests,
    } = body;

    if (
      !customer_name ||
      !customer_email ||
      !customer_phone ||
      !service_category ||
      !package_name ||
      !booking_date
    ) {
      return NextResponse.json(
        { error: "Please complete all required fields." },
        { status: 400 }
      );
    }

    const price = packagePrices[service_category]?.[package_name];

    if (!price) {
      return NextResponse.json(
        { error: "Invalid rental or package selected." },
        { status: 400 }
      );
    }

    const guests = Number(number_of_guests || 1);

    if (!Number.isInteger(guests) || guests < 1 || guests > 100) {
      return NextResponse.json(
        { error: "Please enter a valid number of guests." },
        { status: 400 }
      );
    }

    const total = price;
    const deposit = total * 0.5;
    const balance = total - deposit;

    const { data, error } = await supabaseAdmin
      .from("yacht_bookings")
      .insert({
        customer_name,
        customer_email,
        customer_phone,
        service_category,
        package_name,
        booking_date,
        number_of_guests: guests,
        activities: activities || null,
        special_requests: special_requests || null,
        total_price: total,
        deposit_amount: deposit,
        remaining_balance: balance,
        payment_status: "pending",
        booking_status: "pending",
      })
      .select("id")
      .single();

    if (error) {
      console.error("Yacht booking error:", error);
      return NextResponse.json(
        { error: "Could not save your booking. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      bookingId: data.id,
      total,
      deposit,
      balance,
    });
  } catch (error) {
    console.error("Booking API error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}