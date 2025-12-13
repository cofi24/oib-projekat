// src/services/authService.ts
import { pool } from "../db/db";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { User } from "../models/User";

const JWT_SECRET = "PROMENI_ME";

export interface RegisterDto {
  username: string;
  password: string;
  email: string;
  firstName: string;
  lastName: string;
  role: "ADMIN" | "SALES_MANAGER" | "SELLER";
  profileImage?: string | null;
}

export interface LoginDto {
  usernameOrEmail: string;
  password: string;
}

export async function registerUser(data: RegisterDto) {
  if (!data.username || data.username.length < 3)
    throw new Error("Username must have 3+ characters.");

  if (data.password.length < 6)
    throw new Error("Password must have 6+ characters.");

  // Provera duplikata
  const [existing] = await pool.query(
    "SELECT id FROM users WHERE username = ? OR email = ?",
    [data.username, data.email]
  );

  if ((existing as any[]).length > 0)
    throw new Error("Username or email already exists.");

  const passwordHash = await bcrypt.hash(data.password, 10);

  const [result] = await pool.query(
    `INSERT INTO users 
        (username, password_hash, email, first_name, last_name, profile_image, role)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      data.username,
      passwordHash,
      data.email,
      data.firstName,
      data.lastName,
      data.profileImage || null,
      data.role,
    ]
  );

  const userId = (result as any).insertId;

  const token = jwt.sign({ userId, role: data.role }, JWT_SECRET, {
    expiresIn: "1h",
  });

  return { token, userId };
}

export async function loginUser(data: LoginDto) {
  const [rows] = await pool.query(
    "SELECT * FROM users WHERE username = ? OR email = ?",
    [data.usernameOrEmail, data.usernameOrEmail]
  );

  const user = (rows as User[])[0];

  if (!user) throw new Error("Invalid credentials.");

  const valid = await bcrypt.compare(data.password, user.password_hash);
  if (!valid) throw new Error("Invalid credentials.");

  const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, {
    expiresIn: "1h",
  });

  return {
    token,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      role: user.role,
      profileImage: user.profile_image,
    },
  };
}
