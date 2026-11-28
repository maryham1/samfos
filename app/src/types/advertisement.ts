export interface Advertisement {
  id: string;
  title: string;
  description?: string | null;
  imageUrl: string;
  imagePublicId?: string | null;
  link?: string | null;
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface AdvertisementsResponse {
  success: boolean;
  count: number;
  advertisements: Advertisement[];
}

export interface AdvertisementResponse {
  success: boolean;
  message?: string;
  advertisement: Advertisement;
}

export interface AdvertisementDeleteResponse {
  success: boolean;
  message: string;
}

export interface CreateAdvertisementData {
  title: string;
  description?: string;
  image: File;
  link?: string;
  displayOrder: number;
}

export interface UpdateAdvertisementData {
  title?: string;
  description?: string;
  image?: File;
  link?: string;
  displayOrder?: number;
}

export interface UpdateAdvertisementStatusData {
  isActive: boolean;
}
