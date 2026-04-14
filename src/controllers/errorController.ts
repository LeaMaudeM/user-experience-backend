import express from "express";
import type { Request, Response } from "express";

const router = express.Router();
const routeRoot = "/";

router.all("*trash", handleInvalidURL);

/**
 * Catches all routes that does not match a valid URL and return a 404 response.
 * @param request - The incoming request.
 * @param response - The response object.
 */
function handleInvalidURL(request: Request, response: Response): void {
  response.status(404);
  response.send("Invalid URL entered. \n Please try again.");
}

export { router, routeRoot };
