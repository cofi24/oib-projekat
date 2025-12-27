import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../../../config/env";
import { userRepo } from "../../users/repositories/userRepository";
import { Role, User } from "../../users/entities/User";

export interface RegisterDto {
  username: string;
  password: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  profileImage?: string | null;
}

export interface LoginDto {
  usernameOrEmail: string;
  password: string;
}

export async function registerUser(dto: RegisterDto) {
  if (!dto.username || dto.username.length < 3) throw new Error("Username mora imati bar 3 karaktera.");
  if (!dto.password || dto.password.length < 6) throw new Error("Lozinka mora imati bar 6 karaktera.");
  if (!dto.email?.includes("@")) throw new Error("Email nije validan.");

  const repo = userRepo();

  const existing = await repo.findOne({
    where: [{ username: dto.username }, { email: dto.email }],
  });
  if (existing) throw new Error("Username ili email već postoji.");

  const passwordHash = await bcrypt.hash(dto.password, 10);

  const user = repo.create({
    username: dto.username,
    email: dto.email,
    passwordHash,
    firstName: dto.firstName,
    lastName: dto.lastName,
    role: dto.role,
    profileImage: dto.profileImage ?? null,
  });

  const saved = await repo.save(user);

  const token = jwt.sign({ userId: saved.id, role: saved.role }, env.jwtSecret, { expiresIn: "1h" });

  return { token, userId: saved.id };
}

export async function loginUser(dto: LoginDto) {
  const repo = userRepo();

  const user = await repo.findOne({
    where: [{ username: dto.usernameOrEmail }, { email: dto.usernameOrEmail }],
  });
  if (!user) throw new Error("Invalid credentials.");

  const ok = await bcrypt.compare(dto.password, user.passwordHash);
  if (!ok) throw new Error("Invalid credentials.");

  const token = jwt.sign({ userId: user.id, role: user.role }, env.jwtSecret, { expiresIn: "1h" });

  return {
    token,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      profileImage: user.profileImage,
    },
  };
}
