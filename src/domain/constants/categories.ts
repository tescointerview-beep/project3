import {ProductCategory} from '../models/Product';

export const PRODUCT_CATEGORIES: readonly ProductCategory[] = [
  {
    id: 'fruits_veg',
    label: 'Fruits & Veg',
    icon: '🥬',
    accentColor: '#E8F5E9',
  },
  {
    id: 'dairy_eggs',
    label: 'Dairy & Eggs',
    icon: '🥛',
    accentColor: '#E3F2FD',
  },
  {
    id: 'bakery',
    label: 'Bakery',
    icon: '🥖',
    accentColor: '#FFF3E0',
  },
  {
    id: 'beverages',
    label: 'Beverages',
    icon: '🧃',
    accentColor: '#FCE4EC',
  },
  {
    id: 'snacks',
    label: 'Snacks',
    icon: '🥨',
    accentColor: '#FFFDE7',
  },
  {
    id: 'pantry',
    label: 'Pantry',
    icon: '🍝',
    accentColor: '#F3E5F5',
  },
  {
    id: 'meat_seafood',
    label: 'Meat & Fish',
    icon: '🥩',
    accentColor: '#FFEBEE',
  },
  {
    id: 'frozen',
    label: 'Frozen',
    icon: '🧊',
    accentColor: '#E0F7FA',
  },
  {
    id: 'household',
    label: 'Household',
    icon: '🧴',
    accentColor: '#ECEFF1',
  },
  {
    id: 'personal_care',
    label: 'Personal Care',
    icon: '🧼',
    accentColor: '#F1F8E9',
  },
];
