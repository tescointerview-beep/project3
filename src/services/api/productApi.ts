import {
  ApiResponse,
  PaginatedProductsResponse,
  Product,
  ProductCategory,
  ProductFilterParams,
} from '../../domain';
import {httpClient} from './httpClient';

export const productApi = {
  async fetchProducts(params: ProductFilterParams): Promise<PaginatedProductsResponse> {
    const response = await httpClient.get<ApiResponse<PaginatedProductsResponse>>(
      '/products',
      {params},
    );
    return response.data.data;
  },

  async fetchProductById(productId: string): Promise<Product> {
    const response = await httpClient.get<ApiResponse<Product>>(
      `/products/${productId}`,
    );
    return response.data.data;
  },

  async fetchFeaturedProducts(limit = 12): Promise<readonly Product[]> {
    const response = await httpClient.get<ApiResponse<readonly Product[]>>(
      '/products/featured',
      {params: {limit}},
    );
    return response.data.data;
  },

  async fetchCategories(): Promise<readonly ProductCategory[]> {
    const response = await httpClient.get<ApiResponse<readonly ProductCategory[]>>(
      '/categories',
    );
    return response.data.data;
  },

  async fetchProductCount(): Promise<number> {
    const response = await httpClient.get<ApiResponse<number>>('/products/count');
    return response.data.data;
  },
};
