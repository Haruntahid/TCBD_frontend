export type Role = "Admin" | "Sales" | "Viewer";

export interface User {
  id: string;
  name: string;
  role: Role;
  email: string;
  avatarUrl?: string;
}

export type InventoryStatus = "In Stock" | "Low Stock" | "Out of Stock";

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  quantity: number;
  threshold: number; // Low stock threshold
  price: number;
  supplier: string;
  lastUpdated: string; // ISO Date string
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  action: "CREATE" | "UPDATE" | "DELETE" | "IMPORT" | "EXPORT";
  targetItem: string;
  timestamp: string; // ISO Date string
  details?: string;
}
