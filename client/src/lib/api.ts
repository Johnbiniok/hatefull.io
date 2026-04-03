const API_BASE = "/api";

function getToken(): string | null {
  return localStorage.getItem("token");
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed with status ${res.status}`);
  }

  return res.json();
}

// Auth
export const api = {
  register(data: {
    email: string;
    username: string;
    displayName: string;
    password: string;
  }) {
    return request<{ token: string; user: User }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  login(data: { login: string; password: string }) {
    return request<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  getMe() {
    return request<{ user: User }>("/auth/me");
  },

  // Feed
  getFeed(cursor?: string) {
    const params = cursor ? `?cursor=${cursor}` : "";
    return request<{ posts: Post[]; nextCursor: string | null }>(
      `/feed${params}`
    );
  },

  getMostHated() {
    return request<{ posts: Post[] }>("/feed/most-hated");
  },

  // Posts
  createPost(data: {
    title?: string;
    content: string;
    imageUrl?: string;
    hubId?: string;
  }) {
    return request<{ post: Post }>("/posts", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  getPost(id: string) {
    return request<{ post: PostDetail }>(`/posts/${id}`);
  },

  deletePost(id: string) {
    return request<{ success: boolean }>(`/posts/${id}`, {
      method: "DELETE",
    });
  },

  hatePost(id: string) {
    return request<{ hated: boolean; hateCount: number }>(`/posts/${id}/hate`, {
      method: "POST",
    });
  },

  addComment(postId: string, data: { content: string; parentId?: string }) {
    return request<{ comment: Comment }>(`/posts/${postId}/comments`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  // Hubs
  getHubs() {
    return request<{ hubs: Hub[] }>("/hubs");
  },

  createHub(data: { name: string; description: string }) {
    return request<{ hub: Hub }>("/hubs", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  getHub(slug: string) {
    return request<{ hub: HubDetail }>(`/hubs/${slug}`);
  },

  getHubPosts(slug: string, cursor?: string) {
    const params = cursor ? `?cursor=${cursor}` : "";
    return request<{ posts: Post[]; nextCursor: string | null }>(
      `/hubs/${slug}/posts${params}`
    );
  },

  toggleHubMembership(slug: string) {
    return request<{ joined: boolean }>(`/hubs/${slug}/membership`, {
      method: "POST",
    });
  },

  // Users
  getUser(username: string) {
    return request<{ user: UserProfile }>(`/users/${username}`);
  },

  getUserPosts(username: string, cursor?: string) {
    const params = cursor ? `?cursor=${cursor}` : "";
    return request<{ posts: Post[]; nextCursor: string | null }>(
      `/users/${username}/posts${params}`
    );
  },

  updateProfile(data: {
    displayName?: string;
    bio?: string;
    avatarUrl?: string | null;
  }) {
    return request<{ user: User }>("/users/me/profile", {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },
};

// Types
export interface User {
  id: string;
  email?: string;
  username: string;
  displayName: string;
  bio?: string;
  avatarUrl?: string | null;
  createdAt?: string;
}

export interface UserProfile extends User {
  _count: { posts: number; hates: number };
}

export interface Post {
  id: string;
  title?: string | null;
  content: string;
  imageUrl?: string | null;
  createdAt: string;
  author: { id: string; username: string; displayName: string; avatarUrl?: string | null };
  hub?: { id: string; name: string; slug: string } | null;
  _count: { hates: number; comments: number };
}

export interface PostDetail extends Post {
  hatedByMe: boolean;
  comments: CommentThread[];
}

export interface CommentThread {
  id: string;
  content: string;
  createdAt: string;
  author: { id: string; username: string; displayName: string; avatarUrl?: string | null };
  replies: CommentThread[];
}

export interface Comment {
  id: string;
  content: string;
  createdAt: string;
  author: { id: string; username: string; displayName: string; avatarUrl?: string | null };
}

export interface Hub {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconUrl?: string | null;
  bannerUrl?: string | null;
  owner: { id: string; username: string; displayName: string };
  _count: { members: number; posts: number };
}

export interface HubDetail extends Hub {
  isMember: boolean;
}
