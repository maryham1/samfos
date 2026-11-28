import api from "@/app/src/lib/api";

import type {
  Product,
  ProductsResponse,
  ProductCategory,
} from "@/app/src/types/product";

import type { AdvertisementsResponse } from "@/app/src/types/advertisement";

export async function getPublicProducts(
  category?: ProductCategory,
): Promise<ProductsResponse> {
  const query = category ? `?category=${encodeURIComponent(category)}` : "";

  return api.get<ProductsResponse>(`/products${query}`);
}

export async function getPublicAdvertisements(): Promise<AdvertisementsResponse> {
  return api.get<AdvertisementsResponse>("/advertisements");
}

export async function getPublicProductById(
  productId: string,
): Promise<{ success: boolean; product: Product }> {
  return api.get<{ success: boolean; product: Product }>(
    `/products/${productId}`,
  );
}
