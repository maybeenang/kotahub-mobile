export interface EventCategoryApi {
  id: string;
  name: string;
}

export interface EventFilterParams {
  search?: string;
  category?: string;
  state?: string; // Optional, for filtering by state
  event_date?: 'all' | 'past' | 'future';
}

export interface EventCategoriesApiResponse {
  status: number;
  message: string;
  data: EventCategoryApi[];
}

export interface EventImageFeature {
  id: string;
  id_events: string;
  s3_slug: string;
  img_title: string | null;
  img_alt: string | null;
  is_feature: '0' | '1';
  created_date: string;
  created_by: string;
  img_url: string;
}

export interface EventItemApi {
  id: string;
  id_users: string;
  max_capacity: string | null;
  max_capacity_display: string;
  price: string;
  event_title: string;
  event_slug: string;
  event_description: string;
  id_ref_indo_global_event_category: string;
  event_start: string;
  event_end: string;
  location: string;
  address: string | null;
  city: string | null;
  country: string | null;
  organizer_name: string | null;
  organizer_email: string | null;
  organizer_phone: string | null;
  no_whatsapp: string | null;
  nama_ref_global: string;
  image_feature?: EventImageFeature | null;
  image_lists?: EventImageFeature[] | null; // Array of image objects
  images?: EventImageFeature[]; // Array of image objects
  event_description_excerpt: string;
  event_type: 'WEEKLY' | 'ONE-TIME';
  event_day: string | null; // Format 'MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY'
  event_date: string | null; // Format 'YYYY-MM-DD'
  event_start_time: string | null; // Format 'HH:mm:ss'
  event_end_time: string | null; // Format 'HH:mm:ss'
  event_schedule: string | null; // Format 'HH:mm:ss - HH:mm:ss'
}

export interface EventListApiResponse {
  status: number;
  message: string;
  page: number;
  limit: number;
  total_pages: number;
  total_data: number;
  data: EventItemApi[];
}

export interface ProcessedEventItem {
  id: string;
  title: string;
  location: string;
  dateFormatted: string; // Tanggal sudah diformat
  imageUrl: string | null;
  categoryName: string; // Nama kategori
  slug: string;
}

export interface EventDetailApiResponse {
  status: number;
  message: string;
  data: EventItemApi; // Objek detail event utama
  recent_event: EventItemApi[]; // Array event terbaru
}

export interface ProcessedEventDetailData {
  mainEvent: ProcessedEventDetail;
  recentEvents: ProcessedEventItem[]; // Gunakan tipe item list yang sudah ada
}

export interface ProcessedEventDetail {
  id: string;
  title: string;
  location: string;
  dateTimeFormatted: string; // Tanggal & Waktu sudah diformat
  description: string;
  imageUrls: string[]; // Semua URL gambar
  categoryName: string;
  slug: string;
  maxCapacity?: string | null; // Optional, bisa null
  organizer?: {
    name: string | null;
    email: string | null;
    phone: string | null;
  };
  address: string | null;
}

export interface CreateEventPayload {
  // basic fields
  event_title: string;
  category: string;
  description: string;
  is_feature?: string;
  file?: {
    uri: string;
    type: string;
    name: string;
  }[];
  image_title?: string[];
  image_alt?: string[];

  // date and time fields
  event_type: 'WEEKLY' | 'ONE-TIME';
  event_start?: string; // Format 'YYYY-MM-DD HH:mm' // required when event type is ONE-TIME
  event_end?: string; // Format 'YYYY-MM-DD HH:mm' // required when event type is ONE-TIME
  event_day?: string; // Format 'MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY' // required when event type is WEEKLY
  event_start_time?: string; // Format 'HH:mm' // required when event type is WEEKLY
  event_end_time?: string; // Format 'HH:mm' // required when event type is WEEKLY

  // location fields
  location: string;
  address?: string; // Alamat lengkap, optional
  city?: string; // City, optional
  country?: string; // Country, optional

  // capacity and registration fields
  max_capacity?: string;
  price: string;

  // organizer fields
  organizer_name?: string;
  organizer_email?: string;
  organizer_phone?: string;
  no_whatsapp?: string; // Nomor WhatsApp, optional
}

export interface UpdateEventPayload extends Omit<CreateEventPayload, 'file'> {
  id: string; // ID event yang akan diperbarui
  event_url?: string; // URL event jika ada
  is_feature?: string; // Make is_feature optional
  file?: {
    uri: string;
    type: string;
    name: string;
  }[];
  image_title?: string[];
  image_alt?: string[];
  images_deleted?: string[]; // Array of image IDs to delete
}

export interface CategoryOption {
  label: string;
  value: string;
}

export interface EventPriceOption {
  id: string;
  name: string;
}

export interface EventPriceApiResponse {
  status: number;
  message: string;
  data: EventPriceOption[];
}

export interface EventOptionsApi {
  id: string;
  label: string;
}

export interface EventOptionsApiResponse {
  status: number;
  message: string;
  data: EventOptionsApi[];
}
