import api from "@/app/src/lib/api";
import type {
  Product,
  ProductsResponse,
  ProductResponse,
  InventoryHistoryResponse,
  ProductCategory,
  InventoryMovementType,
} from "@/app/src/types/product";

export interface CreateProductData {
  name: string;
  price: number;
  description: string;
  category: ProductCategory;
  stockQuantity: number;
  productImage: File;
}

export interface UpdateProductData {
  name?: string;
  price?: number;
  description?: string;
  category?: ProductCategory;
  productImage?: File;
}

export interface UpdateStockData {
  type: Extract<InventoryMovementType, "RESTOCK" | "ADJUSTMENT">;
  quantity: number;
  reason?: string;
}

export async function getAdminProducts(): Promise<ProductsResponse> {
  return api.get<ProductsResponse>("/products/admin");
}

export async function getAdminProductById(
  productId: string,
): Promise<ProductResponse> {
  return api.get<ProductResponse>(`/products/admin/${productId}`);
}

export async function createProduct(
  data: CreateProductData,
): Promise<ProductResponse> {
  const formData = new FormData();

  formData.append("name", data.name);
  formData.append("price", String(data.price));
  formData.append("description", data.description);
  formData.append("category", data.category);
  formData.append("stockQuantity", String(data.stockQuantity));
  formData.append("productImage", data.productImage);

  return api.post<ProductResponse>("/products", formData);
}

export async function updateProduct(
  productId: string,
  data: UpdateProductData,
): Promise<ProductResponse> {
  const formData = new FormData();

  if (data.name !== undefined) formData.append("name", data.name);
  if (data.price !== undefined) {
    formData.append("price", String(data.price));
  }
  if (data.description !== undefined) {
    formData.append("description", data.description);
  }
  if (data.category !== undefined) {
    formData.append("category", data.category);
  }
  if (data.productImage) {
    formData.append("productImage", data.productImage);
  }

  return api.patch<ProductResponse>(`/products/admin/${productId}`, formData);
}

export async function updateProductStock(
  productId: string,
  data: UpdateStockData,
): Promise<ProductResponse> {
  return api.patch<ProductResponse>(`/products/admin/${productId}/stock`, data);
}

export async function updateProductPublishStatus(
  productId: string,
  published: boolean,
): Promise<ProductResponse> {
  return api.patch<ProductResponse>(`/products/admin/${productId}/publish`, {
    published,
  });
}

export async function deleteProduct(
  productId: string,
): Promise<{ success: boolean; message: string }> {
  return api.delete<{ success: boolean; message: string }>(
    `/products/admin/${productId}`,
  );
}

export async function getProductInventoryHistory(
  productId: string,
): Promise<InventoryHistoryResponse> {
  return api.get<InventoryHistoryResponse>(
    `/products/admin/${productId}/inventory`,
  );
}
