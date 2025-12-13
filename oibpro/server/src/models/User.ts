// src/models/User.ts
export interface User {
  id: number;
  username: string;
  password_hash: string;
  email: string;
  first_name: string;
  last_name: string;
  profile_image?: string | null;
  role: "ADMIN" | "SALES_MANAGER" | "SELLER";
  created_at: Date;
}
