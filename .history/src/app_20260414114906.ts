import express from "express";
import expressListRoutes from "express-list-routes";
import bodyParser from "body-parser";
import cors from "cors";

const app = express();

const controllers: string[] = [
  "homeController.js",
  "userExperienceController.js",
  "errorController.js",
];

app.use(cors());
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

/**
 * Imports and registers all controllers listed in `controllers`.
 * @throws {Error} if a controller is missing `routeRoot` or `router`.
 */
async function registerControllers() {
  for (const controllerName of controllers) {
    try {
      const controllerRoutes = await import(`./controllers/${controllerName}`);
      if (
        controllerRoutes &&
        controllerRoutes.routeRoot &&
        controllerRoutes.router
      ) {
        app.use(controllerRoutes.routeRoot, controllerRoutes.router);
      } else {
        throw new Error(`Invalid controller format: ${controllerName}`);
      }
    } catch (error) {
      console.log(error);
      throw error;
    }
  }
}

await registerControllers();
expressListRoutes(app, { prefix: "/" });

export default app;
