import axios, {AxiosResponse} from 'axios';
// @ts-ignore
import qs from 'qs';
import {
  ADMIN_FORUM_CREATE_ENDPOINT,
  ADMIN_FORUM_LIST_ENDPOINT,
  DEFAULT_FORUM_LIMIT,
  FORUM_CATEGORIES_ENDPOINT,
  FORUM_LIST_ENDPOINT,
  USER_FORUM_CATEGORIES_ENDPOINT,
  ADMIN_FORUM_UPDATE_ENDPOINT,
  ADMIN_FORUM_DELETE_ENDPOINT,
  ADMIN_FORUM_REPLY_ENDPOINT,
  ADMIN_FORUM_REPLY_DATA_ENDPOINT,
} from '../constants/api'; // Ganti ke DEFAULT_FORUM_LIMIT
import type {
  ForumCategoriesApiResponse,
  ForumCategoryApi,
  ForumListApiResponse,
  ForumDetailApiResponse,
  CreateForumPayload,
  UpdateForumPayload,
  ForumReply,
  ForumFilterParams,
  ForumReplyPayload,
} from '../types/forum';
import apiClient from './authService';
import {
  ALL_FORUM_CATEGORY_PLACEHOLDER,
  MY_FORUM_CATEGORY_PLACEHOLDER,
} from '../hooks/useForumQuery';
import {useAuthStore} from '../store/useAuthStore';
import {ForumReplyResponse} from '../types/forum';

// Fetch Kategori Forum
export const fetchForumCategoriesApi = async (): Promise<
  ForumCategoryApi[]
> => {
  try {
    const response = await apiClient.get<ForumCategoriesApiResponse>(
      FORUM_CATEGORIES_ENDPOINT,
    );
    if (response.data?.status === 200 && Array.isArray(response.data.data)) {
      return response.data.data;
    } else {
      throw new Error(
        response.data?.message || 'Failed to fetch forum categories',
      );
    }
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(
        error.response.data?.message || 'Failed to fetch categories',
      );
    }

    throw new Error('Network error or failed to connect');
  }
};

// Fetch List Forum (pagination & filter category ID)
export const fetchForumTopicsApi = async (
  {pageParam = 1},
  filter: ForumFilterParams,
): Promise<ForumListApiResponse> => {
  const isLoggedIn = useAuthStore.getState().isLoggedIn;

  try {
    const params: Record<string, string | number> = {
      page: pageParam,
      limit: DEFAULT_FORUM_LIMIT,
      search: filter.search || '',
    };

    if (
      filter.categories === MY_FORUM_CATEGORY_PLACEHOLDER.name &&
      isLoggedIn
    ) {
      // Use admin_forum endpoint for "Forum Saya"
      const response = await apiClient.get<ForumListApiResponse>(
        ADMIN_FORUM_LIST_ENDPOINT,
        {params},
      );
      return response.data;
    }

    params.categories = filter.categories || '';

    if (
      filter.categories?.trim() === ALL_FORUM_CATEGORY_PLACEHOLDER.name.trim()
    ) {
      delete params.categories;
    }

    const response = await apiClient.get<ForumListApiResponse>(
      FORUM_LIST_ENDPOINT,
      {
        params,
      },
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching forum topics:', error);
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(
        error.response.data?.message || 'Failed to fetch forum topics',
      );
    }
    throw new Error('Network error or failed to connect');
  }
};

export const fetchForumDetailApi = async (
  forumId: string,
): Promise<ForumDetailApiResponse> => {
  try {
    const response = await apiClient.get<ForumDetailApiResponse>(
      FORUM_LIST_ENDPOINT,
      {
        params: {id: forumId},
      },
    );
    if (response.data?.status === 200 && response.data.data) {
      return response.data;
    } else {
      throw new Error(
        response.data?.message || `Failed to fetch forum detail: ${forumId}`,
      );
    }
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(
        error.response.data?.message ||
          `Failed to fetch forum detail: ${forumId}`,
      );
    }

    throw new Error('Network error or failed to connect');
  }
};

export const adminForumReplyApi = async (payload: ForumReplyPayload) => {
  try {
    const formData = new FormData();
    formData.append('id_forum', payload.id_forum);
    formData.append('reply_content', payload.reply_content);

    // Handle image uploads if present
    if (payload.images && payload.images.length > 0) {
      payload.images.forEach(image => {
        formData.append('images[]', {
          name: image.name,
          type: image.type,
          uri: image.uri,
        });
      });
    }

    return await apiClient.post(ADMIN_FORUM_REPLY_ENDPOINT, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  } catch (error) {
    console.log('Error response:', error);
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(
        error.response.data?.message || 'Failed to post forum reply',
      );
    }

    throw new Error('Network error or failed to connect');
  }
};

export const adminFetchForumDetailApi = async (
  forumId: string,
): Promise<ForumDetailApiResponse> => {
  try {
    const response = await apiClient.get<ForumDetailApiResponse>(
      ADMIN_FORUM_LIST_ENDPOINT,
      {
        params: {id: forumId},
      },
    );
    if (response.data?.status === 200 && response.data.data) {
      return response.data;
    } else {
      throw new Error(response.data?.message || 'Failed to fetch forum detail');
    }
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(
        error.response.data?.message || 'Failed to fetch forum detail',
      );
    }

    throw new Error('Network error or failed to connect');
  }
};

export const adminCreateForumApi = (
  payload: CreateForumPayload,
): Promise<AxiosResponse> => {
  console.log('Creating forum with payload:', payload);
  const formData = new FormData();
  formData.append('forum_title', payload.forum_title);
  formData.append('forum_content', payload.forum_content);

  if (payload.images.length > 0) {
    payload.images.forEach(image => {
      formData.append('images[]', {
        name: image.name,
        type: image.type,
        uri: image.uri,
      });

      formData.append('imege_title[]', image.name);
      formData.append('image_alt[]', image.name);
    });

    formData.append('is_feature', payload.is_feature || payload.images[0].name);
  }

  payload.category.forEach(catId => {
    formData.append('category[]', catId);
  });

  console.log(formData);

  return apiClient.post(ADMIN_FORUM_CREATE_ENDPOINT, formData, {
    headers: {'Content-Type': 'multipart/form-data'},
  });
};

export const adminUpdateForumApi = (
  payload: UpdateForumPayload,
): Promise<AxiosResponse> => {
  try {
    const formData = new FormData();
    formData.append('id', payload.id);
    formData.append('forum_title', payload.forum_title);
    formData.append('forum_content', payload.forum_content);

    const slug = payload.forum_title.replace(/\s+/g, '-').toLowerCase();
    formData.append('forum_slug', slug);

    if (payload.images.length > 0) {
      payload.images.forEach(image => {
        formData.append('images[]', {
          name: image.name,
          type: image.type,
          uri: image.uri,
        });
      });
    }

    payload.category.forEach(catId => {
      formData.append('category[]', catId);
    });
    console.log('FormData:', formData);

    return apiClient.post(ADMIN_FORUM_UPDATE_ENDPOINT, formData, {
      headers: {'Content-Type': 'multipart/form-data'},
    });
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      console.error('Error response:', error.response.data);
    }

    throw new Error('Failed to update forum');
  }
};

export const adminDeleteForumApi = (formId: string): Promise<AxiosResponse> => {
  const data = qs.stringify({id: formId});

  return apiClient.request({
    method: 'DELETE',
    url: ADMIN_FORUM_DELETE_ENDPOINT,
    data,
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });
};

export const formatForumDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch (e) {
    return dateString;
  }
};

// Fetch User's Forum Categories
export const fetchUserForumCategoriesApi = async (): Promise<
  ForumCategoryApi[]
> => {
  try {
    const response = await apiClient.get<ForumCategoriesApiResponse>(
      USER_FORUM_CATEGORIES_ENDPOINT,
    );
    if (response.data?.status === 200 && Array.isArray(response.data.data)) {
      return response.data.data;
    } else {
      throw new Error(
        response.data?.message || 'Failed to fetch user forum categories',
      );
    }
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(
        error.response.data?.message || 'Failed to fetch user categories',
      );
    }
    throw new Error('Network error or failed to connect');
  }
};

export const fetchReplyDataApi = async (
  forumId: string,
): Promise<ForumReply[]> => {
  try {
    const response = await apiClient.get<ForumReplyResponse>(
      ADMIN_FORUM_REPLY_DATA_ENDPOINT,
      {
        params: {id_forum: forumId},
      },
    );

    if (response.status === 200 && response.data.data) {
      return response.data.data || [];
    }
    throw new Error(
      // @ts-ignore
      response.data?.message || `Failed to fetch replies for forum: ${forumId}`,
    );
  } catch (error) {
    console.error('Error fetching forum replies:', error);
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(
        error.response.data?.message ||
          `Failed to fetch replies for forum: ${forumId}`,
      );
    }

    throw new Error('Network error or failed to connect');
  }
};

export const deleteForumReplyApi = async (id: string): Promise<void> => {
  try {
    const data = qs.stringify({id});

    return apiClient.request({
      method: 'DELETE',
      url: ADMIN_FORUM_REPLY_DATA_ENDPOINT,
      data,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(
        error.response.data?.message || `Failed to delete reply with ID: ${id}`,
      );
    }

    throw new Error('Network error or failed to connect');
  }
};

export const formatContentHtml = (html: string): string => {
  // Remove unwanted tags and attributes
  const cleanHtml = html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '') // Remove script tags
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '') // Remove style tags
    .replace(/<[^>]+(style|on\w+)=["'][^"']*["']/gi, '')
    .replace(/<iframe[^>]*>[\s\S]*?<\/iframe>/gi, ''); // Remove inline styles and event handlers
  // make max length
  const maxLength = 500;
  if (cleanHtml.length > maxLength) {
    // get latest closing tag
    const closingTagIndex = cleanHtml.lastIndexOf('</');

    if (closingTagIndex !== -1) {
      if (closingTagIndex > maxLength) {
        return cleanHtml.slice(0, maxLength) + '...';
      } else {
        const lastTag = cleanHtml.slice(closingTagIndex);
        const lastTagIndex = cleanHtml.indexOf(lastTag);
        const lastTagCloseIndex = cleanHtml.indexOf('>', lastTagIndex);
        const lastTagClose = cleanHtml.slice(lastTagCloseIndex + 1);
        return cleanHtml.slice(0, lastTagIndex) + lastTagClose + '...';
      }
    }
    return cleanHtml.slice(0, maxLength) + '...';
  }

  return cleanHtml;
};

export const getReplyCount = (replies: ForumReply[] | undefined): number => {
  if (!replies || replies.length === 0) {
    return 0;
  }

  return replies.length;
};
