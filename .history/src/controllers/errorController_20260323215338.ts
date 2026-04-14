import express from "express";
import type { Request, Response } from "express";

const router = express.Router();
const routeRoot = "/";

/**
 * Handles
 */
router.all("*trash", handleInvalidURL);
function handleInvalidURL(request: Request, response: Response): void {
  response.status(404);
  response.send("Invalid URL entered. \n Please try again.");
}

export { router, routeRoot };
