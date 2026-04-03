import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Flame, LogOut, User, Compass, TrendingUp } from "lucide-react";

export default function Layout() {
  const { user, logout, loading } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-gray-800 bg-gray-950/80 backdrop-blur sticky top-0 z-50">
        <nav className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link
              to="/"
              className="flex items-center gap-2 text-hate-500 font-bold text-xl hover:text-hate-400 transition"
            >
              <Flame className="w-6 h-6" />
              hatefull.io
            </Link>
            <Link
              to="/hubs"
              className="hidden sm:flex items-center gap-1 text-gray-400 hover:text-gray-200 text-sm transition"
            >
              <Compass className="w-4 h-4" />
              Hate Hubs
            </Link>
            <Link
              to="/most-hated"
              className="hidden sm:flex items-center gap-1 text-gray-400 hover:text-gray-200 text-sm transition"
            >
              <TrendingUp className="w-4 h-4" />
              Most Hated
            </Link>
          </div>

          <div className="flex items-center gap-4">
            {loading ? null : user ? (
              <>
                <Link
                  to={`/u/${user.username}`}
                  className="flex items-center gap-2 text-sm text-gray-300 hover:text-white transition"
                >
                  <User className="w-4 h-4" />
                  {user.displayName}
                </Link>
                <button
                  onClick={logout}
                  className="text-gray-500 hover:text-gray-300 transition"
                  title="Log out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm text-gray-400 hover:text-white transition"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="text-sm bg-hate-600 hover:bg-hate-700 text-white px-3 py-1.5 rounded-lg transition"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>

      <main className="flex-1 max-w-5xl mx-auto px-4 py-6 w-full">
        <Outlet />
      </main>

      <footer className="border-t border-gray-800 py-4 text-center text-gray-600 text-xs">
        hatefull.io &mdash; Hate what you hate. &copy; 2026
      </footer>
    </div>
  );
}
