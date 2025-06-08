import axios from 'axios';
import {PROFILE_ENDPOINT} from '../constants/api';
import {ProfileResponse, UpdateProfilePayload} from '../types/profile';
import apiClient from './authService';

export const profileService = {
  getProfile: async (): Promise<ProfileResponse> => {
    const response = await apiClient.get<ProfileResponse>(PROFILE_ENDPOINT);
    return response.data;
  },

  updateProfile: async (
    payload: UpdateProfilePayload,
  ): Promise<ProfileResponse> => {
    try {
      const formData = new FormData();
      formData.append('full_name', payload.full_name);
      formData.append('phone', payload.phone);

      const response = await apiClient.post<ProfileResponse>(
        PROFILE_ENDPOINT,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      );
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error('Error updating profile:', error.response?.data);
        throw new Error(
          error.response?.data.message || 'Failed to update profile',
        );
      }

      console.error('Error updating profile:', error);
      throw new Error('An unexpected error occurred while updating profile.');
    }
  },
};
