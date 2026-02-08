import React from 'react';
import { Box, Typography, Avatar, Stack } from '@mui/material';
import { Comment } from '../services/api';

interface CommentSectionProps {
  comments: Comment[];
}

const CommentSection: React.FC<CommentSectionProps> = ({ comments }) => {
  // Get avatar color based on username
  const getAvatarColor = (name: string): string => {
    const colors = [
      '#1565c0', '#7b1fa2', '#c62828', '#2e7d32',
      '#ef6c00', '#00838f', '#ad1457', '#4527a0',
    ];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  // Format relative time
  const formatTime = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays < 7) return `${diffDays}d`;
    return date.toLocaleDateString();
  };

  if (comments.length === 0) {
    return null;
  }

  return (
    <Box sx={{ mb: 2 }}>
      {comments.map((comment) => (
        <Stack
          key={comment.id}
          direction="row"
          spacing={1.5}
          sx={{
            mb: 1.5,
            '&:last-child': { mb: 0 },
          }}
        >
          <Avatar
            sx={{
              width: 28,
              height: 28,
              bgcolor: getAvatarColor(comment.username),
              fontSize: '0.75rem',
              fontWeight: 600,
            }}
          >
            {comment.username.charAt(0).toUpperCase()}
          </Avatar>
          <Box
            sx={{
              flex: 1,
              bgcolor: 'background.default',
              borderRadius: 2,
              px: 1.5,
              py: 1,
            }}
          >
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography variant="body2" fontWeight={600}>
                {comment.username}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {formatTime(comment.createdAt)}
              </Typography>
            </Stack>
            <Typography variant="body2" sx={{ mt: 0.25 }}>
              {comment.text}
            </Typography>
          </Box>
        </Stack>
      ))}
    </Box>
  );
};

export default CommentSection;
