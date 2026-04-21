import express from "express";
import expressListRoutes from "express-list-routes";
import bodyParser from "body-parser";
import cors from "cors";
import pinohttp from "pino-http";

const app = express();
const httpLogger = pinohttp();
app.use(httpLogger);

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
 * Dynamically imports and registers all controllers listed in `controllers`.
 * Each controller must export `routeRoot` and `router`.
 *
 * @throws {Error} - If a controller fails to load, is missing required exports
 * (routeRoot or router), or if an unexpected error occurs during import or registration.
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
