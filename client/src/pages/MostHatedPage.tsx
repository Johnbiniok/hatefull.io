import { useEffect, useState } from "react";
import { api, Post } from "../lib/api";
import PostCard from "../components/PostCard";

export default function MostHatedPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getMostHated()
      .then((res) => setPosts(res.posts))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">
        <span className="text-hate-500">Most</span> Hated
      </h1>

      {loading ? (
        <p className="text-gray-500 text-center py-12">Loading the hate...</p>
      ) : posts.length === 0 ? (
        <p className="text-gray-500 text-center py-12">
          Nothing has been hated yet.
        </p>
      ) : (
        <div className="space-y-4">
          {posts.map((post, i) => (
            <div key={post.id} className="relative">
              <div className="absolute -left-8 top-4 text-gray-700 font-bold text-sm">
                #{i + 1}
              </div>
              <PostCard post={post} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
