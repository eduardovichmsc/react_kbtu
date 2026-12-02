export type Category =
  | "cameras"
  | "lenses"
  | "light"
  | "sound"
  | "drones"
  | "stabilizers"
  | "stands"
  | "softboxes"
  | "displays"
  | "filters"
  | "cages"
  | "batteries"
  | "data_cards"
  | "cables"
  | "misc";
export type Condition = "new" | "excellent" | "good";

export interface Equipment {
  id: number;
  title: string;
  category: Category;
  brand: string;
  mount: string | null;
  pricePerDay: number;
  deposit: number;
  stock: number;
  condition: Condition;
  rating: number;
  rentCount: number;
  weightKg: number | null;
  included: string[];
  description: string;
  image: string;
  sourceUrl: string;
  createdAt: string;
}

export interface EquipmentDetails extends Equipment {
  similar: Equipment[];
}

export interface EquipmentQuery {
  q: string;
  category: string[];
  brand: string[];
  mount: string[];
  condition: string[];
  minPrice: string;
  maxPrice: string;
  minRating: string;
  multiStock: string;
  sort: string;
  order: string;
}

export interface Paginated<T> {
  data: T[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}

export interface FilterOption {
  value: string;
  count: number;
}

export interface EquipmentFilters {
  categories: FilterOption[];
  brands: FilterOption[];
  mounts: FilterOption[];
  conditions: Condition[];
  price: { min: number; max: number };
}

export interface User {
  id: number;
  email: string;
  name: string;
  phone: string | null;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export type KitPurpose =
  | "interview"
  | "wedding"
  | "music_video"
  | "commercial"
  | "vlog"
  | "documentary"
  | "photo"
  | "other";

export interface Kit {
  id: number;
  name: string;
  description: string;
  purpose: KitPurpose;
  createdAt: string;
  updatedAt: string;
  items: { id: number; quantity: number; equipment: Equipment }[];
  itemCount: number;
  pricePerDay: number;
  deposit: number;
  rentalsCount: number;
}

export interface KitItemInput {
  equipmentId: number;
  quantity: number;
}

export interface KitInput {
  name: string;
  description: string;
  purpose: KitPurpose;
  items: KitItemInput[];
}

export type RentalStatus = "booked" | "active" | "returned" | "cancelled";

export interface Rental {
  id: number;
  kit: { id: number; name: string } | null;
  startDate: string;
  endDate: string;
  days: number;
  status: RentalStatus;
  subtotal: number;
  discount: number;
  total: number;
  deposit: number;
  damageFee: number;
  notes: string;
  createdAt: string;
  items: { id: number; quantity: number; pricePerDay: number; equipment: Equipment }[];
}

export interface RentalInput {
  kitId?: number;
  items?: KitItemInput[];
  startDate: string;
  endDate: string;
  notes?: string;
}

export interface RentalQuote {
  perDay: number;
  days: number;
  subtotal: number;
  discountRate: number;
  discount: number;
  total: number;
  deposit: number;
  conflicts: { equipmentId: number; title: string; quantity: number; available: number }[];
}

export interface DashboardData {
  stats: {
    totalRentals: number;
    activeRentals: number;
    totalSpent: number;
    averageCheck: number;
    kitsCount: number;
  };
  byStatus: { status: RentalStatus; count: number }[];
  spendByCategory: { category: Category; amount: number }[];
}

export interface Message {
  kind: "success" | "error";
  text: string;
}
