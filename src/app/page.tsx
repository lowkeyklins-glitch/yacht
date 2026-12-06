"use client";

const experiences = [
  {
    name: "Luxury Yacht Rentals",
    description:
      "Discover Miami in style aboard our exclusive collection of luxury yachts.",
    image:
      "https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?w=1200",
    tag: "LUXURY ON THE WATER",
  },
  {
    name: "Jet Ski Rentals",
    description:
      "Feel the excitement of riding across the beautiful waters of Miami.",
    image:
      "https://images.unsplash.com/photo-1569263979104-865ab7cd8d13?w=1200",
    tag: "RIDE THE WAVES",
  },
  {
    name: "Adventure Tours",
    description:
      "Make unforgettable memories with exciting outdoor adventures.",
    image:
      "https://images.unsplash.com/photo-1551632811-561732d1e306?w=1200",
    tag: "BEYOND THE ORDINARY",
  },
];

const yachts = [
  {
    name: "45ft Silver Package",
    price: "$1,150",
    image:
      "https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?w=1000",
  },
  {
    name: "55ft Diamond Package",
    price: "$1,350",
    image:
      "https://images.unsplash.com/photo-1605281317010-fe5ffe798166?w=1000",
  },
  {
    name: "85ft Imperial Package",
    price: "$3,100",
    image:
      "https://images.unsplash.com/photo-1540946485063-a40da27545f8?w=1000",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#071827] text-white">

      {/* NAVIGATION */}
      <nav className="sticky top-0 z-50 bg-[#071827]/95 backdrop-blur border-b border-white/10 px-6 md:px-16 py-5 flex justify-between items-center">
        <a href="#home" className="text-2xl font-bold tracking-[.2em] text-[#d6b56d]">
          YACHT BAY
        </a>

        <div className="hidden md:flex gap-8 text-sm text-gray-300">
          <a href="#home" className="hover:text-[#d6b56d]">Home</a>
          <a href="#about" className="hover:text-[#d6b56d]">About</a>
          <a href="#contact" className="hover:text-[#d6b56d]">Contact</a>
        </div>

        <a
          href="/booking"
          className="bg-[#d6b56d] text-[#071827] px-5 py-3 text-xs md:text-sm font-bold hover:bg-white transition"
        >
          BOOK NOW
        </a>
      </nav>

      {/* HERO */}
      <section
        id="home"
        className="relative min-h-[650px] md:min-h-[750px] flex items-center px-6 md:px-16"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(4,18,31,.95), rgba(4,18,31,.35)), url('https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?w=2000')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="max-w-3xl py-24">
          <p className="text-[#d6b56d] tracking-[.35em] text-xs md:text-sm mb-6">
            MIAMI • LUXURY • ADVENTURE
          </p>

          <h1 className="text-5xl md:text-7xl font-bold leading-tight">
            Experience
            <span className="block text-[#d6b56d]">Miami in Luxury.</span>
          </h1>

          <p className="text-gray-300 mt-7 text-lg max-w-xl leading-8">
            From exclusive yacht escapes to thrilling water sports and
            unforgettable adventures, discover Miami your way with Yacht Bay.
          </p>

          <div className="flex flex-wrap gap-4 mt-10">
            <a
              href="/booking"
              className="bg-[#d6b56d] text-[#071827] px-8 py-4 font-bold hover:bg-white transition"
            >
              EXPLORE EXPERIENCES
            </a>
          </div>
        </div>
      </section>

      
      {/* ABOUT */}
      <section id="about" className="bg-[#102638] px-6 md:px-16 py-24 text-center">
        <p className="text-[#d6b56d] tracking-[.3em] text-sm">
          THE YACHT BAY EXPERIENCE
        </p>

        <h2 className="text-4xl md:text-5xl font-bold mt-5">
          Your Journey. Your Ocean. Your Luxury.
        </h2>

        <p className="max-w-3xl mx-auto text-gray-300 mt-7 leading-8">
          At Yacht Bay, we believe every experience should be extraordinary.
          Our goal is to bring together luxury, adventure and exceptional
          service to create memories that last a lifetime.
        </p>
      </section>

      {/* CALL TO ACTION */}
      <section id="contact" className="px-6 md:px-16 py-24 text-center">
        <p className="text-[#d6b56d] tracking-[.3em] text-sm">
          YOUR MIAMI EXPERIENCE AWAITS
        </p>

        <h2 className="text-4xl md:text-5xl font-bold mt-5">
          Ready for an Unforgettable Experience?
        </h2>

        <p className="text-gray-400 mt-5">
          Choose your adventure and let us take care of the rest.
        </p>

        <a
          href="/booking"
          className="inline-block mt-9 bg-[#d6b56d] text-[#071827] px-10 py-5 font-bold hover:bg-white transition"
        >
          BOOK YOUR EXPERIENCE
        </a>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 px-6 md:px-16 py-10">
        <div className="flex flex-col md:flex-row justify-between items-center gap-5">
          <h2 className="text-2xl font-bold tracking-[.2em] text-[#d6b56d]">
            YACHT BAY
          </h2>

          <p className="text-gray-500 text-sm text-center">
            Luxury Yacht Rentals • Jet Ski Rentals • Adventure Tours
          </p>

          <a
            href="/booking"
            className="text-[#d6b56d] text-sm font-bold hover:text-white"
          >
            BOOK NOW →
          </a>
        </div>

        <p className="text-center text-gray-500 text-xs mt-8">
          © {new Date().getFullYear()} Yacht Bay. All Rights Reserved.
        </p>
      </footer>

    </main>
  );
}