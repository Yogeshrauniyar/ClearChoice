// Product image utility for ClearChoice
// Handles branded vs generic products with safe image resolution

import { Product } from "./mockData";

// Known brand names (common Indian grocery brands)
const BRAND_NAMES = [
  "Amul", "Fortune", "Daawat", "India Gate", "Kohinoor", "Tata", "Aashirvaad",
  "Pillsbury", "Rajdhani", "Saffola", "Mother Dairy", "Nestle", "Britannia",
  "MDH", "Everest", "Catch", "Haldiram", "Kissan", "Maggi", "Parle",
  "Lay's", "Kurkure", "Oreo", "Sunfeast", "Horlicks", "Bournvita", "Boost",
  "Red Label", "Taj Mahal", "Nescafe", "Bru", "Coca Cola", "Pepsi", "Sprite",
  "Real", "Tropicana", "Paper Boat", "Frooti", "Maaza", "Slice", "Veeba",
  "Heinz", "Ching's", "MTR", "Gits", "ID Fresh", "McCain", "ITC", "Sumeru",
  "Organic Tattva", "BB Royal", "Modern", "Harvest Gold", "English Oven",
  "Bikaji", "Cornitos", "Doritos", "Pringles", "McVities", "Monaco", "Krack Jack",
  "Nutri Choice", "Yippee", "Top Ramen", "Wai Wai", "Knorr", "Barilla", "Del Monte",
  "Bambino", "Epigamia", "Patanjali", "Sundrop", "Oleev", "Borges", "Sona Masoori",
  "BB Royal", "Farm Fresh", "Johnson", "Cerelac", "Pampers", "Huggies", "Pedigree",
  "Whiskas", "Drools"
];

// Generic product categories (fruits, vegetables, meat, etc.)
const GENERIC_CATEGORIES = [
  "Vegetables", "Fruits", "Eggs & Poultry", "Rice & Grains", "Dal & Pulses"
];

// Category to image keyword mapping
const CATEGORY_IMAGE_KEYWORDS: Record<string, string> = {
  "Rice & Grains": "basmati rice bag",
  "Atta & Flour": "wheat flour bag",
  "Cooking Oil": "cooking oil bottle",
  "Dal & Pulses": "lentils dal",
  "Spices": "spices masala",
  "Essentials": "salt sugar",
  "Dairy": "milk dairy",
  "Eggs & Poultry": "chicken meat",
  "Vegetables": "fresh vegetables",
  "Fruits": "fresh fruits",
  "Bakery": "bread bakery",
  "Snacks": "chips snacks",
  "Instant Food": "noodles pasta",
  "Ready to Eat": "ready to eat food",
  "Beverages": "beverages drinks",
  "Sauces": "sauce condiments",
  "Dry Fruits": "dry fruits nuts",
  "Frozen": "frozen food",
  "Household": "household cleaning",
  "Baby Care": "baby care products",
  "Pet Care": "pet food"
};

// Specific product to image keyword mapping (for generic items)
const PRODUCT_IMAGE_KEYWORDS: Record<string, string> = {
  "Onion": "onion",
  "Tomato": "tomato",
  "Potato": "potato",
  "Garlic": "garlic",
  "Ginger": "ginger",
  "Green Chilli": "green chili",
  "Capsicum": "bell pepper",
  "Carrot": "carrot",
  "Cabbage": "cabbage",
  "Cauliflower": "cauliflower",
  "Spinach": "spinach",
  "Coriander": "coriander leaves",
  "Cucumber": "cucumber",
  "Brinjal": "eggplant",
  "Lady Finger": "okra",
  "Apple": "apple fruit",
  "Banana": "banana",
  "Orange": "orange fruit",
  "Mango": "mango",
  "Grapes": "grapes",
  "Watermelon": "watermelon",
  "Pomegranate": "pomegranate",
  "Chicken": "chicken meat",
  "Eggs": "eggs",
  "Fish": "fish",
  "Prawns": "prawns shrimp"
};

/**
 * Classifies a product as branded or generic
 */
export function isBrandedProduct(product: Product): boolean {
  const productName = product.name.toLowerCase();
  
  // Generic categories are always generic (fruits, vegetables, etc.)
  if (GENERIC_CATEGORIES.includes(product.category)) {
    return false;
  }
  
  // Check if product name starts with or contains a known brand
  for (const brand of BRAND_NAMES) {
    const brandLower = brand.toLowerCase();
    // Brand at start of name (e.g., "Amul Butter")
    if (productName.startsWith(brandLower)) {
      return true;
    }
    // Brand in name (e.g., "Fortune Sunflower Oil")
    if (productName.includes(brandLower) && productName.length > brandLower.length + 3) {
      return true;
    }
  }
  
  // Single-word product names are likely generic (e.g., "Onion", "Tomato")
  const words = product.name.split(' ').filter(w => w.length > 0);
  if (words.length === 1) {
    return false;
  }
  
  // Two-word products without brand are likely generic (e.g., "Green Chilli", "Chicken Breast")
  if (words.length === 2) {
    const hasBrand = words.some(w => 
      BRAND_NAMES.some(b => w.toLowerCase() === b.toLowerCase() || 
                           w.toLowerCase().startsWith(b.toLowerCase()))
    );
    return hasBrand;
  }
  
  // Default to generic for safety (conservative approach)
  return false;
}

/**
 * Gets the image keyword for a product
 */
function getImageKeyword(product: Product): string {
  // Check specific product mapping first
  const productName = product.name.split(' ')[0]; // First word
  if (PRODUCT_IMAGE_KEYWORDS[productName]) {
    return PRODUCT_IMAGE_KEYWORDS[productName];
  }
  
  // Check category mapping
  if (CATEGORY_IMAGE_KEYWORDS[product.category]) {
    return CATEGORY_IMAGE_KEYWORDS[product.category];
  }
  
  // Fallback to category name
  return product.category.toLowerCase();
}

/**
 * Generates a safe image URL for a product
 * Uses placeholder service with product information
 */
export function getProductImageUrl(product: Product): string {
  const keyword = getImageKeyword(product);
  const isBranded = isBrandedProduct(product);
  
  // Create a consistent seed from product name for caching
  const seed = product.name.toLowerCase()
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .substring(0, 30);
  
  // For now, use a placeholder service that shows product info
  // This ensures images load reliably while we can upgrade to a product image API later
  // Using placeholder.com with category/product name as text
  const displayText = isBranded 
    ? product.category.substring(0, 15) 
    : keyword.substring(0, 15);
  
  // Use a colored placeholder that's visually distinct per category
  const colors: Record<string, string> = {
    "Rice & Grains": "F59E0B",
    "Vegetables": "10B981",
    "Fruits": "EF4444",
    "Dairy": "3B82F6",
    "Eggs & Poultry": "8B5CF6",
    "Cooking Oil": "F97316",
    "Spices": "EC4899",
  };
  
  const bgColor = colors[product.category] || "6B7280";
  
  // Return placeholder with product info
  // Format: https://via.placeholder.com/400x400/{color}/FFFFFF?text={text}
  return `https://via.placeholder.com/400x400/${bgColor}/FFFFFF?text=${encodeURIComponent(displayText)}`;
}

/**
 * Gets a fallback placeholder image URL
 */
export function getPlaceholderImageUrl(): string {
  return "https://source.unsplash.com/400x400/?grocery";
}

/**
 * Gets the image URL with fallback handling
 */
export function getProductImageUrlWithFallback(product: Product): string {
  try {
    return getProductImageUrl(product);
  } catch (error) {
    console.warn(`Failed to get image for ${product.name}:`, error);
    return getPlaceholderImageUrl();
  }
}
