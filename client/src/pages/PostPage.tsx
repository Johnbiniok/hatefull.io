import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { api, PostDetail } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { Flame, MessageSquare, Trash2, ArrowLeft } from "lucide-react";
import TimeAgo from "../components/TimeAgo";

export default function PostPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState<PostDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState("");
  const [commenting, setCommenting] = useState(false);
  const [hating, setHating] = useState(false);

  const load = async () => {
    try {
      const res = await api.getPost(id!);
      setPost(res.post);
    } catch {
      setPost(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleHate = async () => {
    if (!user || !post || hating) return;
    setHating(true);
    try {
      const res = await api.hatePost(post.id);
      setPost({
        ...post,
        hatedByMe: res.hated,
        _count: { ...post._count, hates: res.hateCount },
      });
    } catch (err) {
      console.error(err);
    } finally {
      setHating(false);
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim() || commenting) return;
    setCommenting(true);
    try {
      await api.addComment(post!.id, { content: comment.trim() });
      setComment("");
      load();
    } catch (err) {
      console.error(err);
    } finally {
      setCommenting(false);
    }
  };

  const handleDelete = async () => {
    if (!post || !confirm("Delete this post?")) return;
    try {
      await api.deletePost(post.id);
      navigate("/");
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <p className="text-gray-500 text-center py-12">Loading...</p>;
  }
  if (!post) {
    return <p className="text-gray-500 text-center py-12">Post not found.</p>;
  }

  return (
    <div className="max-w-2xl mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-gray-500 hover:text-gray-300 text-sm mb-4 transition"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <article className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
          <Link
            to={`/u/${post.author.username}`}
            className="font-medium text-gray-400 hover:text-white transition"
          >
            {post.author.displayName}
          </Link>
          <span>@{post.author.username}</span>
          {post.hub && (
            <>
              <span>in</span>
              <Link
                to={`/h/${post.hub.slug}`}
                className="text-hate-400 hover:text-hate-300 transition"
              >
                h/{post.hub.slug}
              </Link>
            </>
          )}
          <span>&middot;</span>
          <TimeAgo date={post.createdAt} />
        </div>

        {post.title && (
          <h1 className="text-xl font-bold text-gray-100 mb-2">
            {post.title}
          </h1>
        )}
        <p className="text-gray-300 whitespace-pre-wrap">{post.content}</p>

        {post.imageUrl && (
          <img
            src={post.imageUrl}
            alt=""
            className="mt-4 rounded-lg max-h-96 object-cover w-full"
          />
        )}

        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-800">
          <button
            onClick={handleHate}
            disabled={!user}
            className={`flex items-center gap-1.5 text-sm font-medium transition ${
              post.hatedByMe
                ? "text-hate-500"
                : "text-gray-500 hover:text-hate-400"
            } disabled:opacity-50`}
          >
            <Flame
              className={`w-4 h-4 ${post.hatedByMe ? "fill-hate-500" : ""}`}
            />
            {post._count.hates} {post._count.hates === 1 ? "Hate" : "Hates"}
          </button>
          <span className="flex items-center gap-1.5 text-sm text-gray-500">
            <MessageSquare className="w-4 h-4" />
            {post._count.comments}{" "}
            {post._count.comments === 1 ? "Comment" : "Comments"}
          </span>
          {user?.id === post.author.id && (
            <button
              onClick={handleDelete}
              className="ml-auto text-gray-600 hover:text-hate-500 transition"
              title="Delete post"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </article>

      {/* Comment form */}
      {user && (
        <form onSubmit={handleComment} className="mt-4 flex gap-2">
          <input
            type="text"
            placeholder="Add a hateful comment..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="flex-1 bg-gray-900 border border-gray-800 rounded-lg px-4 py-2.5 text-gray-100 placeholder-gray-600 focus:outline-none focus:border-hate-600 transition"
            maxLength={5000}
          />
          <button
            type="submit"
            disabled={commenting || !comment.trim()}
            className="bg-hate-600 hover:bg-hate-700 disabled:opacity-50 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition"
          >
            {commenting ? "..." : "Comment"}
          </button>
        </form>
      )}

      {/* Comments */}
      <div className="mt-6 space-y-3">
        {post.comments.map((c) => (
          <div
            key={c.id}
            className="bg-gray-900 border border-gray-800 rounded-lg p-3"
          >
            <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
              <Link
                to={`/u/${c.author.username}`}
                className="font-medium text-gray-400 hover:text-white transition"
              >
                {c.author.displayName}
              </Link>
              <span>&middot;</span>
              <TimeAgo date={c.createdAt} />
            </div>
            <p className="text-gray-300 text-sm">{c.content}</p>

            {c.replies.length > 0 && (
              <div className="ml-4 mt-2 space-y-2 border-l-2 border-gray-800 pl-3">
                {c.replies.map((r) => (
                  <div key={r.id}>
                    <div className="flex items-center gap-2 text-xs text-gray-500 mb-0.5">
                      <Link
                        to={`/u/${r.author.username}`}
                        className="font-medium text-gray-400 hover:text-white transition"
                      >
                        {r.author.displayName}
                      </Link>
                      <span>&middot;</span>
                      <TimeAgo date={r.createdAt} />
                    </div>
                    <p className="text-gray-300 text-sm">{r.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
