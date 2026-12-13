import {
  IProductRepository,
  PaginatedProductsResponse,
  Product,
  ProductCategory,
  ProductFilterParams,
} from '../domain';
import {productApi} from '../services';

export class ProductRepository implements IProductRepository {
  public async getProducts(
    params: ProductFilterParams,
  ): Promise<PaginatedProductsResponse> {
    return productApi.fetchProducts(params);
  }

  public async getProductById(productId: string): Promise<Product> {
    return productApi.fetchProductById(productId);
  }

  public async getFeaturedProducts(limit = 12): Promise<readonly Product[]> {
    return productApi.fetchFeaturedProducts(limit);
  }

  public async getCategories(): Promise<readonly ProductCategory[]> {
    return productApi.fetchCategories();
  }

  public async getProductCount(): Promise<number> {
    return productApi.fetchProductCount();
  }
}

export const productRepository: IProductRepository = new ProductRepository();
