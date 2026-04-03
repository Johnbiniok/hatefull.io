import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api, HubDetail, Post } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import PostCard from "../components/PostCard";
import CreatePostForm from "../components/CreatePostForm";
import { Users, FileText } from "lucide-react";

export default function HubPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const [hub, setHub] = useState<HubDetail | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);

  const loadHub = async () => {
    try {
      const res = await api.getHub(slug!);
      setHub(res.hub);
    } catch {
      setHub(null);
    }
  };

  const loadPosts = async (cursor?: string) => {
    try {
      const res = await api.getHubPosts(slug!, cursor);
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
    loadHub();
    loadPosts();
  }, [slug]);

  const handleJoin = async () => {
    if (!hub || joining) return;
    setJoining(true);
    try {
      const res = await api.toggleHubMembership(hub.slug);
      setHub({ ...hub, isMember: res.joined });
    } catch (err) {
      console.error(err);
    } finally {
      setJoining(false);
    }
  };

  if (loading && !hub) {
    return <p className="text-gray-500 text-center py-12">Loading...</p>;
  }
  if (!hub) {
    return (
      <p className="text-gray-500 text-center py-12">Hate Hub not found.</p>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Hub header */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-hate-400">
              h/{hub.slug}
            </h1>
            <p className="text-gray-400 mt-1">{hub.description}</p>
            <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <Users className="w-4 h-4" /> {hub._count.members} members
              </span>
              <span className="flex items-center gap-1">
                <FileText className="w-4 h-4" /> {hub._count.posts} posts
              </span>
            </div>
          </div>
          {user && (
            <button
              onClick={handleJoin}
              disabled={joining}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                hub.isMember
                  ? "bg-gray-800 text-gray-400 hover:bg-gray-700"
                  : "bg-hate-600 text-white hover:bg-hate-700"
              }`}
            >
              {hub.isMember ? "Leave" : "Join"}
            </button>
          )}
        </div>
      </div>

      {user && hub.isMember && (
        <CreatePostForm hubId={hub.id} onCreated={() => loadPosts()} />
      )}

      {loading ? (
        <p className="text-gray-500 text-center py-12">Loading posts...</p>
      ) : posts.length === 0 ? (
        <p className="text-gray-500 text-center py-12">
          No posts in this hub yet.
        </p>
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
