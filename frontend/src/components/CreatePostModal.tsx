/**
 * Create Post Modal
 *
 * Features:
 * - Text and/or image post creation
 * - Image preview before submission
 * - Cloudinary image upload
 * - Validation: at least text or image required
 * - Loading state while posting
 * - Error handling with user feedback
 */

import React, { useState, useRef } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  IconButton,
  Typography,
  Avatar,
  Stack,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  Close as CloseIcon,
  Image as ImageIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { usePosts } from '../context/PostContext';
import { useAuth } from '../context/AuthContext';
import { uploadToCloudinary } from '../utils/cloudinary';

// ============= Helper Functions =============

const getAvatarColor = (name: string): string => {
  const colors = [
    '#1565c0', '#7b1fa2', '#c62828', '#2e7d32',
    '#ef6c00', '#00838f', '#ad1457', '#4527a0',
  ];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
};

// ============= Props =============

interface CreatePostModalProps {
  open: boolean;
  onClose: () => void;
}

// ============= Component =============

const CreatePostModal: React.FC<CreatePostModalProps> = ({ open, onClose }) => {
  const { addPost, isCreating } = usePosts();
  const { user } = useAuth();

  // Form state
  const [text, setText] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasContent = text.trim() || imageFile;

  /**
   * Handle image file selection
   */
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5MB');
      return;
    }

    // Create preview
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
    setImageFile(file);
    setError('');
  };

  /**
   * Remove selected image
   */
  const handleRemoveImage = () => {
    if (imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
    setImagePreview('');
    setImageFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  /**
   * Submit post
   */
  const handleSubmit = async () => {
    setError('');

    if (!hasContent) {
      setError('Please add some text or an image');
      return;
    }

    try {
      let imageUrl = '';

      // Upload image to Cloudinary if exists
      if (imageFile) {
        imageUrl = await uploadToCloudinary(imageFile);
      }

      await addPost(text.trim(), imageUrl);

      resetForm();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create post');
    }
  };

  /**
   * Reset form
   */
  const resetForm = () => {
    setText('');
    handleRemoveImage();
    setError('');
  };

  const handleClose = () => {
    if (!isCreating) {
      resetForm();
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Typography variant="h6" fontWeight={600}>
          Create Post
        </Typography>
        <IconButton onClick={handleClose} disabled={isCreating}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        {/* User Info */}
        <Stack direction="row" spacing={1.5} sx={{ mb: 2 }}>
          <Avatar
            sx={{
              bgcolor: user ? getAvatarColor(user.username) : '#9e9e9e',
              fontWeight: 600,
            }}
          >
            {user?.username?.charAt(0).toUpperCase()}
          </Avatar>
          <Box>
            <Typography fontWeight={600}>{user?.username}</Typography>
            <Typography variant="caption" color="text.secondary">
              Sharing with everyone
            </Typography>
          </Box>
        </Stack>

        {error && <Alert severity="error">{error}</Alert>}

        {/* Text */}
        <TextField
          fullWidth
          multiline
          rows={4}
          placeholder="What's on your mind?"
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={isCreating}
          sx={{ my: 2 }}
        />

        {/* Image Preview */}
        {imagePreview && (
          <Box sx={{ position: 'relative', mb: 2 }}>
            <img
              src={imagePreview}
              alt="Preview"
              style={{
                width: '100%',
                maxHeight: 300,
                objectFit: 'cover',
                borderRadius: 8,
              }}
            />
            <IconButton
              onClick={handleRemoveImage}
              sx={{
                position: 'absolute',
                top: 8,
                right: 8,
                bgcolor: 'rgba(0,0,0,0.6)',
                color: '#fff',
              }}
            >
              <DeleteIcon />
            </IconButton>
          </Box>
        )}

        {/* Image Picker */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={handleImageSelect}
        />

        <Button
          variant="outlined"
          startIcon={<ImageIcon />}
          onClick={() => fileInputRef.current?.click()}
          disabled={isCreating}
          fullWidth
        >
          Add Image
        </Button>
      </DialogContent>

      <DialogActions sx={{ p: 3 }}>
        <Button onClick={handleClose} disabled={isCreating}>
          Cancel
        </Button>
        <Button
          variant="contained"
          disabled={!hasContent || isCreating}
          onClick={handleSubmit}
        >
          {isCreating ? <CircularProgress size={22} /> : 'Post'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CreatePostModal;
