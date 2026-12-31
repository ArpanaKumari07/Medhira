import React, { useState, useEffect } from "react";
import CreatePost from "../../components/community/CreatePost";
import PostCard from "../../components/community/PostCard";
import communityService from "../../services/communityService";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import EmptyState from "../../components/common/EmptyState";
import PageHeader from "../../components/common/PageHeader";

const FILTERS = [
  ["all", "All"],
  ["my", "My Posts"],
  ["liked", "Liked"],
  ["reposts", "Reposts"],
];

const CommunityPage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // 'all', 'my', 'liked'

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const res = await communityService.getPosts(filter);
      if (res.success) {
        setPosts(res.data);
      }
    } catch (err) {
      toast.error("Failed to load community posts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [filter]);

  const handlePostCreated = (newPost) => {
    if (filter === "all" || filter === "my") {
      setPosts([newPost, ...posts]);
    }
  };

  const getEmptyStateMessage = () => {
    switch (filter) {
      case "my":
        return "You haven't posted anything yet.";
      case "liked":
        return "You haven't liked any posts.";
      case "reposts":
        return "You haven't reposted any posts yet.";
      default:
        return "No posts yet. Be the first to share something!";
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <PageHeader title="Community" subtitle="Share what you're studying and see what others are up to" icon="community" />

      <CreatePost onPostCreated={handlePostCreated} />

      {/* Filters */}
      <div role="group" aria-label="Filter posts" className="flex bg-neutral-800 rounded-xl p-1 mb-7">
        {FILTERS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
            className={`flex-1 h-10 text-sm font-medium rounded-lg transition-colors ${
              filter === key ? "bg-primary text-on-primary" : "text-neutral-400 hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Posts Feed */}
      <div className="space-y-6">
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="animate-spin text-primary" size={32} />
          </div>
        ) : posts.length === 0 ? (
          <EmptyState
            icon="community"
            title="It's a bit quiet here"
            description={getEmptyStateMessage()}
          />
        ) : (
          posts.map((post) => (
            <PostCard 
               key={post._id} 
               post={post} 
               onPostDeleted={(postId) => setPosts(posts.filter(p => p._id !== postId))}
               onPostUpdated={(updatedPost) => setPosts(posts.map(p => p._id === updatedPost._id ? updatedPost : p))}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default CommunityPage;
