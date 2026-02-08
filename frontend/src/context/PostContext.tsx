/**
 * Post Context
 * 
 * Manages global state for the social feed:
 * - Posts list with CRUD operations
 * - Like/unlike functionality (optimistic updates)
 * - Comments management
 * - Loading states for async operations
 */

import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { mockPosts, postsAPI, Post, Comment, getErrorMessage } from '../services/api';

// ============= Type Definitions =============

interface PostContextType {
  posts: Post[];
  isLoading: boolean;
  isCreating: boolean;
  error: string | null;
  fetchPosts: () => Promise<void>;
  addPost: (text: string, image?: string) => Promise<void>;
  likePost: (postId: string) => void;
  addComment: (postId: string, text: string, username: string) => Promise<void>;
  toggleComments: (postId: string) => void;
}

interface PostProviderProps {
  children: ReactNode;
}

// ============= Context =============

const PostContext = createContext<PostContextType | undefined>(undefined);

// ============= Provider Component =============

export const PostProvider: React.FC<PostProviderProps> = ({ children }) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Fetch posts from API on mount
   */
  const fetchPosts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const fetchedPosts = await postsAPI.getPosts();
      setPosts(fetchedPosts);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load posts'));
      // Fallback to mock data if API fails
      setPosts(mockPosts);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load posts on mount
  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  /**
   * Add a new post to the feed
   * Uses optimistic update - adds to UI immediately
   */
  const addPost = useCallback(async (text: string, image?: string): Promise<void> => {
    setIsCreating(true);
    
    try {
      const newPost = await postsAPI.createPost(text, image);
      setPosts((prevPosts) => [newPost, ...prevPosts]);
    } catch (err) {
      throw new Error(getErrorMessage(err, 'Failed to create post'));
    } finally {
      setIsCreating(false);
    }
  }, []);

  /**
   * Toggle like on a post
   * Uses optimistic update for instant UI feedback
   */
  const likePost = useCallback((postId: string): void => {
    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id === postId) {
          // Optimistic update - toggle immediately
          return {
            ...post,
            liked: !post.liked,
            likes: post.liked ? post.likes - 1 : post.likes + 1,
          };
        }
        return post;
      })
    );

    // Fire and forget - API call in background
    // In production, would handle errors and revert if needed
    const post = posts.find(p => p.id === postId);
    if (post) {
      postsAPI.toggleLike(postId, post.liked).catch(console.error);
    }
  }, [posts]);

  /**
   * Add a comment to a post
   * Uses optimistic update for instant feedback
   */
  const addComment = useCallback(async (postId: string, text: string, username: string): Promise<void> => {
    // Create optimistic comment
    const optimisticComment: Comment = {
      id: 'temp_' + Date.now(),
      userId: 'current_user',
      username: username,
      text: text.trim(),
      createdAt: new Date().toISOString(),
    };

    // Optimistically add to UI
    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id === postId) {
          return {
            ...post,
            comments: [...post.comments, optimisticComment],
          };
        }
        return post;
      })
    );

    try {
      // Get real comment from API
      const realComment = await postsAPI.addComment(postId, text);
      
      // Replace optimistic comment with real one
      setPosts((prevPosts) =>
        prevPosts.map((post) => {
          if (post.id === postId) {
            return {
              ...post,
              comments: post.comments.map(c => 
                c.id === optimisticComment.id ? realComment : c
              ),
            };
          }
          return post;
        })
      );
    } catch (err) {
      // Revert optimistic update on error
      setPosts((prevPosts) =>
        prevPosts.map((post) => {
          if (post.id === postId) {
            return {
              ...post,
              comments: post.comments.filter(c => c.id !== optimisticComment.id),
            };
          }
          return post;
        })
      );
      throw new Error(getErrorMessage(err, 'Failed to add comment'));
    }
  }, []);

  /**
   * Toggle comments section visibility
   */
  const toggleComments = useCallback((postId: string): void => {
    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id === postId) {
          return {
            ...post,
            showComments: !post.showComments,
          };
        }
        return post;
      })
    );
  }, []);

  const value: PostContextType = {
    posts,
    isLoading,
    isCreating,
    error,
    fetchPosts,
    addPost,
    likePost,
    addComment,
    toggleComments,
  };

  return <PostContext.Provider value={value}>{children}</PostContext.Provider>;
};

// ============= Hook =============

/**
 * Custom hook to access post context
 * Must be used within PostProvider
 */
export const usePosts = (): PostContextType => {
  const context = useContext(PostContext);
  if (context === undefined) {
    throw new Error('usePosts must be used within a PostProvider');
  }
  return context;
};

export default PostContext;
