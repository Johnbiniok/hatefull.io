import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, Hub } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { Users, FileText, Plus } from "lucide-react";

export default function HubsPage() {
  const { user } = useAuth();
  const [hubs, setHubs] = useState<Hub[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const res = await api.getHubs();
      setHubs(res.hubs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim()) return;
    setCreating(true);
    setError("");
    try {
      await api.createHub({ name: name.trim(), description: description.trim() });
      setName("");
      setDescription("");
      setShowCreate(false);
      load();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">
          <span className="text-hate-500">Hate</span> Hubs
        </h1>
        {user && (
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="flex items-center gap-1 bg-hate-600 hover:bg-hate-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition"
          >
            <Plus className="w-4 h-4" />
            Create Hub
          </button>
        )}
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-6 space-y-3"
        >
          <input
            type="text"
            placeholder="Hub name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-transparent border-b border-gray-800 pb-2 text-gray-100 placeholder-gray-600 focus:outline-none focus:border-hate-600 transition"
            maxLength={50}
            required
          />
          <textarea
            placeholder="What's this hub for hating?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full bg-transparent text-gray-100 placeholder-gray-600 resize-none focus:outline-none"
            maxLength={500}
            required
          />
          {error && <p className="text-hate-400 text-sm">{error}</p>}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={creating}
              className="bg-hate-600 hover:bg-hate-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
            >
              {creating ? "Creating..." : "Create Hate Hub"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-gray-500 text-center py-12">Loading hubs...</p>
      ) : hubs.length === 0 ? (
        <p className="text-gray-500 text-center py-12">
          No hate hubs yet. Create the first one!
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {hubs.map((hub) => (
            <Link
              key={hub.id}
              to={`/h/${hub.slug}`}
              className="bg-gray-900 border border-gray-800 rounded-xl p-4 hover:border-hate-800 transition group"
            >
              <h3 className="font-semibold text-gray-100 group-hover:text-hate-400 transition">
                h/{hub.slug}
              </h3>
              <p className="text-gray-500 text-sm mt-1 line-clamp-2">
                {hub.description}
              </p>
              <div className="flex items-center gap-4 mt-3 text-xs text-gray-600">
                <span className="flex items-center gap-1">
                  <Users className="w-3 h-3" /> {hub._count.members} members
                </span>
                <span className="flex items-center gap-1">
                  <FileText className="w-3 h-3" /> {hub._count.posts} posts
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
