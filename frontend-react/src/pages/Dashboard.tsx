import React, { useState } from 'react';
import {
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Chip,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Refresh,
  Clear,
  Cached,
  Storage,
} from '@mui/icons-material';
import { usePosts } from '../hooks/usePosts';
import { useAuth } from '../hooks/useAuth';
import { PostCard } from '../components/PostCard';
import { Post } from '../types';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export const Dashboard: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [deletingPost, setDeletingPost] = useState<Post | null>(null);

  const {
    posts,
    cachedPosts,
    isLoadingPosts,
    isLoadingCachedPosts,
    isDeletingPost,
    isClearingCache,
    deletePost,
    clearCache,
    refetchPosts,
    refetchCachedPosts,
  } = usePosts();

  React.useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const handleEditPost = (post: Post) => {
    navigate(`/posts/${post.id}/edit`);
  };

  const handleDeletePost = async (post: Post) => {
    if (window.confirm(`Are you sure you want to delete "${post.title}"?`)) {
      try {
        await deletePost(post.id);
        setDeletingPost(null);
      } catch (error) {
        console.error('Delete error:', error);
      }
    }
  };

  const handleClearCache = async () => {
    if (window.confirm('Are you sure you want to clear the cache?')) {
      try {
        await clearCache();
        toast.success('Cache cleared successfully!');
      } catch (error) {
        console.error('Clear cache error:', error);
      }
    }
  };

  const handleRefresh = () => {
    refetchPosts();
    refetchCachedPosts();
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Welcome back, {user?.name}!
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="Refresh Posts">
            <IconButton onClick={handleRefresh} disabled={isLoadingPosts}>
              <Refresh />
            </IconButton>
          </Tooltip>
          <Tooltip title="Clear Cache">
            <IconButton 
              onClick={handleClearCache} 
              disabled={isClearingCache}
              color="warning"
            >
              <Clear />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Storage color="primary" sx={{ mr: 2 }} />
                <Box>
                  <Typography variant="h6">{posts.length}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Posts
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Cached color="secondary" sx={{ mr: 2 }} />
                <Box>
                  <Typography variant="h6">{cachedPosts.length}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Cached Posts
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Typography variant="h6" color="primary">
                  {posts.filter(post => post.user_id === user?.id).length}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                  Your Posts
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Chip
                  label={isLoadingCachedPosts ? 'Loading...' : 'Cache Status'}
                  color={cachedPosts.length > 0 ? 'success' : 'default'}
                  size="small"
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Posts Section */}
      <Box sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h5" component="h2">
            All Posts
          </Typography>
          <Button
            variant="contained"
            onClick={() => navigate('/posts/new')}
            startIcon={<Typography>+</Typography>}
          >
            New Post
          </Button>
        </Box>

        {isLoadingPosts ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : posts.length === 0 ? (
          <Alert severity="info">
            No posts found. Create your first post to get started!
          </Alert>
        ) : (
          <Grid container spacing={2}>
            {posts.map((post) => (
              <Grid item xs={12} md={6} lg={4} key={post.id}>
                <PostCard
                  post={post}
                  onEdit={handleEditPost}
                  onDelete={handleDeletePost}
                  showActions={post.user_id === user?.id}
                />
              </Grid>
            ))}
          </Grid>
        )}
      </Box>

      {/* Cached Posts Section */}
      {cachedPosts.length > 0 && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
            Cached Posts
          </Typography>
          <Alert severity="info" sx={{ mb: 2 }}>
            These posts are served from Redis cache for faster performance.
          </Alert>
          <Grid container spacing={2}>
            {cachedPosts.slice(0, 3).map((post) => (
              <Grid item xs={12} md={6} lg={4} key={`cached-${post.id}`}>
                <PostCard
                  post={post}
                  showActions={false}
                />
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Box>
  );
};
