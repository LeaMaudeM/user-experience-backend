import express from "express";
import type { Request, Response } from "express";

const router = express.Router();
const routeRoot = "/";

router.get("/", handleHomeScreen);

/**
 * Handles GET requests to the home route ("/").
 * Returns a 200 OK reponse with a welcome message.
 * @param request - The incoming request.
 * @param response - The response object.
 */
function handleHomeScreen(request: Request, response: Response): void {
  response.status(200);
  response.send("Welcome! \n Glad you made it!!");
}

export { router, routeRoot };
