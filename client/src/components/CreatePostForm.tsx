import { useState } from "react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { Flame } from "lucide-react";

interface Props {
  hubId?: string;
  onCreated: () => void;
}

export default function CreatePostForm({ hubId, onCreated }: Props) {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!user) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setLoading(true);
    setError("");
    try {
      await api.createPost({
        title: title.trim() || undefined,
        content: content.trim(),
        hubId,
      });
      setTitle("");
      setContent("");
      onCreated();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-6"
    >
      <input
        type="text"
        placeholder="Title (optional)"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full bg-transparent border-b border-gray-800 pb-2 mb-3 text-gray-100 placeholder-gray-600 focus:outline-none focus:border-hate-600 transition"
        maxLength={300}
      />
      <textarea
        placeholder="What do you hate today?"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={3}
        className="w-full bg-transparent text-gray-100 placeholder-gray-600 resize-none focus:outline-none"
        maxLength={10000}
      />
      {error && <p className="text-hate-400 text-sm mt-1">{error}</p>}
      <div className="flex justify-end mt-2">
        <button
          type="submit"
          disabled={loading || !content.trim()}
          className="flex items-center gap-2 bg-hate-600 hover:bg-hate-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
        >
          <Flame className="w-4 h-4" />
          {loading ? "Posting..." : "Post"}
        </button>
      </div>
    </form>
  );
}
