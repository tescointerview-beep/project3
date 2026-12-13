import {
  PaginatedProductsResponse,
  Product,
  ProductCategory,
  ProductFilterParams,
} from '../models/Product';

export interface IProductRepository {
  getProducts(params: ProductFilterParams): Promise<PaginatedProductsResponse>;
  getProductById(productId: string): Promise<Product>;
  getFeaturedProducts(limit?: number): Promise<readonly Product[]>;
  getCategories(): Promise<readonly ProductCategory[]>;
  getProductCount(): Promise<number>;
}
