import api from "@/app/src/lib/api";

import type {
  Advertisement,
  AdvertisementsResponse,
  AdvertisementResponse,
  AdvertisementDeleteResponse,
  CreateAdvertisementData,
  UpdateAdvertisementData,
} from "@/app/src/types/advertisement";

export async function getAdminAdvertisements(): Promise<AdvertisementsResponse> {
  return api.get<AdvertisementsResponse>("/advertisements/admin");
}

export async function getAdvertisementById(
  id: string,
): Promise<AdvertisementResponse> {
  return api.get<AdvertisementResponse>(`/advertisements/admin/${id}`);
}

export async function createAdvertisement(
  data: CreateAdvertisementData,
): Promise<AdvertisementResponse> {
  const formData = new FormData();

  formData.append("title", data.title);
  formData.append("image", data.image);
  formData.append("displayOrder", String(data.displayOrder));

  if (data.description !== undefined) {
    formData.append("description", data.description);
  }

  if (data.link) {
    formData.append("link", data.link);
  }

  return api.post<AdvertisementResponse>("/advertisements/admin", formData);
}

export async function updateAdvertisement(
  id: string,
  data: UpdateAdvertisementData,
): Promise<AdvertisementResponse> {
  const formData = new FormData();

  if (data.title !== undefined) {
    formData.append("title", data.title);
  }

  if (data.description !== undefined) {
    formData.append("description", data.description);
  }

  if (data.image) {
    formData.append("image", data.image);
  }

  if (data.link !== undefined) {
    formData.append("link", data.link);
  }

  if (data.displayOrder !== undefined) {
    formData.append("displayOrder", String(data.displayOrder));
  }

  return api.patch<AdvertisementResponse>(
    `/advertisements/admin/${id}`,
    formData,
  );
}

export async function updateAdvertisementStatus(
  id: string,
  isActive: boolean,
): Promise<AdvertisementResponse> {
  return api.patch<AdvertisementResponse>(
    `/advertisements/admin/${id}/status`,
    { isActive },
  );
}

export async function deleteAdvertisement(
  id: string,
): Promise<AdvertisementDeleteResponse> {
  return api.delete<AdvertisementDeleteResponse>(`/advertisements/admin/${id}`);
}

export async function getPublicAdvertisements(): Promise<AdvertisementsResponse> {
  return api.get<AdvertisementsResponse>("/advertisements");
}
