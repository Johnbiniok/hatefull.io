import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api, UserProfile, Post } from "../lib/api";
import PostCard from "../components/PostCard";
import { Flame, FileText, Calendar } from "lucide-react";

export default function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [nextCursor, setNextCursor] = useState<string | null>(null);

  const loadPosts = async (cursor?: string) => {
    try {
      const res = await api.getUserPosts(username!, cursor);
      if (cursor) {
        setPosts((prev) => [...prev, ...res.posts]);
      } else {
        setPosts(res.posts);
      }
      setNextCursor(res.nextCursor);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.getUser(username!).then((res) => setProfile(res.user)),
      loadPosts(),
    ])
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, [username]);

  if (loading) {
    return <p className="text-gray-500 text-center py-12">Loading...</p>;
  }
  if (!profile) {
    return <p className="text-gray-500 text-center py-12">User not found.</p>;
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-hate-900 flex items-center justify-center text-hate-400 text-2xl font-bold">
            {profile.displayName[0].toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl font-bold">{profile.displayName}</h1>
            <p className="text-gray-500 text-sm">@{profile.username}</p>
          </div>
        </div>
        {profile.bio && (
          <p className="text-gray-400 mt-3">{profile.bio}</p>
        )}
        <div className="flex items-center gap-6 mt-4 text-sm text-gray-500">
          <span className="flex items-center gap-1">
            <FileText className="w-4 h-4" /> {profile._count.posts} posts
          </span>
          <span className="flex items-center gap-1">
            <Flame className="w-4 h-4 text-hate-500" /> {profile._count.hates}{" "}
            hates given
          </span>
          {profile.createdAt && (
            <span className="flex items-center gap-1">
              <Calendar className="w-4 h-4" /> Joined{" "}
              {new Date(profile.createdAt).toLocaleDateString("en-US", {
                month: "short",
                year: "numeric",
              })}
            </span>
          )}
        </div>
      </div>

      <h2 className="text-lg font-semibold mb-4">Posts</h2>
      {posts.length === 0 ? (
        <p className="text-gray-500 text-center py-8">No posts yet.</p>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
          {nextCursor && (
            <button
              onClick={() => loadPosts(nextCursor)}
              className="w-full py-3 text-sm text-gray-400 hover:text-white bg-gray-900 border border-gray-800 rounded-xl transition"
            >
              Load more
            </button>
          )}
        </div>
      )}
    </div>
  );
}
