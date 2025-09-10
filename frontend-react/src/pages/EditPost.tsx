import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { usePost } from '../hooks/usePosts';
import { PostForm } from '../components/PostForm';
import { PostFormData } from '../types';
import { Box, Typography, CircularProgress, Alert } from '@mui/material';

export const EditPost: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuth();
  const { post, isLoading, updatePost, isUpdatingPost } = usePost(parseInt(id || '0'));
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (post && user && post.user_id !== user.id) {
      navigate('/');
    }
  }, [post, user, navigate]);

  const handleSubmit = async (data: PostFormData) => {
    if (!id) return;
    
    try {
      await updatePost(parseInt(id), data);
      navigate('/');
    } catch (error) {
      console.error('Update post error:', error);
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!post) {
    return (
      <Alert severity="error">
        Post not found or you don't have permission to edit it.
      </Alert>
    );
  }

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Edit Post
      </Typography>
      <PostForm
        initialData={post}
        onSubmit={handleSubmit}
        isLoading={isUpdatingPost}
        submitText="Update Post"
      />
    </Box>
  );
};
