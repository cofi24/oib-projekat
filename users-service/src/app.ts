import "reflect-metadata";
import express from "express";
import { AppDataSource } from "./database/data-source";
import userRoutes from "./modules/users/routes/userRoutes";

const app = express();
app.use(express.json());

app.use("/users", userRoutes);

AppDataSource.initialize().then(() => {
  app.listen(4001, () => {
    console.log("Users service running on port 4001");
  });
});
