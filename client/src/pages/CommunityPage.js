import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getDiscussions, createDiscussion, replyToDiscussion, upvoteDiscussion, getRole } from '../api';
import { useAuth } from '../context/AuthContext';
import {
  ArrowLeft, MessageSquare, ThumbsUp, Send, Plus, X,
  Clock, TrendingUp, Loader2, User, Tag
} from 'lucide-react';

const categoryColors = {
  question: 'bg-blue-100 text-blue-700',
  discussion: 'bg-purple-100 text-purple-700',
  resource: 'bg-green-100 text-green-700',
  experience: 'bg-orange-100 text-orange-700',
  'expert-session': 'bg-red-100 text-red-700',
};

export default function CommunityPage() {
  const { slug } = useParams();
  const { isAuthenticated } = useAuth();
  const [roleTitle, setRoleTitle] = useState('');
  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('newest');
  const [category, setCategory] = useState('');
  const [showNewPost, setShowNewPost] = useState(false);
  const [newPost, setNewPost] = useState({ title: '', content: '', category: 'discussion', tags: '' });
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyContent, setReplyContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadDiscussions = React.useCallback(async () => {
    setLoading(true);
    try {
      const params = { sort };
      if (category) params.category = category;
      const res = await getDiscussions(slug, params);
      setDiscussions(res.data.discussions || []);
    } catch {
      setDiscussions([]);
    } finally {
      setLoading(false);
    }
  }, [slug, sort, category]);

  useEffect(() => {
    getRole(slug).then(res => setRoleTitle(res.data.title)).catch(() => {});
    loadDiscussions();
  }, [slug, loadDiscussions]);

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPost.title || !newPost.content) return;
    setSubmitting(true);
    try {
      await createDiscussion(slug, {
        ...newPost,
        tags: newPost.tags.split(',').map(t => t.trim()).filter(Boolean),
      });
      setShowNewPost(false);
      setNewPost({ title: '', content: '', category: 'discussion', tags: '' });
      loadDiscussions();
    } catch {
      // handle error
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (discussionId) => {
    if (!replyContent.trim()) return;
    setSubmitting(true);
    try {
      const res = await replyToDiscussion(discussionId, replyContent);
      setDiscussions(prev => prev.map(d => d._id === discussionId ? res.data : d));
      setReplyingTo(null);
      setReplyContent('');
    } catch {
      // handle error
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpvote = async (discussionId) => {
    try {
      const res = await upvoteDiscussion(discussionId);
      setDiscussions(prev => prev.map(d =>
        d._id === discussionId ? { ...d, upvotes: res.data.upvotes } : d
      ));
    } catch {
      // handle error
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to={`/roles/${slug}`} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-blue-600 mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to {roleTitle || 'role'}
      </Link>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Community: {roleTitle}</h1>
          <p className="text-gray-600 text-sm">{discussions.length} discussion{discussions.length !== 1 ? 's' : ''}</p>
        </div>
        {isAuthenticated && (
          <button
            onClick={() => setShowNewPost(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" /> New Post
          </button>
        )}
      </div>

      {/* New Post Form */}
      {showNewPost && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Create a New Post</h3>
            <button onClick={() => setShowNewPost(false)}><X className="h-5 w-5 text-gray-400" /></button>
          </div>
          <form onSubmit={handleCreatePost} className="space-y-4">
            <input
              type="text"
              placeholder="Post title"
              value={newPost.title}
              onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <textarea
              placeholder="Share your thoughts, questions, or experiences..."
              value={newPost.content}
              onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
              rows={4}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              required
            />
            <div className="flex gap-3">
              <select
                value={newPost.category}
                onChange={(e) => setNewPost({ ...newPost, category: e.target.value })}
                className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
              >
                <option value="discussion">Discussion</option>
                <option value="question">Question</option>
                <option value="resource">Resource</option>
                <option value="experience">Experience</option>
              </select>
              <input
                type="text"
                placeholder="Tags (comma separated)"
                value={newPost.tags}
                onChange={(e) => setNewPost({ ...newPost, tags: e.target.value })}
                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
            >
              {submitting ? 'Posting...' : 'Post'}
            </button>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-2 mb-6">
        <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-lg p-1">
          {[
            { value: 'newest', label: 'Newest', icon: Clock },
            { value: 'popular', label: 'Popular', icon: TrendingUp },
          ].map(s => (
            <button
              key={s.value}
              onClick={() => setSort(s.value)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded text-xs font-medium ${
                sort === s.value ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <s.icon className="h-3 w-3" /> {s.label}
            </button>
          ))}
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white"
        >
          <option value="">All Categories</option>
          <option value="discussion">Discussion</option>
          <option value="question">Question</option>
          <option value="resource">Resource</option>
          <option value="experience">Experience</option>
          <option value="expert-session">Expert Session</option>
        </select>
      </div>

      {/* Discussions */}
      {loading ? (
        <div className="text-center py-12">
          <Loader2 className="h-8 w-8 text-blue-600 animate-spin mx-auto" />
        </div>
      ) : discussions.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <MessageSquare className="h-12 w-12 text-gray-200 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No discussions yet</h3>
          <p className="text-gray-600">Be the first to start a conversation!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {discussions.map(d => (
            <div key={d._id} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-start gap-4">
                <button
                  onClick={() => isAuthenticated && handleUpvote(d._id)}
                  className={`flex flex-col items-center gap-1 pt-1 ${isAuthenticated ? 'cursor-pointer' : 'cursor-default'}`}
                >
                  <ThumbsUp className="h-4 w-4 text-gray-400 hover:text-blue-600" />
                  <span className="text-xs font-medium text-gray-600">{d.upvotes || 0}</span>
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${categoryColors[d.category] || 'bg-gray-100 text-gray-600'}`}>
                      {d.category}
                    </span>
                    {d.isPinned && <span className="text-xs text-yellow-600 font-medium">Pinned</span>}
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">{d.title}</h3>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-3">{d.content}</p>
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <User className="h-3 w-3" /> {d.userName}
                    </span>
                    <span>{new Date(d.createdAt).toLocaleDateString()}</span>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="h-3 w-3" /> {d.replies?.length || 0} replies
                    </span>
                  </div>

                  {d.tags?.length > 0 && (
                    <div className="flex gap-1.5 mt-2">
                      {d.tags.map(t => (
                        <span key={t} className="flex items-center gap-0.5 text-xs text-gray-400">
                          <Tag className="h-2.5 w-2.5" />{t}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Replies */}
                  {d.replies?.length > 0 && (
                    <div className="mt-4 space-y-3 pl-4 border-l-2 border-gray-100">
                      {d.replies.slice(-3).map((r, i) => (
                        <div key={i} className="text-sm">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-gray-700">{r.userName}</span>
                            {r.isExpertAnswer && <span className="text-xs bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded">Expert</span>}
                            <span className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                          </div>
                          <p className="text-gray-600">{r.content}</p>
                        </div>
                      ))}
                      {d.replies.length > 3 && (
                        <p className="text-xs text-blue-600">+{d.replies.length - 3} more replies</p>
                      )}
                    </div>
                  )}

                  {/* Reply form */}
                  {isAuthenticated && (
                    <div className="mt-3">
                      {replyingTo === d._id ? (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Write a reply..."
                            value={replyContent}
                            onChange={(e) => setReplyContent(e.target.value)}
                            className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            onKeyDown={(e) => e.key === 'Enter' && handleReply(d._id)}
                          />
                          <button
                            onClick={() => handleReply(d._id)}
                            disabled={submitting}
                            className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                          >
                            <Send className="h-4 w-4" />
                          </button>
                          <button onClick={() => { setReplyingTo(null); setReplyContent(''); }} className="text-gray-400 hover:text-gray-600">
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setReplyingTo(d._id)}
                          className="text-sm text-blue-600 hover:underline"
                        >
                          Reply
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
