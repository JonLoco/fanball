"use client";

import Image from "next/image";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen w-full bg-[url('/images/recordcrowd.jpg')] bg-cover bg-center bg-no-repeat">

      {/* HERO */}
      <section className="w-full py-12 sm:py-20 px-4">
        <div className="mx-auto mt-6 sm:mt-10 max-w-xl bg-purple-900 backdrop-blur-sm p-6 sm:p-8 rounded-2xl shadow-xl">

          <Image
            src="/images/sftwo.png"
            alt="Superfans Logo"
            width={900}
            height={260}
            className="mx-auto w-64 sm:w-[500px] h-auto drop-shadow-xl"
            priority
          />

          <p className="mt-6 text-lg sm:text-xl text-white font-semibold leading-relaxed text-center">
            HOME OF THE LOYAL RUMBLE LEAGUE
          </p>

          <p className="mt-4 text-base sm:text-lg text-white leading-relaxed text-center">
            The best fans vs fans competition where <span className="font-bold">you</span> are the players.
            Earn XP for your club. Climb the leagues. Go for glory.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/signup"
              className="px-6 py-3 sm:px-8 sm:py-4 rounded-full bg-[#ffbf00] text-black font-semibold text-lg hover:opacity-90 transition"
            >
              Join Your Fan Team
            </Link>

            <Link
              href="/learn"
              className="px-6 py-3 sm:px-8 sm:py-4 rounded-full bg-[#ffbf00] text-black font-semibold text-lg hover:opacity-90 transition"
            >
              Learn More
            </Link>
          </div>

        </div>
      </section>

      {/* FEATURES */}
      <section className="py-12 sm:py-24 px-4 sm:px-6 max-w-6xl mx-auto grid gap-6 sm:gap-10 sm:grid-cols-3">

        <div className="p-6 rounded-xl bg-red-700 text-white shadow-card">
          <h3 className="text-xl sm:text-2xl font-semibold">Earn XP</h3>
          <p className="mt-3 text-red-100">
            Attend matches, complete challenges, and support your club to earn XP.
          </p>
        </div>

        <div className="p-6 rounded-xl bg-white text-neutral-900 shadow-card">
          <h3 className="text-xl sm:text-2xl font-semibold">Climb the Leagues</h3>
          <p className="mt-3 text-neutral-700">
            Your XP pushes your club up the national Loyal Rumble league system.
          </p>
        </div>

        <div className="p-6 rounded-xl bg-blue-700 text-white shadow-card">
          <h3 className="text-xl sm:text-2xl font-semibold">Represent Your Team</h3>
          <p className="mt-3 text-blue-100">
            Compete with fans nationwide and help your club reach the top.
          </p>
        </div>

      </section>

      {/* LEAGUE PREVIEW */}
      <section className="py-12 sm:py-20 px-4 sm:px-6 max-w-4xl mx-auto">
        <div className="bg-green-600 p-6 sm:p-8 rounded-2xl shadow-xl">

          <h2 className="text-2xl sm:text-3xl font-bold text-white text-center mb-6 sm:mb-8">
            Live League Preview
          </h2>

          {[
            { name: "Salford City Fans", xp: 12840 },
            { name: "Liverpool Fans", xp: 12010 },
            { name: "Arsenal Fans", xp: 11890 },
            { name: "Chelsea Fans", xp: 11200 },
            { name: "Newcastle Fans", xp: 10950 }
          ].map((team, index) => (
            <div
              key={team.name}
              className="flex items-center justify-between px-4 sm:px-5 py-3 sm:py-4 
                         odd:bg-white even:bg-blue-200 hover:bg-gray-200 transition"
            >
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center rounded-full bg-purple-200 text-black font-bold">
                  {index + 1}
                </span>
                <span className="font-semibold text-sm sm:text-base">{team.name}</span>
              </div>

              <span className="px-3 py-1 rounded-full bg-purple-200 text-black font-semibold text-sm sm:text-base">
                {team.xp} XP
              </span>
            </div>
          ))}

          <Link
            href="/dashboard"
            className="block text-center mt-4 text-white font-semibold hover:underline"
          >
            View full league →
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 sm:px-10 py-10 bg-yellow-300 text-center shadow-lg">
        <h2 className="text-3xl sm:text-4xl text-black font-bold mb-6">
          Ready to represent your club?
        </h2>
        <Link
          href="/signup"
          className="px-8 py-4 rounded-full bg-white text-black font-semibold text-xl shadow-lg hover:opacity-90 transition"
        >
          Get Started
        </Link>
      </section>

    </div>
  );
}
