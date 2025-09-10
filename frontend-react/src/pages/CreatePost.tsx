import React, { useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { usePosts } from '../hooks/usePosts';
import { PostForm } from '../components/PostForm';
import { PostFormData } from '../types';
import { useNavigate } from 'react-router-dom';
import { Box, Typography } from '@mui/material';

export const CreatePost: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const { createPost, isCreatingPost } = usePosts();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (data: PostFormData) => {
    try {
      await createPost(data);
      navigate('/');
    } catch (error) {
      console.error('Create post error:', error);
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Create New Post
      </Typography>
      <PostForm
        onSubmit={handleSubmit}
        isLoading={isCreatingPost}
        submitText="Create Post"
      />
    </Box>
  );
};
