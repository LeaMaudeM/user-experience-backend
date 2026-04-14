import express from "express";
import type { Request, Response } from "express";

const router = express.Router();
const routeRoot = "/";

router.all(
  ["/userExperiences", "/userExperiences/*trash"],
  showErrorUserExperiencesScreen,
);
function showErrorUserExperiencesScreen(
  request: Request,
  response: Response,
): void {
  response.status(404);
  response.send("Invalid URL entered. \n Please try again.");
}

router.all("*trash", showErrorHomeScreen);
function showErrorHomeScreen(request: Request, response: Response): void {
  response.status(404);
  response.send("Invalid URL entered. \n Please try again.");
}

export { router, routeRoot };
