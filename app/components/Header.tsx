"use client";

export default function Header({ user }: { user: any }) {
  const isLoggedIn = !!user;

  return (
    <nav className="flex items-center justify-between p-4 border-b">
      <h1 className="text-xl font-bold">Fanball</h1>

      {isLoggedIn ? (
        <form action="/api/logout" method="post">
          <button className="text-red-600 font-semibold">Logout</button>
        </form>
      ) : (
        <a href="/signup" className="text-blue-600 font-semibold">
          Login
        </a>
      )}
    </nav>
  );
}
