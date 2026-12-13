export type ProductCategoryId =
  | 'fruits_veg'
  | 'dairy_eggs'
  | 'bakery'
  | 'beverages'
  | 'snacks'
  | 'pantry'
  | 'meat_seafood'
  | 'frozen'
  | 'household'
  | 'personal_care';

export interface ProductCategory {
  readonly id: ProductCategoryId;
  readonly label: string;
  readonly icon: string;
  readonly accentColor: string;
}

export interface NutritionInfo {
  readonly calories: number;
  readonly proteinGrams: number;
  readonly carbsGrams: number;
  readonly fatGrams: number;
}

export interface Product {
  readonly id: string;
  readonly sku: string;
  readonly name: string;
  readonly brand: string;
  readonly category: ProductCategoryId;
  readonly description: string;
  readonly price: number;
  readonly originalPrice: number | null;
  readonly unit: string;
  readonly rating: number;
  readonly reviewCount: number;
  readonly stock: number;
  readonly isOrganic: boolean;
  readonly isFeatured: boolean;
  readonly badgeText: string | null;
  readonly icon: string;
  readonly imageColor: string;
  readonly nutrition: NutritionInfo;
  readonly origin: string;
}

export type ProductSortOption =
  | 'featured'
  | 'price_asc'
  | 'price_desc'
  | 'rating_desc'
  | 'name_asc';

export interface ProductFilterParams {
  readonly category?: ProductCategoryId | 'all';
  readonly search?: string;
  readonly sortBy?: ProductSortOption;
  readonly organicOnly?: boolean;
  readonly inStockOnly?: boolean;
  readonly page?: number;
  readonly pageSize?: number;
}

export interface PaginatedProductsResponse {
  readonly items: readonly Product[];
  readonly total: number;
  readonly page: number;
  readonly pageSize: number;
  readonly totalPages: number;
  readonly hasMore: boolean;
}
