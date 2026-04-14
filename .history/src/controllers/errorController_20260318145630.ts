import express from "express";
import type { Request, Response } from "express";
import * as model from "../models/userExperienceModelMongoDb.js";

const router = express.Router();
const routeRoot = "/";

router.all("*trash", showHomeScreen);
function showHomeScreen(request: Request, response: Response): void {
  response.status(404);
  response.send("Invlaid URL entered. \n Please try again.");
}

router.get("/one", getSingleUserExperience);
async function getSingleUserExperience(request: Request, response: Response) {
  try {
    const name: string = request.query.name as string;
    const pokemon: model.UserExperience =
      await model.getSingleUserExperience(name);
  } catch (error: unknown) {}
}

export { router, routeRoot };
