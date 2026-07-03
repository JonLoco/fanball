"use client";

import Image from "next/image";
import LeagueCarousel from "../../../components/home/LeagueCarousel";
import type { Database } from "@/lib/database.types";


type Account = Database["public"]["Tables"]["accounts"]["Row"];
type Team = Database["public"]["Tables"]["teams"]["Row"];

interface ClientDashboardProps {
  account: Account;
  team: Team;
  user: any; // ⭐ Added user to props
}

export default function ClientDashboard({ account, team, user }: ClientDashboardProps) {
  return (
    <main
      className="relative min-h-screen w-full flex flex-col items-center px-6 bg-cover bg-center"
      style={{ backgroundImage: "url('/images/pitch2.jpg')" }}
    >

      <div className="absolute inset-0 bg-black/20 z-0"></div>

      <section className="relative z-10 mt-10 text-center">
        <Image
          src="/images/sftwo.png"
          alt="Fanball Logo"
          width={1200}
          height={338}
          className="mx-auto w-[600px] h-auto"
          priority
        />

        <p className="mt-4 text-xl text-gray-300 max-w-[600px] mx-auto">
          Welcome back, {account.full_name}.  
          You are representing <span className="font-bold">{team.name}</span>.
        </p>
      </section>

      <section className="relative z-10 w-full max-w-[1000px] mt-16">
        <LeagueCarousel />
      </section>
    </main>
  );
}
