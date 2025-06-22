import {AxiosResponse} from 'axios';
import {ImageFeature} from '../types/blog';
import apiClient from './authService';
import {HOME_ENDPOINT} from '../constants/api';

export interface HomeJob {
  id: string;
  is_paid: '0' | '1' | null;
  is_paid_display: string;
  jobs_judul: string;
  jobs_slug: string;
  jobs_location_city: string;
  jobs_location_state: string;
  jobs_location_country: string;
  jobs_post_exp_date: string;
  salary_tipe: string;
  salary_range_start: string;
  salary_range_end: string;
  salary_currency: string;
  biz_name: string;
}

export interface HomeRestaurant {
  id: string;
  id_biz: string;
  biz_location_slug: string;
  city: string;
  state_province: string;
  is_main: '0' | '1' | null;
  biz_name: string;
  image_feature: ImageFeature;
  rating_location: number;
}

export interface HomeLawyer {
  id: string;
  id_biz: string;
  biz_location_slug: string;
  city: string;
  state_province: string;
  is_main: string;
  biz_name: string;
  image_feature: ImageFeature;
  rating_location: number;
}

export interface HomeBlog {
  id: string;
  id_company: string;
  blog_title: string;
  blog_slug: string;
  blog_content: string;
  created_date: string;
  created_by: string;
  del_date: string | null;
  del_by: string | null;
  categories: string;
  image_feature: ImageFeature;
  blog_content_excerpt: string;
}

export interface HomeData {
  lists_jobs: HomeJob[];
  lists_restaurants: HomeRestaurant[];
  lists_lawyers: HomeLawyer[];
  lists_blog: HomeBlog[];
}

export interface HomeDataResponse {
  status: number;
  message: string;
  data: HomeData;
}

export const homeService = {
  getHomeData: async (): Promise<HomeDataResponse> => {
    try {
      const response: AxiosResponse<HomeDataResponse> = await apiClient.get(
        HOME_ENDPOINT,
      );

      if (response.status === 200) {
        return response.data;
      } else {
        throw new Error(`Error: ${response.status || 'Unknown status'}`);
      }
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to fetch home data: ${error.message}`);
      }

      throw new Error('Failed to fetch home data: Unknown error');
    }
  },
};
