'use client';

import { useRouter } from "next/navigation";

export default function DevResetButton() {
  const router = useRouter();

  async function handleReset() {
    await fetch("/api/dev/reset", { method: "POST" });
    router.push("/signup");
  }

  return (
    <button
      onClick={handleReset}
      className="px-4 py-2 bg-red-600 text-white rounded"
    >
      Dev Reset
    </button>
  );
}
