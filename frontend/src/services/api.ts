/**
 * API Service - Centralized HTTP client with authentication
 * 
 * This file provides:
 * - Axios instance with interceptors for auth token handling
 * - Type definitions for API responses
 * - Mock data for development (replace with real API calls when backend is ready)
 */

import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

// ============= API Configuration =============

// Base URL from environment variable (configure in .env for production)
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Storage keys for auth persistence
const TOKEN_KEY = 'taskplanet_token';

// ============= Axios Instance =============

/**
 * Centralized Axios instance with authentication interceptors
 * - Automatically attaches Bearer token to all requests
 * - Handles 401 responses by clearing auth and redirecting to login
 */
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Request interceptor: Attach auth token to all requests
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: Handle auth errors globally
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    // Handle 401 Unauthorized - token expired or invalid
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem('taskplanet_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ============= Type Definitions =============

export interface User {
  id: string;
  username: string;
  email: string;
  avatar?: string;
}

export interface Comment {
  id: string;
  userId: string;
  username: string;
  text: string;
  createdAt: string;
}

export interface Post {
  id: string;
  userId: string;
  username: string;
  text?: string;
  image?: string;
  likes: number;
  liked: boolean;
  comments: Comment[];
  showComments: boolean;
  createdAt: string;
}

// API response types
interface AuthResponse {
  user: User;
  token: string;
}

interface ApiError {
  message: string;
  code?: string;
}

// ============= Mock Data (for development) =============

export const mockPosts: Post[] = [
  {
    id: 'post_1',
    userId: 'user_1',
    username: 'SarahJ',
    text: 'Just completed my first 30-day coding challenge! 🎉 The consistency paid off. What challenges are you working on?',
    image: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600&h=400&fit=crop',
    likes: 42,
    liked: false,
    comments: [
      {
        id: 'comment_1',
        userId: 'user_2',
        username: 'DevMike',
        text: 'Congratulations! That takes real dedication 💪',
        createdAt: '2025-02-05T10:30:00Z',
      },
      {
        id: 'comment_2',
        userId: 'user_3',
        username: 'CodeQueen',
        text: 'Inspiring! Starting my own challenge tomorrow!',
        createdAt: '2025-02-05T11:00:00Z',
      },
    ],
    showComments: false,
    createdAt: '2025-02-05T09:00:00Z',
  },
  {
    id: 'post_2',
    userId: 'user_4',
    username: 'AlexTech',
    text: 'Working on a new productivity app idea. Looking for beta testers! Drop a comment if interested 👇',
    likes: 28,
    liked: false,
    comments: [
      {
        id: 'comment_3',
        userId: 'user_5',
        username: 'StartupSteve',
        text: 'Count me in! Love trying new productivity tools.',
        createdAt: '2025-02-04T15:20:00Z',
      },
    ],
    showComments: false,
    createdAt: '2025-02-04T14:00:00Z',
  },
  {
    id: 'post_3',
    userId: 'user_6',
    username: 'DesignDiva',
    image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&h=400&fit=crop',
    likes: 67,
    liked: false,
    comments: [],
    showComments: false,
    createdAt: '2025-02-04T08:30:00Z',
  },
  {
    id: 'post_4',
    userId: 'user_7',
    username: 'TaskMaster',
    text: 'Pro tip: Break down your big goals into daily tasks. Small wins compound into massive results! 🚀\n\nWhat\'s your top productivity hack?',
    likes: 89,
    liked: false,
    comments: [
      {
        id: 'comment_4',
        userId: 'user_8',
        username: 'FocusFreak',
        text: 'Pomodoro technique changed my life!',
        createdAt: '2025-02-03T20:15:00Z',
      },
      {
        id: 'comment_5',
        userId: 'user_9',
        username: 'MorningPerson',
        text: 'Eating the frog first thing in the morning!',
        createdAt: '2025-02-03T21:00:00Z',
      },
      {
        id: 'comment_6',
        userId: 'user_10',
        username: 'ZenCoder',
        text: 'Time blocking has been a game changer for me.',
        createdAt: '2025-02-03T22:30:00Z',
      },
    ],
    showComments: false,
    createdAt: '2025-02-03T18:00:00Z',
  },
  {
    id: 'post_5',
    userId: 'user_11',
    username: 'CreativeChris',
    text: 'New workspace setup complete! Ready to crush it this week 💪',
    image: 'https://images.unsplash.com/photo-1593062096033-9a26b09da705?w=600&h=400&fit=crop',
    likes: 156,
    liked: false,
    comments: [
      {
        id: 'comment_7',
        userId: 'user_12',
        username: 'DeskGoals',
        text: 'That setup is clean! What monitor is that?',
        createdAt: '2025-02-02T12:00:00Z',
      },
    ],
    showComments: false,
    createdAt: '2025-02-02T10:00:00Z',
  },
];

// ============= API Error Helper =============

/**
 * Extracts error message from API response or falls back to default
 */
export const getErrorMessage = (error: unknown, fallback = 'An error occurred'): string => {
  if (axios.isAxiosError(error)) {
    const apiError = error.response?.data as ApiError | undefined;
    return apiError?.message || error.message || fallback;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
};

// ============= Authentication API =============

export const authAPI = {
  /**
   * Login user with email and password
   * Returns user data and JWT token on success
   */
  login: async (email: string, password: string): Promise<AuthResponse> => {
    // TODO: Replace mock with real API call
    // const response = await apiClient.post<AuthResponse>('/auth/login', { email, password });
    // return response.data;
    
    // Mock implementation - simulates network delay
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Validate credentials (mock validation)
        if (!email || !password) {
          reject(new Error('Email and password are required'));
          return;
        }
        if (password.length < 6) {
          reject(new Error('Invalid credentials'));
          return;
        }
        
        resolve({
          user: { 
            id: 'user_' + Date.now(), 
            username: email.split('@')[0], 
            email 
          },
          token: 'jwt_mock_' + Date.now(),
        });
      }, 800);
    });
  },

  /**
   * Register new user account
   * Returns user data and JWT token on success
   */
  signup: async (username: string, email: string, password: string): Promise<AuthResponse> => {
    // TODO: Replace mock with real API call
    // const response = await apiClient.post<AuthResponse>('/auth/signup', { username, email, password });
    // return response.data;
    
    // Mock implementation
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (!username || !email || !password) {
          reject(new Error('All fields are required'));
          return;
        }
        if (password.length < 6) {
          reject(new Error('Password must be at least 6 characters'));
          return;
        }
        if (!email.includes('@')) {
          reject(new Error('Invalid email format'));
          return;
        }
        
        resolve({
          user: { id: 'user_' + Date.now(), username, email },
          token: 'jwt_mock_' + Date.now(),
        });
      }, 800);
    });
  },

  /**
   * Validate current token (for session persistence)
   */
  validateToken: async (): Promise<User | null> => {
    // TODO: Replace with real API call
    // const response = await apiClient.get<User>('/auth/me');
    // return response.data;
    
    const storedUser = localStorage.getItem('taskplanet_user');
    return storedUser ? JSON.parse(storedUser) : null;
  },
};

// ============= Posts API =============

export const postsAPI = {
  /**
   * Fetch all posts from the feed
   */
  getPosts: async (): Promise<Post[]> => {
    // TODO: Replace with real API call
    // const response = await apiClient.get<Post[]>('/posts');
    // return response.data;
    
    return new Promise((resolve) => {
      setTimeout(() => resolve(mockPosts), 800);
    });
  },

  /**
   * Create a new post with text and/or image
   * At least one of text or image is required
   */
  createPost: async (text?: string, image?: string): Promise<Post> => {
    // TODO: Replace with real API call
    // const response = await apiClient.post<Post>('/posts', { text, image });
    // return response.data;
    
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (!text?.trim() && !image) {
          reject(new Error('Post must contain text or image'));
          return;
        }
        
        const storedUser = localStorage.getItem('taskplanet_user');
        const user = storedUser ? JSON.parse(storedUser) : { id: 'anon', username: 'Anonymous' };
        
        resolve({
          id: 'post_' + Date.now(),
          userId: user.id,
          username: user.username,
          text: text?.trim(),
          image,
          likes: 0,
          liked: false,
          comments: [],
          showComments: false,
          createdAt: new Date().toISOString(),
        });
      }, 500);
    });
  },

  /**
   * Toggle like status on a post
   * Returns updated like count and status
   */
  toggleLike: async (postId: string, currentlyLiked: boolean): Promise<{ likes: number; liked: boolean }> => {
    // TODO: Replace with real API call
    // const response = await apiClient.post(`/posts/${postId}/like`);
    // return response.data;
    
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ 
          likes: currentlyLiked ? -1 : 1, // Delta to apply
          liked: !currentlyLiked 
        });
      }, 200);
    });
  },

  /**
   * Add a comment to a post
   */
  addComment: async (postId: string, text: string): Promise<Comment> => {
    // TODO: Replace with real API call
    // const response = await apiClient.post(`/posts/${postId}/comments`, { text });
    // return response.data;
    
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (!text.trim()) {
          reject(new Error('Comment cannot be empty'));
          return;
        }
        
        const storedUser = localStorage.getItem('taskplanet_user');
        const user = storedUser ? JSON.parse(storedUser) : { id: 'anon', username: 'Anonymous' };
        
        resolve({
          id: 'comment_' + Date.now(),
          userId: user.id,
          username: user.username,
          text: text.trim(),
          createdAt: new Date().toISOString(),
        });
      }, 300);
    });
  },
};

export default { authAPI, postsAPI, apiClient };
