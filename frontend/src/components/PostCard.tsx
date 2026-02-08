/**
 * Post Card Component
 * 
 * Displays a single post in the feed with:
 * - User avatar and username
 * - Post text and/or image
 * - Like button with count (disables after liking)
 * - Comment button with collapsible section
 * - Relative timestamp display
 */

import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardMedia,
  Typography,
  Avatar,
  IconButton,
  Collapse,
  TextField,
  Divider,
  Stack,
} from '@mui/material';
import {
  FavoriteBorder as FavoriteBorderIcon,
  Favorite as FavoriteIcon,
  ChatBubbleOutline as CommentIcon,
  Send as SendIcon,
} from '@mui/icons-material';
import { Post } from '../services/api';
import { usePosts } from '../context/PostContext';
import { useAuth } from '../context/AuthContext';
import CommentSection from './CommentSection';

// ============= Helper Functions =============

/**
 * Generate consistent avatar color based on username
 */
const getAvatarColor = (name: string): string => {
  const colors = [
    '#1565c0', '#7b1fa2', '#c62828', '#2e7d32',
    '#ef6c00', '#00838f', '#ad1457', '#4527a0',
  ];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
};

/**
 * Format date to relative time (e.g., "2h ago")
 */
const formatTime = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
};

// ============= Props =============

interface PostCardProps {
  post: Post;
}

// ============= Component =============

const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const { likePost, toggleComments, addComment } = usePosts();
  const { user } = useAuth();
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  /**
   * Handle like button click
   * Toggles like state immediately (optimistic update)
   */
  const handleLike = () => {
    likePost(post.id);
  };

  /**
   * Toggle comments section visibility
   */
  const handleToggleComments = () => {
    toggleComments(post.id);
  };

  /**
   * Submit new comment
   */
  const handleAddComment = async () => {
    if (!commentText.trim() || isSubmitting) return;
    
    setIsSubmitting(true);
    try {
      await addComment(post.id, commentText.trim(), user?.username || 'Anonymous');
      setCommentText('');
    } catch (error) {
      console.error('Failed to add comment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Submit comment on Enter key press
   */
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAddComment();
    }
  };

  return (
    <Card
      sx={{
        mb: 2,
        overflow: 'hidden',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
        },
      }}
    >
      <CardContent sx={{ pb: 1 }}>
        {/* User Header */}
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2 }}>
          <Avatar
            sx={{
              width: 44,
              height: 44,
              bgcolor: getAvatarColor(post.username),
              fontSize: '1.1rem',
              fontWeight: 600,
            }}
          >
            {post.username.charAt(0).toUpperCase()}
          </Avatar>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="subtitle1" fontWeight={600}>
              {post.username}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {formatTime(post.createdAt)}
            </Typography>
          </Box>
        </Stack>

        {/* Post Text */}
        {post.text && (
          <Typography
            variant="body1"
            sx={{
              mb: post.image ? 2 : 1,
              whiteSpace: 'pre-wrap',
              lineHeight: 1.6,
            }}
          >
            {post.text}
          </Typography>
        )}
      </CardContent>

      {/* Post Image */}
      {post.image && (
        <CardMedia
          component="img"
          image={post.image}
          alt="Post image"
          sx={{
            maxHeight: 400,
            objectFit: 'cover',
          }}
        />
      )}

      {/* Action Buttons */}
      <CardContent sx={{ py: 1 }}>
        <Stack direction="row" alignItems="center" spacing={1}>
          {/* Like Button */}
          <IconButton
            onClick={handleLike}
            sx={{
              color: post.liked ? '#ef4444' : 'text.secondary',
              transition: 'transform 0.2s ease',
              '&:active': {
                transform: 'scale(1.2)',
              },
            }}
          >
            {post.liked ? (
              <FavoriteIcon sx={{ color: '#ef4444' }} />
            ) : (
              <FavoriteBorderIcon />
            )}
          </IconButton>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ minWidth: 32 }}
          >
            {post.likes}
          </Typography>

          {/* Comment Button */}
          <IconButton
            onClick={handleToggleComments}
            sx={{ color: 'text.secondary', ml: 1 }}
          >
            <CommentIcon />
          </IconButton>
          <Typography variant="body2" color="text.secondary">
            {post.comments.length}
          </Typography>
        </Stack>
      </CardContent>

      {/* Collapsible Comments Section */}
      <Collapse in={post.showComments}>
        <Divider />
        <CardContent sx={{ pt: 2, pb: 2 }}>
          {/* Existing Comments */}
          {post.comments.length > 0 && (
            <CommentSection comments={post.comments} />
          )}

          {/* Add Comment Input */}
          <Stack direction="row" spacing={1} alignItems="flex-end">
            <Avatar
              sx={{
                width: 32,
                height: 32,
                bgcolor: user ? getAvatarColor(user.username) : '#9e9e9e',
                fontSize: '0.875rem',
              }}
            >
              {user?.username?.charAt(0).toUpperCase() || 'A'}
            </Avatar>
            <TextField
              fullWidth
              size="small"
              placeholder="Write a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isSubmitting}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 3,
                  bgcolor: 'background.default',
                },
              }}
            />
            <IconButton
              color="primary"
              onClick={handleAddComment}
              disabled={!commentText.trim() || isSubmitting}
              sx={{
                bgcolor: 'primary.main',
                color: 'white',
                '&:hover': {
                  bgcolor: 'primary.dark',
                },
                '&:disabled': {
                  bgcolor: 'action.disabledBackground',
                  color: 'action.disabled',
                },
              }}
            >
              <SendIcon fontSize="small" />
            </IconButton>
          </Stack>
        </CardContent>
      </Collapse>
    </Card>
  );
};

export default PostCard;
