import { Link } from "react-router-dom";
import { Flame, MessageSquare } from "lucide-react";
import type { Post } from "../lib/api";
import TimeAgo from "./TimeAgo";

interface Props {
  post: Post;
}

export default function PostCard({ post }: Props) {
  return (
    <article className="bg-gray-900 border border-gray-800 rounded-xl p-4 hover:border-gray-700 transition">
      <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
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

      <Link to={`/post/${post.id}`} className="block group">
        {post.title && (
          <h3 className="text-lg font-semibold text-gray-100 group-hover:text-hate-400 transition mb-1">
            {post.title}
          </h3>
        )}
        <p className="text-gray-300 text-sm line-clamp-4 whitespace-pre-wrap">
          {post.content}
        </p>
      </Link>

      {post.imageUrl && (
        <img
          src={post.imageUrl}
          alt=""
          className="mt-3 rounded-lg max-h-80 object-cover w-full"
        />
      )}

      <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <Flame className="w-3.5 h-3.5 text-hate-500" />
          {post._count.hates} {post._count.hates === 1 ? "hate" : "hates"}
        </span>
        <span className="flex items-center gap-1">
          <MessageSquare className="w-3.5 h-3.5" />
          {post._count.comments}{" "}
          {post._count.comments === 1 ? "comment" : "comments"}
        </span>
      </div>
    </article>
  );
}
