import { AppDataSource } from "../../../database/data-source";
import { User } from "../entities/User";

export const userRepository = () => {
  return AppDataSource.getRepository(User);
};
