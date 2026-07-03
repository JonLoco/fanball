"use client";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full max-w-md mx-auto mt-16 bg-white p-8 rounded-xl shadow-lg">
      {children}
    </div>
  );
}
