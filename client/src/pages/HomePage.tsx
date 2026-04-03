import { useEffect, useState } from "react";
import { api, Post } from "../lib/api";
import PostCard from "../components/PostCard";
import CreatePostForm from "../components/CreatePostForm";
import { useAuth } from "../context/AuthContext";

export default function HomePage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [nextCursor, setNextCursor] = useState<string | null>(null);

  const load = async (cursor?: string) => {
    try {
      const res = await api.getFeed(cursor);
      if (cursor) {
        setPosts((prev) => [...prev, ...res.posts]);
      } else {
        setPosts(res.posts);
      }
      setNextCursor(res.nextCursor);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">
        <span className="text-hate-500">Hate</span> Feed
      </h1>

      {user && <CreatePostForm onCreated={() => load()} />}

      {loading ? (
        <p className="text-gray-500 text-center py-12">Loading the hate...</p>
      ) : posts.length === 0 ? (
        <p className="text-gray-500 text-center py-12">
          No posts yet. Be the first to spread some hate.
        </p>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
          {nextCursor && (
            <button
              onClick={() => load(nextCursor)}
              className="w-full py-3 text-sm text-gray-400 hover:text-white bg-gray-900 border border-gray-800 rounded-xl transition"
            >
              Load more hate
            </button>
          )}
        </div>
      )}
    </div>
  );
}
