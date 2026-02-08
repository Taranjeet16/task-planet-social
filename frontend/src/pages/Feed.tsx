/**
 * Feed Page
 * 
 * Main feed showing all posts with:
 * - AppBar with user menu
 * - Loading skeleton while fetching
 * - Empty state when no posts exist
 * - Error state with retry option
 * - FAB for creating new posts
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Fab,
  Skeleton,
  Stack,
  Menu,
  MenuItem,
  Avatar,
  ListItemIcon,
  Card,
  CardContent,
  Alert,
  Button,
} from '@mui/material';
import {
  Add as AddIcon,
  RocketLaunch as RocketIcon,
  Logout as LogoutIcon,
  Person as PersonIcon,
  SentimentDissatisfied as EmptyIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { usePosts } from '../context/PostContext';
import PostCard from '../components/PostCard';
import CreatePostModal from '../components/CreatePostModal';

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

// ============= Component =============

const Feed: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { posts, isLoading, error, fetchPosts } = usePosts();
  
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  /**
   * Open user menu dropdown
   */
  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  /**
   * Close user menu dropdown
   */
  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  /**
   * Logout and redirect to login page
   */
  const handleLogout = () => {
    handleMenuClose();
    logout();
    navigate('/login', { replace: true });
  };

  /**
   * Render loading skeleton while fetching posts
   */
  const renderSkeleton = () => (
    <>
      {[1, 2, 3].map((i) => (
        <Card key={i} sx={{ mb: 2 }}>
          <CardContent>
            <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
              <Skeleton variant="circular" width={44} height={44} />
              <Box sx={{ flex: 1 }}>
                <Skeleton width="40%" height={20} />
                <Skeleton width="25%" height={16} />
              </Box>
            </Stack>
            <Skeleton width="100%" height={20} sx={{ mb: 1 }} />
            <Skeleton width="80%" height={20} />
          </CardContent>
          <Skeleton variant="rectangular" height={200} />
          <CardContent>
            <Stack direction="row" spacing={2}>
              <Skeleton width={60} height={24} />
              <Skeleton width={60} height={24} />
            </Stack>
          </CardContent>
        </Card>
      ))}
    </>
  );

  /**
   * Render empty state when no posts exist
   */
  const renderEmptyState = () => (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        py: 8,
        px: 3,
        textAlign: 'center',
      }}
    >
      <Box
        sx={{
          width: 80,
          height: 80,
          borderRadius: '50%',
          bgcolor: 'background.paper',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 3,
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
        }}
      >
        <EmptyIcon sx={{ fontSize: 40, color: 'text.secondary' }} />
      </Box>
      <Typography variant="h6" fontWeight={600} sx={{ mb: 1 }}>
        No posts yet
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Be the first to share something with the community!
      </Typography>
    </Box>
  );

  /**
   * Render error state with retry button
   */
  const renderError = () => (
    <Box sx={{ py: 4 }}>
      <Alert 
        severity="error" 
        sx={{ mb: 2, borderRadius: 2 }}
        action={
          <Button 
            color="inherit" 
            size="small" 
            startIcon={<RefreshIcon />}
            onClick={fetchPosts}
          >
            Retry
          </Button>
        }
      >
        {error}
      </Alert>
    </Box>
  );

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* App Bar */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          bgcolor: 'background.paper',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Toolbar>
          {/* Logo */}
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 2,
              background: 'linear-gradient(135deg, #1565c0 0%, #5e92f3 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mr: 1.5,
            }}
          >
            <RocketIcon sx={{ fontSize: 20, color: 'white' }} />
          </Box>
          <Typography
            variant="h6"
            fontWeight={700}
            color="text.primary"
            sx={{ flexGrow: 1 }}
          >
            TaskPlanet Social
          </Typography>
          
          {/* User Menu */}
          <IconButton onClick={handleMenuOpen} aria-label="user menu">
            <Avatar
              sx={{
                width: 36,
                height: 36,
                bgcolor: user ? getAvatarColor(user.username) : '#9e9e9e',
                fontSize: '0.95rem',
                fontWeight: 600,
              }}
            >
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </Avatar>
          </IconButton>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            PaperProps={{
              sx: {
                borderRadius: 2,
                minWidth: 180,
                mt: 1,
              },
            }}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          >
            <MenuItem disabled>
              <ListItemIcon>
                <PersonIcon fontSize="small" />
              </ListItemIcon>
              {user?.username}
            </MenuItem>
            <MenuItem onClick={handleLogout}>
              <ListItemIcon>
                <LogoutIcon fontSize="small" />
              </ListItemIcon>
              Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      {/* Feed Content */}
      <Container maxWidth="sm" sx={{ pt: 10, pb: 10 }}>
        {isLoading ? (
          renderSkeleton()
        ) : error && posts.length === 0 ? (
          renderError()
        ) : posts.length === 0 ? (
          renderEmptyState()
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} />)
        )}
      </Container>

      {/* Floating Action Button */}
      <Fab
        color="secondary"
        aria-label="create post"
        onClick={() => setIsCreateModalOpen(true)}
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          width: 60,
          height: 60,
        }}
      >
        <AddIcon sx={{ fontSize: 28 }} />
      </Fab>

      {/* Create Post Modal */}
      <CreatePostModal
        open={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </Box>
  );
};

export default Feed;
