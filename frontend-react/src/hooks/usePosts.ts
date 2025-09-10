import { useQuery, useMutation, useQueryClient } from 'react-query';
import { apiService } from '../services/api';
import { Post, PostFormData, PostsResponse, PostResponse } from '../types';
import toast from 'react-hot-toast';

export const usePosts = () => {
  const queryClient = useQueryClient();

  // Get all posts
  const {
    data: postsData,
    isLoading: isLoadingPosts,
    error: postsError,
    refetch: refetchPosts,
  } = useQuery<PostsResponse>(
    'posts',
    () => apiService.getPosts(),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      onError: (error: any) => {
        const message = error.response?.data?.message || 'Failed to fetch posts';
        toast.error(message);
      },
    }
  );

  // Get cached posts
  const {
    data: cachedPostsData,
    isLoading: isLoadingCachedPosts,
    refetch: refetchCachedPosts,
  } = useQuery<PostsResponse>(
    'cachedPosts',
    () => apiService.getCachedPosts(),
    {
      staleTime: 1 * 60 * 1000, // 1 minute
      cacheTime: 5 * 60 * 1000, // 5 minutes
      onError: (error: any) => {
        console.warn('Failed to fetch cached posts:', error);
      },
    }
  );

  // Create post mutation
  const createPostMutation = useMutation(
    (data: PostFormData) => apiService.createPost(data),
    {
      onSuccess: (response: PostResponse) => {
        if (response.success) {
          toast.success('Post created successfully!');
          queryClient.invalidateQueries('posts');
          queryClient.invalidateQueries('cachedPosts');
        }
      },
      onError: (error: any) => {
        const message = error.response?.data?.message || 'Failed to create post';
        toast.error(message);
      },
    }
  );

  // Update post mutation
  const updatePostMutation = useMutation(
    ({ id, data }: { id: number; data: PostFormData }) => 
      apiService.updatePost(id, data),
    {
      onSuccess: (response: PostResponse) => {
        if (response.success) {
          toast.success('Post updated successfully!');
          queryClient.invalidateQueries('posts');
          queryClient.invalidateQueries('cachedPosts');
        }
      },
      onError: (error: any) => {
        const message = error.response?.data?.message || 'Failed to update post';
        toast.error(message);
      },
    }
  );

  // Delete post mutation
  const deletePostMutation = useMutation(
    (id: number) => apiService.deletePost(id),
    {
      onSuccess: () => {
        toast.success('Post deleted successfully!');
        queryClient.invalidateQueries('posts');
        queryClient.invalidateQueries('cachedPosts');
      },
      onError: (error: any) => {
        const message = error.response?.data?.message || 'Failed to delete post';
        toast.error(message);
      },
    }
  );

  // Clear cache mutation
  const clearCacheMutation = useMutation(
    () => apiService.clearPostsCache(),
    {
      onSuccess: () => {
        toast.success('Cache cleared successfully!');
        queryClient.invalidateQueries('cachedPosts');
      },
      onError: (error: any) => {
        const message = error.response?.data?.message || 'Failed to clear cache';
        toast.error(message);
      },
    }
  );

  const createPost = (data: PostFormData) => {
    return createPostMutation.mutateAsync(data);
  };

  const updatePost = (id: number, data: PostFormData) => {
    return updatePostMutation.mutateAsync({ id, data });
  };

  const deletePost = (id: number) => {
    return deletePostMutation.mutateAsync(id);
  };

  const clearCache = () => {
    return clearCacheMutation.mutateAsync();
  };

  return {
    // Posts data
    posts: postsData?.data?.posts || [],
    cachedPosts: cachedPostsData?.data?.posts || [],
    
    // Loading states
    isLoadingPosts,
    isLoadingCachedPosts,
    isCreatingPost: createPostMutation.isLoading,
    isUpdatingPost: updatePostMutation.isLoading,
    isDeletingPost: deletePostMutation.isLoading,
    isClearingCache: clearCacheMutation.isLoading,
    
    // Error states
    postsError,
    
    // Actions
    createPost,
    updatePost,
    deletePost,
    clearCache,
    refetchPosts,
    refetchCachedPosts,
  };
};

export const usePost = (id: number) => {
  const queryClient = useQueryClient();

  const {
    data: postData,
    isLoading,
    error,
    refetch,
  } = useQuery<PostResponse>(
    ['post', id],
    () => apiService.getPost(id),
    {
      enabled: !!id,
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      onError: (error: any) => {
        const message = error.response?.data?.message || 'Failed to fetch post';
        toast.error(message);
      },
    }
  );

  const {
    data: cachedPostData,
    isLoading: isLoadingCached,
    refetch: refetchCached,
  } = useQuery<PostResponse>(
    ['cachedPost', id],
    () => apiService.getCachedPost(id),
    {
      enabled: !!id,
      staleTime: 1 * 60 * 1000, // 1 minute
      cacheTime: 5 * 60 * 1000, // 5 minutes
      onError: (error: any) => {
        console.warn('Failed to fetch cached post:', error);
      },
    }
  );

  return {
    post: postData?.data?.post,
    cachedPost: cachedPostData?.data?.post,
    isLoading,
    isLoadingCached,
    error,
    refetch,
    refetchCached,
  };
};
