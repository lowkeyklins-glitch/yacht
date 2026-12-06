"use client";

import { useState } from "react";

const GOLD = "#D6B56D";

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
      const paypalResponse = await fetch(
        "/api/bookings/paypal/create-order",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            bookingId: bookingResult.bookingId,
          }),
        }
      );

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
    <main className="min-h-screen bg-[#030912] text-white">

      {/* LUX-AURA HEADER */}
      <nav className="border-b border-[#D6B56D]/30 bg-[#030912] px-5 py-4 md:px-16">
        <a href="/" className="flex flex-col items-center w-fit mx-auto">
          <span className="text-3xl text-[#D6B56D] font-serif leading-none">
            ♕
          </span>

          <span className="text-xl md:text-2xl tracking-[.22em] text-[#D6B56D] font-serif">
            LUX-AURA
          </span>

          <span className="text-[8px] tracking-[.38em] text-gray-400">
            EXPERIENCES
          </span>
        </a>
      </nav>

      <section className="max-w-7xl mx-auto px-4 md:px-10 py-8 md:py-14">

        {/* EXPERIENCE CATEGORIES */}
        {!category && (
          <>
            <div className="text-center mb-9 md:mb-14">
              <p className="text-[#D6B56D] tracking-[.35em] text-xs md:text-sm">
                DISCOVER THE EXTRAORDINARY
              </p>

              <h2 className="font-serif text-3xl md:text-5xl mt-4">
                Luxury Experiences
              </h2>

              <p className="text-gray-400 mt-4 text-sm md:text-base">
                Explore our exclusive collection of luxury experiences.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 md:gap-7">
              {categories.map((item) => (
                <button
                  key={item.name}
                  onClick={() => {
                    setCategory(item.name as Category);
                    setSelected(null);
                    setBookingMessage("");
                  }}
                  className="group text-left bg-[#0B1728] border border-[#D6B56D]/30 hover:border-[#D6B56D] transition-all duration-300 overflow-hidden"
                >
                  <div className="h-36 sm:h-48 md:h-72 bg-[#102638]">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </div>

                  <div className="p-3 md:p-7">
                    <h3 className="font-serif text-base md:text-2xl text-white group-hover:text-[#D6B56D]">
                      {item.name}
                    </h3>

                    <p className="text-gray-400 text-xs md:text-sm mt-2 leading-relaxed">
                      {item.description}
                    </p>

                    <p className="text-[#D6B56D] mt-4 md:mt-6 text-xs md:text-sm tracking-wider font-semibold">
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
              className="text-[#D6B56D] text-sm mb-6 hover:text-white transition"
            >
              ← Back to experiences
            </button>

            <div className="mb-7 md:mb-10">
              <p className="text-[#D6B56D] text-xs tracking-[.3em] mb-3">
                LUX-AURA EXPERIENCES
              </p>

              <h2 className="font-serif italic text-3xl md:text-5xl">
                {category}
              </h2>

              <p className="text-gray-400 mt-3 text-sm md:text-base">
                Choose your preferred package.
              </p>
            </div>

            {/* LUXURY PACKAGE CARDS */}
            <div className="grid grid-cols-2 gap-3 md:gap-6">
              {packages[category].map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setSelected(item.id);
                    setBookingMessage("");
                  }}
                  className="group text-left bg-[#0B1728] border border-[#D6B56D]/30 hover:border-[#D6B56D] transition-all duration-300 overflow-hidden"
                >
                  <div className="h-36 sm:h-44 md:h-60 bg-[#102638] overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </div>

                  <div className="p-3 md:p-6">
                    <h3 className="font-serif italic text-base md:text-2xl leading-snug text-white group-hover:text-[#D6B56D]">
                      {item.name}
                    </h3>

                    <p className="text-gray-400 text-xs md:text-sm mt-2 md:mt-3">
                      {item.duration}
                    </p>

                    <p className="font-serif italic text-xl md:text-3xl text-[#D6B56D] mt-3 md:mt-5">
                      ${item.price.toLocaleString("en-US")}
                    </p>

                    <p className="text-[#D6B56D] text-xs md:text-sm mt-3 md:mt-5 tracking-wider font-semibold">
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
              className="text-[#D6B56D] text-sm mb-6 hover:text-white transition"
            >
              ← Back to packages
            </button>

            <p className="text-[#D6B56D] text-xs tracking-[.3em] mb-3">
              LUX-AURA EXPERIENCES
            </p>

            <h2 className="font-serif text-3xl md:text-5xl mb-3">
              Complete Your Booking
            </h2>

            <p className="text-gray-400 mb-8 text-sm md:text-base">
              {selectedPackage.name} · {selectedPackage.duration}
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 md:gap-8">

              <form
                onSubmit={handleBooking}
                className="lg:col-span-3 bg-[#0B1728] p-5 md:p-9 border border-[#D6B56D]/30 space-y-5"
              >
                <h3 className="font-serif text-2xl text-[#D6B56D]">
                  Your Details
                </h3>

                <div>
                  <label className="text-sm text-gray-300">Full Name</label>
                  <input
                    name="customer_name"
                    required
                    type="text"
                    placeholder="Your full name"
                    className="w-full h-12 mt-2 p-3 bg-[#030912] border border-white/20 focus:border-[#D6B56D] outline-none"
                  />
                </div>

                <div>
                  <label className="text-sm text-gray-300">Email Address</label>
                  <input
                    name="customer_email"
                    required
                    type="email"
                    placeholder="Your email"
                    className="w-full h-12 mt-2 p-3 bg-[#030912] border border-white/20 focus:border-[#D6B56D] outline-none"
                  />
                </div>

                <div>
                  <label className="text-sm text-gray-300">Phone Number</label>
                  <input
                    name="customer_phone"
                    required
                    type="tel"
                    placeholder="Your phone number"
                    className="w-full h-12 mt-2 p-3 bg-[#030912] border border-white/20 focus:border-[#D6B56D] outline-none"
                  />
                </div>

                <div>
                  <label className="text-sm text-gray-300">Booking Date</label>
                  <input
                    name="booking_date"
                    required
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    className="w-full h-12 mt-2 p-3 bg-[#030912] border border-white/20 focus:border-[#D6B56D] outline-none"
                  />
                </div>

                <div>
                  <label className="text-sm text-gray-300">
                    Number of Guests / Riders
                  </label>
                  <input
                    name="number_of_guests"
                    required
                    type="number"
                    min="1"
                    max="100"
                    defaultValue="1"
                    className="w-full h-12 mt-2 p-3 bg-[#030912] border border-white/20 focus:border-[#D6B56D] outline-none"
                  />
                </div>

                {selected === "miami" && (
                  <div>
                    <label className="text-sm text-gray-300">
                      Choose 2 or 3 activities (1 hour each)
                    </label>

                    <textarea
                      required
                      value={activities}
                      onChange={(e) => setActivities(e.target.value)}
                      placeholder="Enter your preferred activities"
                      rows={4}
                      className="w-full mt-2 p-4 bg-[#030912] border border-white/20 focus:border-[#D6B56D] outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="text-sm text-gray-300">Special Requests</label>

                  <textarea
                    name="special_requests"
                    rows={3}
                    placeholder="Optional requests"
                    className="w-full mt-2 p-4 bg-[#030912] border border-white/20 focus:border-[#D6B56D] outline-none"
                  />
                </div>

                {bookingMessage && (
                  <div className="p-4 border border-[#D6B56D]/50 text-[#D6B56D] break-words text-sm">
                    {bookingMessage}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#D6B56D] text-[#030912] py-4 font-bold tracking-wider hover:bg-white transition disabled:opacity-50"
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
              <div className="lg:col-span-2 bg-[#0B1728] p-6 md:p-7 border border-[#D6B56D]/50 h-fit">

                <p className="text-[#D6B56D] text-xs tracking-[.3em]">
                  YOUR SELECTION
                </p>

                <h3 className="font-serif text-2xl mt-4">
                  Booking Summary
                </h3>

                <div className="border-b border-[#D6B56D]/20 py-6 space-y-4">
                  <p>{category}</p>

                  <p className="font-serif text-lg">
                    {selectedPackage.name}
                  </p>

                  <p className="text-gray-400 text-sm">
                    {selectedPackage.duration}
                  </p>
                </div>

                <div className="py-6 space-y-4">

                  <div className="flex justify-between gap-3">
                    <span className="text-gray-400">Total Price</span>
                    <span>
                      ${selectedPackage.price.toLocaleString("en-US")}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-[#D6B56D] font-bold text-lg">
                    <span>50% Deposit</span>
                    <span>
                      ${(selectedPackage.price / 2).toLocaleString("en-US")}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-gray-400">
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
      <footer className="border-t border-[#D6B56D]/30 text-center py-8 bg-[#030912]">
        <p className="font-serif tracking-[.2em] text-[#D6B56D]">
          LUX-AURA
        </p>

        <p className="text-gray-500 text-[10px] tracking-[.3em] mt-2">
          EXPERIENCES
        </p>

        <p className="text-gray-500 text-xs mt-4">
          © {new Date().getFullYear()} LUX-AURA EXPERIENCES. All Rights Reserved.
        </p>
      </footer>

    </main>
  );
}
