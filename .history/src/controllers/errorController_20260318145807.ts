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
    const id: int = request.query.id as unknown as int;
    const pokemon: model.UserExperience =
      await model.getSingleUserExperience(id);
  } catch (error: unknown) {}
}

export { router, routeRoot };
