export type ProductCategory =
  | "SOLAR"
  | "ELECTRICAL"
  | "PLUMBING"
  | "HVAC"
  | "FIRE_FIGHTING";

export type ProductAvailability = "IN_STOCK" | "OUT_OF_STOCK";

export type InventoryMovementType =
  | "INITIAL_STOCK"
  | "RESTOCK"
  | "SALE"
  | "RETURN"
  | "ADJUSTMENT";

export interface Product {
  productId: string;
  name: string;
  productImage: string;
  productImagePublicId?: string;
  price: number;
  description: string;
  category: ProductCategory;
  stockQuantity: number;
  availability: ProductAvailability;
  published: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface ProductsResponse {
  success: boolean;
  count: number;
  products: Product[];
}

export interface ProductResponse {
  success: boolean;
  message?: string;
  product: Product;
}

export interface InventoryMovement {
  id: string;
  productId: string;
  type: InventoryMovementType;
  quantity: number;
  reason?: string;
  createdAt: string;
}

export interface InventoryHistoryResponse {
  success: boolean;
  product: {
    productId: string;
    name: string;
    stockQuantity: number;
    availability: ProductAvailability;
  };
  count: number;
  movements: InventoryMovement[];
}