"use client";

import { useState, useEffect, useRef, startTransition } from "react";

// Simple sanitiser to prevent unsafe characters
const clean = (str: string) =>
  str.replace(/[^A-Za-z0-9 .,'-]/g, "").trim();

// Gender → numeric ID mapping
const genderMap: Record<string, number> = {
  male: 1,
  female: 2,
  other: 3
};

// Frontend validation
const validate = (data: {
  fullName: string;
  nickname: string;
  email: string;
  phone: string;
  role: string;
  gender: string;
  favTeam: string;
}) => {
  if (data.fullName.length < 2) return "Name must be at least 2 characters.";
  if (!data.email.includes("@")) return "Invalid email address.";
  if (data.role === "") return "Role is required.";
  if (data.gender === "") return "Gender is required.";
  if (data.favTeam.length < 2) return "Favourite team is required.";
  return null;
};

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("fan");
  const [gender, setGender] = useState("male");
  const [favTeam, setFavTeam] = useState("");
  const [teamSuggestions, setTeamSuggestions] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const suggestionsRef = useRef<HTMLDivElement | null>(null);

  // Autocomplete search with debounce
  useEffect(() => {
    if (favTeam.length < 2) {
      startTransition(() => setTeamSuggestions([]));
      return;
    }

    const timeout = setTimeout(async () => {
      try {
        const res = await fetch(`/api/teams/search?q=${encodeURIComponent(favTeam)}`);
        const json = await res.json();
        startTransition(() => setTeamSuggestions(json.results ?? []));
      } catch {
        startTransition(() => setTeamSuggestions([]));
      }
    }, 250);

    return () => clearTimeout(timeout);
  }, [favTeam]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(e.target as Node)) {
        startTransition(() => setTeamSuggestions([]));
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    const cleaned = {
      fullName: clean(fullName),
      nickname: clean(nickname),
      email: email.trim(),
      phone: phone.trim(),
      role,
      gender,
      favTeam: clean(favTeam),
    };

    const error = validate(cleaned);
    if (error) {
      setMessage(error);
      return;
    }

    if (loading) return;
    setLoading(true);

    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full_name: cleaned.fullName,
          nickname: cleaned.nickname,
          email: cleaned.email,
          phone: cleaned.phone,
          role: cleaned.role,
          gender_id: genderMap[cleaned.gender],
          fav_team: [cleaned.favTeam],
        }),
      });

      const json = await res.json();
      setMessage(json.message ?? json.error ?? "Signup complete");
    } catch {
      setMessage("Network error. Please try again.");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#e6e9f9] px-4">
      <div className="w-full max-w-lg bg-purple-900 border border-neutral-800 p-8 rounded-2xl shadow-xl space-y-6">
        
        <h1 className="text-3xl font-bold text-center text-[#ffbf00]">
          Create Your Superfans Account
        </h1>

        <p className="text-center text-neutral-300 text-sm">
          Your information is stored securely and only used to personalise your league experience.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* ROLE */}
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-1">
              Role (select one)
            </label>
            <select
              required
              className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-gray-900 shadow-sm"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="fan">Fan</option>
              <option value="creator">Creator</option>
              <option value="business">Business</option>
            </select>
          </div>

          {/* NAME */}
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-1">
              Name
            </label>
            <input
              required
              minLength={2}
              maxLength={50}
              className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-gray-900 shadow-sm"
              placeholder="John Smith, The Rose and Crown"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>

          {/* NICKNAME */}
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-1">
              Nickname (screen name)
            </label>
            <input
              maxLength={30}
              className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-gray-900 shadow-sm"
              placeholder="Johnny, The Rose"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
            />
          </div>

          {/* EMAIL */}
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-1">
              Email
            </label>
            <input
              required
              type="email"
              className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-gray-900 shadow-sm"
              placeholder="johnsmith@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* PHONE */}
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-1">
              Phone
            </label>
            <input
              pattern="^[0-9 +()-]{7,20}$"
              className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-gray-900 shadow-sm"
              placeholder="07234567890"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          {/* GENDER */}
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-1">
              Gender (for league filters)
            </label>
            <select
              required
              className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-gray-900 shadow-sm"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>

          {/* FAVOURITE TEAM */}
          <div className="relative" ref={suggestionsRef}>
            <label className="block text-sm font-medium text-neutral-300 mb-1">
              Favourite Team
            </label>
            <input
              required
              minLength={2}
              className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-gray-900 shadow-sm"
              placeholder="Salford City, Swindon Supermarine"
              value={favTeam}
              onChange={(e) => setFavTeam(e.target.value)}
              onBlur={() => setTimeout(() => setTeamSuggestions([]), 150)}
            />

            {teamSuggestions.length > 0 && (
              <div className="absolute w-full bg-white border border-gray-200 rounded-lg mt-1 shadow-xl z-20">
                {teamSuggestions.map((t) => (
                  <div
                    key={t}
                    className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-gray-900"
                    onClick={() => {
                      setFavTeam(t);
                      setTeamSuggestions([]);
                    }}
                  >
                    {t}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* SUBMIT BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#ffbf00] hover:bg-purple-800 text-black py-3 rounded-lg font-semibold transition disabled:opacity-50"
          >
            {loading ? "Submitting..." : "Sign Up"}
          </button>
        </form>

        {message && (
          <p className="text-center text-green-400 font-semibold">{message}</p>
        )}
      </div>
    </div>
  );
}
