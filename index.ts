import { App } from "./app";
import dotenv from "dotenv";

dotenv.config({ path: `environments/environment.${process.env.NODE_ENV}` });

const PORT = 3029;
const server = new App();

server.listen(PORT);
