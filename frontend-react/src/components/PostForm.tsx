import React from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  CircularProgress,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { PostFormData, Post } from '../types';

interface PostFormProps {
  initialData?: Post;
  onSubmit: (data: PostFormData) => Promise<void>;
  isLoading?: boolean;
  submitText?: string;
}

export const PostForm: React.FC<PostFormProps> = ({
  initialData,
  onSubmit,
  isLoading = false,
  submitText = 'Create Post',
}) => {
  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    reset,
  } = useForm<PostFormData>({
    defaultValues: {
      title: initialData?.title || '',
      content: initialData?.content || '',
    },
    mode: 'onChange',
  });

  const handleFormSubmit = async (data: PostFormData) => {
    try {
      await onSubmit(data);
      if (!initialData) {
        reset();
      }
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  return (
    <Paper elevation={2} sx={{ p: 3 }}>
      <Typography variant="h5" component="h2" gutterBottom>
        {initialData ? 'Edit Post' : 'Create New Post'}
      </Typography>

      <Box component="form" onSubmit={handleSubmit(handleFormSubmit)}>
        <Controller
          name="title"
          control={control}
          rules={{
            required: 'Title is required',
            minLength: {
              value: 3,
              message: 'Title must be at least 3 characters long',
            },
            maxLength: {
              value: 255,
              message: 'Title must be less than 255 characters',
            },
          }}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label="Post Title"
              variant="outlined"
              margin="normal"
              error={!!errors.title}
              helperText={errors.title?.message}
              disabled={isLoading}
            />
          )}
        />

        <Controller
          name="content"
          control={control}
          rules={{
            required: 'Content is required',
            minLength: {
              value: 10,
              message: 'Content must be at least 10 characters long',
            },
          }}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label="Post Content"
              variant="outlined"
              margin="normal"
              multiline
              rows={6}
              error={!!errors.content}
              helperText={errors.content?.message}
              disabled={isLoading}
            />
          )}
        />

        <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={!isValid || isLoading}
            startIcon={isLoading ? <CircularProgress size={20} /> : null}
            sx={{ minWidth: 120 }}
          >
            {isLoading ? 'Saving...' : submitText}
          </Button>

          {initialData && (
            <Button
              type="button"
              variant="outlined"
              size="large"
              onClick={() => reset()}
              disabled={isLoading}
            >
              Reset
            </Button>
          )}
        </Box>
      </Box>
    </Paper>
  );
};
