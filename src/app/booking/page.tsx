"use client";

import { useState } from "react";

const categories = [
  {
    name: "Yacht Rentals",
    description: "Discover luxury yachts and unforgettable ocean experiences.",
    image: "/images/yacht-category.jpg",
  },
  {
    name: "Jet Ski Rentals",
    description: "Experience the excitement of riding across Miami waters.",
    image: "/images/jetski-category.jpg",
  },
  {
    name: "Adventure Tours",
    description: "Explore Miami through exciting outdoor adventures.",
    image: "/images/adventure-category.jpg",
  },
];

const packages = {
  "Yacht Rentals": [
    { id: "silver", name: "45ft - Silver Package", duration: "4 Hours", price: 1150, image: "/images/1.jpg" },
    { id: "diamond", name: "55ft - Diamond Package", duration: "4 Hours", price: 1350, image: "/images/2.jpg" },
    { id: "pink", name: "55ft - Pink Package", duration: "4 Hours", price: 1550, image: "/images/3.jpg" },
    { id: "platinum", name: "55ft - Platinum Package", duration: "4 Hours", price: 1700, image: "/images/4.jpg" },
    { id: "sunset", name: "60ft - Sunset Elite Package", duration: "4 Hours", price: 1950, image: "/images/6.jpg" },
    { id: "prestige", name: "70ft - Prestige Package", duration: "4 Hours", price: 2500, image: "/images/5.jpg" },
    { id: "ultra", name: "75ft - Ultra Luxury", duration: "4 Hours", price: 2800, image: "/images/7.jpg" },
    { id: "imperial", name: "85ft - Imperial Package", duration: "4 Hours", price: 3100, image: "/images/8.jpg" },
  ],

  "Jet Ski Rentals": [
    { id: "single", name: "Single Rider", duration: "1 Hour", price: 150, image: "/images/single (2).jpg" },
    { id: "double", name: "Double Rider", duration: "1 Hour", price: 175, image: "/images/double.jpg" },
    { id: "tour", name: "Jet Ski Tour", duration: "1 Hour", price: 200, image: "/images/tour.jpg" },
  ],

  "Adventure Tours": [
    { id: "atv", name: "ATV Adventure Experience", duration: "Adventure Experience", price: 150, image: "/images/atv.jpg" },
    { id: "slingshot", name: "Slingshot Rental Experience", duration: "Rental Experience", price: 175, image: "/images/slingshot (1).jpg" },
    { id: "miami", name: "Miami Beach Adventure", duration: "Pick 2 or 3 Activities (1 Hour Each)", price: 350, image: "/images/miami.jpg" },
  ],
};

type Category = keyof typeof packages;

async function readApiResponse(response: Response) {
  const text = await response.text();

  try {
    return JSON.parse(text);
  } catch {
    console.error("API returned a non-JSON response:", {
      status: response.status,
      response: text.slice(0, 300),
    });

    throw new Error(
      `Server returned an unexpected response (HTTP ${response.status}). Please check the API route.`
    );
  }
}

export default function BookingPage() {
  const [loading, setLoading] = useState(false);
  const [bookingMessage, setBookingMessage] = useState("");
  const [category, setCategory] = useState<Category | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [activities, setActivities] = useState("");

  const selectedPackage = category
    ? packages[category].find((item) => item.id === selected)
    : null;

  const goBack = () => {
    setBookingMessage("");

    if (selected) {
      setSelected(null);
      setActivities("");
    } else {
      setCategory(null);
    }
  };

  async function handleBooking(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setBookingMessage("");

    if (!category || !selectedPackage) {
      setBookingMessage("Please select a package first.");
      setLoading(false);
      return;
    }

    const formData = new FormData(e.currentTarget);

    const bookingData = {
      customer_name: formData.get("customer_name"),
      customer_email: formData.get("customer_email"),
      customer_phone: formData.get("customer_phone"),
      service_category: category,
      package_name: selectedPackage.name,
      booking_date: formData.get("booking_date"),
      number_of_guests: Number(formData.get("number_of_guests")),
      activities: activities,
      special_requests: formData.get("special_requests"),
    };

    try {
      // STEP 1: Save booking in Supabase
      const bookingResponse = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bookingData),
      });

      const bookingResult = await readApiResponse(bookingResponse);

      if (!bookingResponse.ok) {
        throw new Error(
          bookingResult.error || "Could not save your booking."
        );
      }

      if (!bookingResult.bookingId) {
        throw new Error(
          "Booking was submitted, but no booking reference was returned. Please contact us before submitting again."
        );
      }

      // STEP 2: Create PayPal order
      const paypalResponse = await fetch("/api/bookings/paypal/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          bookingId: bookingResult.bookingId,
        }),
      });

      const paypalResult = await readApiResponse(paypalResponse);

      if (!paypalResponse.ok) {
        throw new Error(
          `Your booking was saved, but PayPal could not start the payment. Reference: ${bookingResult.bookingId}. ${paypalResult.error || "Please contact us."}`
        );
      }

      if (!paypalResult.approvalUrl) {
        throw new Error(
          `Booking saved, but PayPal did not return a payment link. Reference: ${bookingResult.bookingId}.`
        );
      }

      // STEP 3: Redirect customer to PayPal
      window.location.assign(paypalResult.approvalUrl);

    } catch (error) {
      setBookingMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );

      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#061522] text-white">

      {/* LUX-AURA HEADER */}
      <nav className="px-5 md:px-16 py-5 border-b border-[#c9a45c]/30 bg-[#071827]">
        <h1 className="text-xl md:text-2xl font-serif tracking-[.25em] text-[#d6b56d] text-center">
          LUX-AURA
        </h1>
      </nav>

      <section className="max-w-7xl mx-auto px-4 md:px-10 py-8 md:py-14">

        {/* EXPERIENCE CATEGORIES */}
        {!category && (
          <>
            <div className="text-center mb-8 md:mb-12">
              <p className="text-[#d6b56d] tracking-[.3em] text-xs md:text-sm">
                LUXURY EXPERIENCES
              </p>

              <h2 className="text-3xl md:text-5xl font-serif text-[#e2c27d] mt-4">
                Choose Your Experience
              </h2>

              <p className="text-gray-400 mt-3 text-sm">
                Select a category to explore our exclusive rentals and adventures.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 md:gap-6">
              {categories.map((item) => (
                <button
                  key={item.name}
                  onClick={() => {
                    setCategory(item.name as Category);
                    setSelected(null);
                    setBookingMessage("");
                  }}
                  className="group text-left bg-[#102638] border border-[#c9a45c]/30 hover:border-[#e2c27d] transition overflow-hidden"
                >
                  <div className="h-36 sm:h-48 md:h-64 bg-[#173348]">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </div>

                  <div className="p-3 md:p-6">
                    <h3 className="text-base md:text-2xl font-serif text-[#e2c27d] group-hover:text-white">
                      {item.name}
                    </h3>

                    <p className="text-gray-400 text-xs md:text-sm mt-2">
                      {item.description}
                    </p>

                    <p className="text-[#d6b56d] mt-3 md:mt-6 text-xs md:text-sm font-semibold tracking-wider">
                      EXPLORE OPTIONS →
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}

        {/* PACKAGE SELECTION */}
        {category && !selectedPackage && (
          <>
            <button
              onClick={goBack}
              className="text-[#d6b56d] mb-5 hover:text-white transition text-sm"
            >
              ← Back to experiences
            </button>

            <h2 className="text-3xl md:text-4xl font-serif text-[#e2c27d] mb-2">
              {category}
            </h2>

            <p className="text-gray-400 mb-6 md:mb-8 text-sm italic">
              Choose your preferred package.
            </p>

            <div className="grid grid-cols-2 gap-3 md:gap-5">
              {packages[category].map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setSelected(item.id);
                    setBookingMessage("");
                  }}
                  className="text-left bg-[#102638] border border-[#c9a45c]/30 hover:border-[#e2c27d] transition overflow-hidden"
                >
                  <div className="h-36 sm:h-40 md:h-52 bg-[#173348]">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </div>

                  <div className="p-3 md:p-5">
                    <h3 className="font-serif font-bold text-base md:text-xl leading-snug text-white">
                      {item.name}
                    </h3>

                    <p className="text-gray-400 text-xs md:text-sm mt-2 italic">
                      {item.duration}
                    </p>

                    <p className="text-[#e2c27d] text-xl md:text-2xl font-serif font-bold mt-3 md:mt-4">
                      ${item.price.toLocaleString("en-US")}
                    </p>

                    <p className="text-[#d6b56d] text-xs md:text-sm mt-3 md:mt-4 font-semibold tracking-wide">
                      SELECT PACKAGE →
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}

        {/* BOOKING FORM */}
        {category && selectedPackage && (
          <>
            <button
              onClick={goBack}
              className="text-[#d6b56d] mb-6 hover:text-white transition text-sm"
            >
              ← Back to packages
            </button>

            <h2 className="text-3xl md:text-4xl font-serif text-[#e2c27d] mb-2">
              Complete Your Booking
            </h2>

            <p className="text-gray-400 mb-8">
              {selectedPackage.name} · {selectedPackage.duration}
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 md:gap-8">

              <form
                onSubmit={handleBooking}
                className="lg:col-span-3 bg-[#102638] p-5 md:p-9 border border-[#c9a45c]/30 space-y-5"
              >
                <h3 className="text-2xl font-serif text-[#e2c27d]">
                  Your Details
                </h3>

                <div>
                  <label className="text-sm text-[#d6b56d]">Full Name</label>
                  <input
                    name="customer_name"
                    required
                    type="text"
                    placeholder="Your full name"
                    className="w-full h-12 mt-2 p-3 bg-[#071827] border border-[#c9a45c]/30 focus:border-[#d6b56d] outline-none"
                  />
                </div>

                <div>
                  <label className="text-sm text-[#d6b56d]">Email Address</label>
                  <input
                    name="customer_email"
                    required
                    type="email"
                    placeholder="Your email"
                    className="w-full h-12 mt-2 p-3 bg-[#071827] border border-[#c9a45c]/30 focus:border-[#d6b56d] outline-none"
                  />
                </div>

                <div>
                  <label className="text-sm text-[#d6b56d]">Phone Number</label>
                  <input
                    name="customer_phone"
                    required
                    type="tel"
                    placeholder="Your phone number"
                    className="w-full h-12 mt-2 p-3 bg-[#071827] border border-[#c9a45c]/30 focus:border-[#d6b56d] outline-none"
                  />
                </div>

                <div>
                  <label className="text-sm text-[#d6b56d]">Booking Date</label>
                  <input
                    name="booking_date"
                    required
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    className="w-full h-12 mt-2 p-3 bg-[#071827] border border-[#c9a45c]/30 focus:border-[#d6b56d] outline-none"
                  />
                </div>

                <div>
                  <label className="text-sm text-[#d6b56d]">
                    Number of Guests / Riders
                  </label>
                  <input
                    name="number_of_guests"
                    required
                    type="number"
                    min="1"
                    max="100"
                    defaultValue="1"
                    className="w-full h-12 mt-2 p-3 bg-[#071827] border border-[#c9a45c]/30 focus:border-[#d6b56d] outline-none"
                  />
                </div>

                {selected === "miami" && (
                  <div>
                    <label className="text-sm text-[#d6b56d]">
                      Choose 2 or 3 activities (1 hour each)
                    </label>

                    <textarea
                      required
                      value={activities}
                      onChange={(e) => setActivities(e.target.value)}
                      placeholder="Enter your preferred activities"
                      rows={4}
                      className="w-full mt-2 p-4 bg-[#071827] border border-[#c9a45c]/30 focus:border-[#d6b56d] outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="text-sm text-[#d6b56d]">Special Requests</label>

                  <textarea
                    name="special_requests"
                    rows={3}
                    placeholder="Optional requests"
                    className="w-full mt-2 p-4 bg-[#071827] border border-[#c9a45c]/30 focus:border-[#d6b56d] outline-none"
                  />
                </div>

                {bookingMessage && (
                  <div className="p-4 border border-[#d6b56d]/50 text-[#e2c27d] break-words">
                    {bookingMessage}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#d6b56d] text-[#071827] py-4 font-bold tracking-wider hover:bg-[#f0d99d] transition disabled:opacity-50"
                >
                  {loading
                    ? "PREPARING YOUR PAYMENT..."
                    : "CONTINUE TO DEPOSIT"}
                </button>

                <p className="text-gray-400 text-xs text-center">
                  Your reservation will be saved before you proceed to PayPal.
                </p>
              </form>

              {/* BOOKING SUMMARY */}
              <div className="lg:col-span-2 bg-[#102638] p-6 md:p-7 border border-[#c9a45c]/40 h-fit">

                <p className="text-[#d6b56d] text-sm tracking-widest">
                  YOUR SELECTION
                </p>

                <h3 className="text-2xl font-serif text-[#e2c27d] mt-4">
                  Booking Summary
                </h3>

                <div className="border-b border-[#c9a45c]/30 py-6 space-y-4">
                  <p>{category}</p>

                  <p className="font-bold text-[#e2c27d]">
                    {selectedPackage.name}
                  </p>

                  <p className="text-gray-400">
                    {selectedPackage.duration}
                  </p>
                </div>

                <div className="py-6 space-y-4">

                  <div className="flex justify-between">
                    <span className="text-gray-400">Total Price</span>
                    <span>
                      ${selectedPackage.price.toLocaleString("en-US")}
                    </span>
                  </div>

                  <div className="flex justify-between text-[#e2c27d] font-bold text-lg">
                    <span>50% Deposit</span>
                    <span>
                      ${(selectedPackage.price / 2).toLocaleString("en-US")}
                    </span>
                  </div>

                  <div className="flex justify-between text-gray-400">
                    <span>Remaining Balance</span>
                    <span>
                      ${(selectedPackage.price / 2).toLocaleString("en-US")}
                    </span>
                  </div>

                </div>

              </div>
            </div>
          </>
        )}

      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#c9a45c]/30 text-center py-6 text-gray-500 text-sm">
        <span className="text-[#d6b56d] tracking-[.2em] font-serif">
          LUX-AURA
        </span>
        <p className="mt-2">
          © {new Date().getFullYear()} LUX-AURA. All Rights Reserved.
        </p>
      </footer>

    </main>
  );
}
