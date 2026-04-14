import express from "express";
import type { Request, Response } from "express";
const router = express.Router();
const routeRoot = "/";

router.get("/*trash", showHomeScreen);
function showHomeScreen(request: Request, response: Response): void {
  response.status(200);
  response.send("Welcome! \n Glad you made it!!");
}

export { router, routeRoot };
