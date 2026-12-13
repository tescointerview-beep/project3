import {
  NutritionInfo,
  PRODUCT_CATEGORIES,
  Product,
  ProductCategoryId,
} from '../../domain';

interface CategoryTemplate {
  readonly baseNames: readonly string[];
  readonly variants: readonly string[];
  readonly brands: readonly string[];
  readonly units: readonly string[];
  readonly icons: readonly string[];
  readonly origins: readonly string[];
  readonly minPrice: number;
  readonly maxPrice: number;
  readonly nutritionBase: NutritionInfo;
}

const CATEGORY_TEMPLATES: Record<ProductCategoryId, CategoryTemplate> = {
  fruits_veg: {
    baseNames: [
      'Honeycrisp Apples',
      'Hass Avocados',
      'Baby Spinach',
      'Vine Tomatoes',
      'Cavendish Bananas',
      'Blueberries',
      'Red Bell Peppers',
      'English Cucumbers',
      'Sweet Strawberries',
      'Broccoli Crowns',
    ],
    variants: ['Fresh Picked', 'Farm Direct', 'Heritage Selection'],
    brands: ['GreenValley Farms', 'OrchardPure', 'SunHarvest'],
    units: ['500 g', '1 kg', '250 g', '4 pcs', '1 bunch'],
    icons: ['🍎', '🥑', '🥬', '🍅', '🍌', '🫐', '🫑', '🥒', '🍓', '🥦'],
    origins: ['California, USA', 'Washington, USA', 'Oregon, USA'],
    minPrice: 1.99,
    maxPrice: 7.49,
    nutritionBase: {calories: 65, proteinGrams: 2, carbsGrams: 14, fatGrams: 1},
  },
  dairy_eggs: {
    baseNames: [
      'Whole Milk',
      'Greek Yogurt',
      'Pasture-Raised Eggs',
      'Aged Cheddar',
      'Cultured Butter',
      'Oat Barista Blend',
      'Mozzarella Pearls',
      'Cottage Cheese',
      'Almond Milk Unsweetened',
      'Kefir Probiotic Drink',
    ],
    variants: ['Grass-Fed', 'Artisan Reserve', 'Classic Daily'],
    brands: ['MeadowGold', 'CloverFields', 'PurePasture'],
    units: ['1 L', '500 g', '12 pcs', '250 g', '750 ml'],
    icons: ['🥛', '🥣', '🥚', '🧀', '🧈', '🥛', '🧀', '🥣', '🥛', '🍶'],
    origins: ['Wisconsin, USA', 'Vermont, USA', 'California, USA'],
    minPrice: 2.79,
    maxPrice: 8.99,
    nutritionBase: {calories: 140, proteinGrams: 9, carbsGrams: 8, fatGrams: 7},
  },
  bakery: {
    baseNames: [
      'Sourdough Boule',
      'Butter Croissants',
      'Multigrain Loaf',
      'Brioche Burger Buns',
      'Everything Bagels',
      'Ciabatta Rolls',
      'Cinnamon Swirl Bread',
      'Focaccia Rosemary',
      'Whole Wheat Pita',
      'French Baguette',
    ],
    variants: ['Stone-Baked', 'Morning Fresh', 'Artisanal'],
    brands: ['Hearth & Crumb', 'Boulangerie Co.', 'GoldenCrust'],
    units: ['450 g', '4 pcs', '600 g', '6 pcs', '350 g'],
    icons: ['🍞', '🥐', '🥖', '🍔', '🥯', '🥖', '🍞', '🫓', '🫓', '🥖'],
    origins: ['Local Bakery', 'Portland, USA', 'San Francisco, USA'],
    minPrice: 2.49,
    maxPrice: 6.99,
    nutritionBase: {calories: 230, proteinGrams: 7, carbsGrams: 42, fatGrams: 4},
  },
  beverages: {
    baseNames: [
      'Cold-Pressed Orange Juice',
      'Sparkling Mineral Water',
      'Single-Origin Cold Brew',
      'Matcha Green Tea',
      'Ginger Kombucha',
      'Coconut Water',
      'Tart Cherry Juice',
      'Herbal Chamomile Infusion',
      'Electrolyte Citrus Drink',
      'Artisan Root Beer',
    ],
    variants: ['No Added Sugar', 'Cold-Filtered', 'Reserve Blend'],
    brands: ['PurePress', 'AquaVibe', 'RoastCraft'],
    units: ['1 L', '500 ml', '4 x 330 ml', '750 ml', '6 x 355 ml'],
    icons: ['🍊', '🫧', '☕', '🍵', '🧃', '🥥', '🍒', '🫖', '🥤', '🧋'],
    origins: ['Florida, USA', 'Colorado, USA', 'Seattle, USA'],
    minPrice: 2.29,
    maxPrice: 9.49,
    nutritionBase: {calories: 85, proteinGrams: 1, carbsGrams: 20, fatGrams: 0},
  },
  snacks: {
    baseNames: [
      'Sea Salt Kettle Chips',
      'Roasted Almonds',
      'Dark Chocolate Bark',
      'White Cheddar Popcorn',
      'Hummus & Pretzel Pack',
      'Trail Mix Deluxe',
      'Crispy Chickpea Puffs',
      'Oat & Honey Granola Bars',
      'Tortilla Lime Chips',
      'Cashew Butter Bites',
    ],
    variants: ['Lightly Salted', 'Small Batch', 'Crunch Edition'],
    brands: ['CrunchCraft', 'NutriBite', 'SummitSnacks'],
    units: ['200 g', '300 g', '150 g', '6 bars', '250 g'],
    icons: ['🥔', '🌰', '🍫', '🍿', '🥨', '🥜', '🫘', '🍪', '🌮', '🍯'],
    origins: ['Texas, USA', 'California, USA', 'Michigan, USA'],
    minPrice: 2.49,
    maxPrice: 8.49,
    nutritionBase: {calories: 190, proteinGrams: 5, carbsGrams: 21, fatGrams: 10},
  },
  pantry: {
    baseNames: [
      'Extra Virgin Olive Oil',
      'Bronze-Die Spaghetti',
      'San Marzano Tomatoes',
      'Basmati Aged Rice',
      'Wildflower Raw Honey',
      'Organic Black Beans',
      'Creamy Peanut Butter',
      'Balsamic Vinegar Modena',
      'Quinoa Tri-Color',
      'Coconut Milk Culinary',
    ],
    variants: ['Chef Reserve', 'Pantry Essential', 'First Harvest'],
    brands: ['TerraGusto', 'HarvestGrain', 'Mediterra'],
    units: ['500 ml', '500 g', '400 g', '1 kg', '350 g'],
    icons: ['🫒', '🍝', '🥫', '🍚', '🍯', '🫘', '🥜', '🍾', '🌾', '🥥'],
    origins: ['Italy', 'California, USA', 'India'],
    minPrice: 2.19,
    maxPrice: 14.99,
    nutritionBase: {calories: 210, proteinGrams: 6, carbsGrams: 28, fatGrams: 8},
  },
  meat_seafood: {
    baseNames: [
      'Wild Alaskan Salmon Fillet',
      'Free-Range Chicken Breast',
      'Grass-Fed Ground Beef',
      'Jumbo Peeled Shrimp',
      'Turkey Breast Cutlets',
      'Pork Tenderloin Medallions',
      'Atlantic Cod Loins',
      'Herb Marinated Chicken Thighs',
      'Dry-Aged Ribeye Steak',
      'Smoked Turkey Bacon',
    ],
    variants: ['Butcher Cut', 'Responsibly Sourced', 'Chef Trimmed'],
    brands: ['HarborCatch', 'PrairieRanch', 'PrimeButcher'],
    units: ['400 g', '500 g', '450 g', '350 g', '300 g'],
    icons: ['🐟', '🍗', '🥩', '🍤', '🦃', '🥓', '🐠', '🍗', '🥩', '🥓'],
    origins: ['Alaska, USA', 'Iowa, USA', 'Maine, USA'],
    minPrice: 5.99,
    maxPrice: 21.99,
    nutritionBase: {calories: 220, proteinGrams: 26, carbsGrams: 0, fatGrams: 12},
  },
  frozen: {
    baseNames: [
      'Wild Berry Smoothie Mix',
      'Wood-Fired Margherita Pizza',
      'Edamame Shelled Pods',
      'Vegetable Gyoza Dumplings',
      'Madagascar Vanilla Gelato',
      'Sweet Corn Kernels',
      'Crispy Sweet Potato Fries',
      'Acai Puree Packs',
      'Spinach Ravioli',
      'Mango Chunks Frozen',
    ],
    variants: ['Flash-Frozen', 'Quick Meal', 'Family Pack'],
    brands: ['FrostPeak', 'ArtisanFreeze', 'NordicHarvest'],
    units: ['450 g', '400 g', '500 g', '473 ml', '600 g'],
    icons: ['🫐', '🍕', '🫛', '🥟', '🍨', '🌽', '🍟', '🟣', '🥟', '🥭'],
    origins: ['Washington, USA', 'Illinois, USA', 'Oregon, USA'],
    minPrice: 3.29,
    maxPrice: 10.99,
    nutritionBase: {calories: 175, proteinGrams: 6, carbsGrams: 26, fatGrams: 5},
  },
  household: {
    baseNames: [
      'Plant-Based Laundry Liquid',
      'Citrus Dishwashing Gel',
      'Recycled Paper Towels',
      'Bamboo Bath Tissue',
      'All-Purpose Lavender Spray',
      'Compostable Trash Bags',
      'Dishwasher Power Pods',
      'Glass & Mirror Cleaner',
      'Natural Dryer Sheets',
      'Microfiber Cleaning Cloths',
    ],
    variants: ['Eco-Concentrate', 'Sensitive Formula', 'Value Pack'],
    brands: ['EcoHome', 'PureNest', 'GreenSweep'],
    units: ['1.5 L', '750 ml', '6 rolls', '12 rolls', '30 pcs'],
    icons: ['🧺', '🍽️', '🧻', '🧻', '🧴', '🗑️', '🫧', '✨', '🌸', '🧽'],
    origins: ['Minnesota, USA', 'Oregon, USA', 'Ohio, USA'],
    minPrice: 3.49,
    maxPrice: 15.99,
    nutritionBase: {calories: 0, proteinGrams: 0, carbsGrams: 0, fatGrams: 0},
  },
  personal_care: {
    baseNames: [
      'Aloe Vera Body Wash',
      'Tea Tree Purifying Shampoo',
      'Shea Butter Hand Cream',
      'Charcoal Mint Toothpaste',
      'Sensitive Lip Balm Duo',
      'Eucalyptus Bath Salts',
      'Vitamin C Facial Cleanser',
      'Argan Oil Conditioner',
      'Mineral Deodorant Stick',
      'Oatmeal Soothing Soap Bar',
    ],
    variants: ['Dermatologist Tested', 'Botanical Blend', 'Daily Care'],
    brands: ['BotanicaPure', 'DermaLeaf', 'CalmRitual'],
    units: ['400 ml', '350 ml', '100 ml', '120 g', '2 pcs'],
    icons: ['🧴', '💆', '🤲', '🪥', '💄', '🧂', '✨', '🧴', '🌿', '🧼'],
    origins: ['California, USA', 'New York, USA', 'Colorado, USA'],
    minPrice: 2.99,
    maxPrice: 13.49,
    nutritionBase: {calories: 0, proteinGrams: 0, carbsGrams: 0, fatGrams: 0},
  },
};

function generateProducts(): readonly Product[] {
  const products: Product[] = [];
  let sequence = 1;

  for (const category of PRODUCT_CATEGORIES) {
    const template = CATEGORY_TEMPLATES[category.id];
    const itemsPerCategory = 30;

    for (let i = 0; i < itemsPerCategory; i++) {
      const baseIndex = i % template.baseNames.length;
      const variantIndex = Math.floor(i / template.baseNames.length) % template.variants.length;
      const brandIndex = (i + sequence) % template.brands.length;
      const unitIndex = (i + variantIndex) % template.units.length;
      const originIndex = i % template.origins.length;

      const baseName = template.baseNames[baseIndex];
      const variant = template.variants[variantIndex];
      const brand = template.brands[brandIndex];
      const unit = template.units[unitIndex];
      const icon = template.icons[baseIndex];

      const priceRange = template.maxPrice - template.minPrice;
      const deterministicOffset = ((sequence * 37) % 100) / 100;
      const price =
        Math.round((template.minPrice + priceRange * deterministicOffset) * 100) / 100;

      const hasDiscount = sequence % 4 === 0;
      const originalPrice = hasDiscount
        ? Math.round(price * 1.2 * 100) / 100
        : null;

      const isOrganic =
        category.id === 'fruits_veg' ||
        category.id === 'dairy_eggs' ||
        sequence % 3 === 0;
      const isFeatured = i < 2;
      const stock = sequence % 19 === 0 ? 4 : 15 + ((sequence * 7) % 45);
      const rating = Math.round((4.1 + ((sequence * 13) % 9) * 0.1) * 10) / 10;
      const reviewCount = 24 + ((sequence * 17) % 420);

      let badgeText: string | null = null;
      if (hasDiscount) {
        badgeText = 'SAVE 17%';
      } else if (isOrganic) {
        badgeText = 'ORGANIC';
      } else if (isFeatured) {
        badgeText = 'POPULAR';
      }

      const paddedId = String(sequence).padStart(3, '0');
      const skuPrefix = category.id.slice(0, 3).toUpperCase();

      products.push({
        id: `prod-${paddedId}`,
        sku: `SG-${skuPrefix}-${paddedId}`,
        name: `${variant} ${baseName}`,
        brand,
        category: category.id,
        description: `${variant} ${baseName} crafted by ${brand}. Quality-checked and packed fresh for rapid SmartGrocer doorstep delivery (${unit}).`,
        price,
        originalPrice,
        unit,
        rating: Math.min(5, rating),
        reviewCount,
        stock,
        isOrganic,
        isFeatured,
        badgeText,
        icon,
        imageColor: category.accentColor,
        nutrition: {
          calories: template.nutritionBase.calories + (i % 4) * 10,
          proteinGrams: template.nutritionBase.proteinGrams,
          carbsGrams: template.nutritionBase.carbsGrams,
          fatGrams: template.nutritionBase.fatGrams,
        },
        origin: template.origins[originIndex],
      });

      sequence += 1;
    }
  }

  return products;
}

export const MOCK_PRODUCTS: readonly Product[] = generateProducts();
