import express from "express";
import type { Request, Response } from "express";
import * as model from "../models/userExperienceModelMongoDb.js";
import { isValid } from "../models/validateUtils.js";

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
    const id: number = parseInt(request.query.id as string);
    const userExperience: model.UserExperience =
      await model.getSingleUserExperience(id);

    if (!isValid(id)) {
      response.status(400);
      response.send(
        `User experience with ID ${userExperience.user_ID} was successfully retrieved from the database.`,
      );
    }
  } catch (error: unknown) {}
}

export { router, routeRoot };
