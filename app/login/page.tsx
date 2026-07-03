"use client";

import { useState } from "react";


export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    const res = await fetch("/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email })
    });

    const json = await res.json();
    setMessage(json.message ?? json.error ?? "Check your email.");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#dcd0ff] px-4">
      <div className="w-full max-w-md bg-purple-900 p-8 rounded-2xl shadow-xl space-y-6">

        <h1 className="text-3xl font-bold text-center text-white">
          Login to Superfans
        </h1>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-1">
              Email
            </label>
            <input
              type="email"
              required
              className="w-full bg-[#f5f5dc] border border-gray-200 rounded-lg px-3 py-2 text-gray-900 shadow-sm"
              placeholder="name@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-[#ffbf00] hover:bg-purple-800 text-black py-3 rounded-lg font-semibold transition"
          >
            Send Magic Link
          </button>
        </form>

        {message && (
          <p className="text-center text-green-400 font-semibold">{message}</p>
        )}
      </div>
    </div>
  );
}
