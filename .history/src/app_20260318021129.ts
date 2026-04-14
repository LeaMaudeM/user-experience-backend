import express from "express";
import expressListRoutes from "express-list-routes";
const app = express();

const controllers: string[] = [
  "homeController.js",
  "userExperienceController.js",
  "errorController.js",
];

app.use(express.json());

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
