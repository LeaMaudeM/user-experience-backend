import express from "express";
import type { Request, Response } from "express";
const router = express.Router();
const routeRoot = "/";

router.get("/", showHomeScreen);
function showHomeScreen(request: Request, response: Response): void {
  response.status(200);
}

export { router, routeRoot };
