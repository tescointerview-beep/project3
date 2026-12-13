import {Draft, PayloadAction, createAsyncThunk, createSlice} from '@reduxjs/toolkit';
import {
  AppError,
  PaginatedProductsResponse,
  Product,
  ProductCategory,
  ProductCategoryId,
  ProductFilterParams,
  ProductSortOption,
} from '../../domain';
import {productRepository} from '../../repository';

export interface ProductsState {
  categories: readonly ProductCategory[];
  featured: readonly Product[];
  items: readonly Product[];
  catalogCount: number;
  totalMatching: number;
  page: number;
  totalPages: number;
  hasMore: boolean;
  filters: {
    category: ProductCategoryId | 'all';
    search: string;
    sortBy: ProductSortOption;
    organicOnly: boolean;
  };
  selectedProduct: Product | null;
  loadingInitial: boolean;
  loadingList: boolean;
  loadingMore: boolean;
  loadingDetail: boolean;
  error: string | null;
}

const initialState: ProductsState = {
  categories: [],
  featured: [],
  items: [],
  catalogCount: 0,
  totalMatching: 0,
  page: 1,
  totalPages: 1,
  hasMore: false,
  filters: {
    category: 'all',
    search: '',
    sortBy: 'featured',
    organicOnly: false,
  },
  selectedProduct: null,
  loadingInitial: false,
  loadingList: false,
  loadingMore: false,
  loadingDetail: false,
  error: null,
};

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof AppError || error instanceof Error) {
    return error.message;
  }
  return fallback;
}

export const fetchInitialCatalog = createAsyncThunk<
  {
    categories: readonly ProductCategory[];
    featured: readonly Product[];
    catalogCount: number;
  },
  void,
  {rejectValue: string}
>('products/fetchInitialCatalog', async (_, {rejectWithValue}) => {
  try {
    const [categories, featured, catalogCount] = await Promise.all([
      productRepository.getCategories(),
      productRepository.getFeaturedProducts(12),
      productRepository.getProductCount(),
    ]);
    return {categories, featured, catalogCount};
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Failed to load catalog'));
  }
});

export const fetchProductsPage = createAsyncThunk<
  {response: PaginatedProductsResponse; append: boolean},
  {params?: ProductFilterParams; append?: boolean} | undefined,
  {state: {products: ProductsState}; rejectValue: string}
>('products/fetchProductsPage', async (arg, {getState, rejectWithValue}) => {
  try {
    const {filters} = getState().products;
    const append = Boolean(arg?.append);
    const mergedParams: ProductFilterParams = {
      category: arg?.params?.category ?? filters.category,
      search: arg?.params?.search ?? filters.search,
      sortBy: arg?.params?.sortBy ?? filters.sortBy,
      organicOnly: arg?.params?.organicOnly ?? filters.organicOnly,
      page: arg?.params?.page ?? 1,
      pageSize: arg?.params?.pageSize ?? 24,
    };

    const response = await productRepository.getProducts(mergedParams);
    return {response, append};
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Failed to load products'));
  }
});

export const fetchProductDetails = createAsyncThunk<
  Product,
  string,
  {rejectValue: string}
>('products/fetchProductDetails', async (productId, {rejectWithValue}) => {
  try {
    return await productRepository.getProductById(productId);
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Failed to load product details'));
  }
});

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setCategoryFilter(state, action: PayloadAction<ProductCategoryId | 'all'>) {
      state.filters.category = action.payload;
    },
    setSearchFilter(state, action: PayloadAction<string>) {
      state.filters.search = action.payload;
    },
    setSortFilter(state, action: PayloadAction<ProductSortOption>) {
      state.filters.sortBy = action.payload;
    },
    toggleOrganicFilter(state) {
      state.filters.organicOnly = !state.filters.organicOnly;
    },
    resetFilters(state) {
      state.filters = {
        category: 'all',
        search: '',
        sortBy: 'featured',
        organicOnly: false,
      };
    },
    clearProductsError(state) {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchInitialCatalog.pending, state => {
        state.loadingInitial = true;
        state.error = null;
      })
      .addCase(fetchInitialCatalog.fulfilled, (state, action) => {
        state.loadingInitial = false;
        state.categories = action.payload.categories as Draft<readonly ProductCategory[]>;
        state.featured = action.payload.featured as Draft<readonly Product[]>;
        state.catalogCount = action.payload.catalogCount;
      })
      .addCase(fetchInitialCatalog.rejected, (state, action) => {
        state.loadingInitial = false;
        state.error = action.payload ?? 'Failed to load catalog';
      })
      .addCase(fetchProductsPage.pending, (state, action) => {
        const append = Boolean(action.meta.arg?.append);
        if (append) {
          state.loadingMore = true;
        } else {
          state.loadingList = true;
        }
        state.error = null;
      })
      .addCase(fetchProductsPage.fulfilled, (state, action) => {
        const {response, append} = action.payload;
        const nextItems = response.items as Draft<readonly Product[]>;
        state.loadingList = false;
        state.loadingMore = false;
        state.items = append ? [...state.items, ...nextItems] : nextItems;
        state.totalMatching = response.total;
        state.page = response.page;
        state.totalPages = response.totalPages;
        state.hasMore = response.hasMore;
      })
      .addCase(fetchProductsPage.rejected, (state, action) => {
        state.loadingList = false;
        state.loadingMore = false;
        state.error = action.payload ?? 'Failed to load products';
      })
      .addCase(fetchProductDetails.pending, state => {
        state.loadingDetail = true;
        state.error = null;
      })
      .addCase(fetchProductDetails.fulfilled, (state, action) => {
        state.loadingDetail = false;
        state.selectedProduct = action.payload;
      })
      .addCase(fetchProductDetails.rejected, (state, action) => {
        state.loadingDetail = false;
        state.error = action.payload ?? 'Failed to load product details';
      });
  },
});

export const {
  setCategoryFilter,
  setSearchFilter,
  setSortFilter,
  toggleOrganicFilter,
  resetFilters,
  clearProductsError,
} = productsSlice.actions;

export default productsSlice.reducer;
