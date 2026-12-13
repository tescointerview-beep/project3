import {useCallback} from 'react';
import {ProductCategoryId, ProductFilterParams, ProductSortOption} from '../domain';
import {
  clearProductsError,
  fetchInitialCatalog,
  fetchProductDetails,
  fetchProductsPage,
  resetFilters,
  setCategoryFilter,
  setSearchFilter,
  setSortFilter,
  toggleOrganicFilter,
} from '../store';
import {useAppDispatch, useAppSelector} from './useRedux';

export function useProducts() {
  const dispatch = useAppDispatch();
  const productsState = useAppSelector(state => state.products);

  const loadInitialCatalog = useCallback(() => {
    return dispatch(fetchInitialCatalog());
  }, [dispatch]);

  const loadProducts = useCallback(
    (params?: ProductFilterParams, append = false) => {
      return dispatch(fetchProductsPage({params, append}));
    },
    [dispatch],
  );

  const loadNextPage = useCallback(() => {
    if (
      productsState.hasMore &&
      !productsState.loadingMore &&
      !productsState.loadingList
    ) {
      return dispatch(
        fetchProductsPage({
          params: {page: productsState.page + 1},
          append: true,
        }),
      );
    }
    return undefined;
  }, [
    dispatch,
    productsState.hasMore,
    productsState.loadingList,
    productsState.loadingMore,
    productsState.page,
  ]);

  const loadProductDetails = useCallback(
    (productId: string) => {
      return dispatch(fetchProductDetails(productId));
    },
    [dispatch],
  );

  const selectCategory = useCallback(
    (category: ProductCategoryId | 'all') => {
      dispatch(setCategoryFilter(category));
    },
    [dispatch],
  );

  const updateSearch = useCallback(
    (search: string) => {
      dispatch(setSearchFilter(search));
    },
    [dispatch],
  );

  const updateSort = useCallback(
    (sortBy: ProductSortOption) => {
      dispatch(setSortFilter(sortBy));
    },
    [dispatch],
  );

  const toggleOrganic = useCallback(() => {
    dispatch(toggleOrganicFilter());
  }, [dispatch]);

  const clearFilters = useCallback(() => {
    dispatch(resetFilters());
  }, [dispatch]);

  const dismissError = useCallback(() => {
    dispatch(clearProductsError());
  }, [dispatch]);

  return {
    ...productsState,
    loadInitialCatalog,
    loadProducts,
    loadNextPage,
    loadProductDetails,
    selectCategory,
    updateSearch,
    updateSort,
    toggleOrganic,
    clearFilters,
    dismissError,
  };
}
