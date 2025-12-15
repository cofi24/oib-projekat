import { userRepository } from "../repositories/userRepository";
import { User } from "../entities/User";

export async function getAllUsers(): Promise<User[]> {
  return userRepository().find();
}

export async function getUserById(id: number): Promise<User | null> {
  return userRepository().findOneBy({ id });
}

export async function createUser(data: Partial<User>): Promise<User> {
  const repo = userRepository();
  const user = repo.create(data);
  return repo.save(user);
}

export async function updateUser(
  id: number,
  data: Partial<User>
): Promise<User> {
  const repo = userRepository();
  const user = await repo.findOneByOrFail({ id });
  Object.assign(user, data);
  return repo.save(user);
}

export async function deleteUser(id: number): Promise<void> {
  await userRepository().delete(id);
}
