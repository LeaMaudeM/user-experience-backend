import express from "express";
import type { Request, Response } from "express";
import { DatabaseError } from "../models/DatabaseError.js";
import { InvalidInputError } from "../models/InvalidInputError.js";
import * as model from "../models/userExperienceModelMongoDb.js";

const router = express.Router();
const routeRoot = "/userExperiences";

router.post("/", addUserExperience);
async function addUserExperience(
  request: Request,
  response: Response,
): Promise<void> {
  try {
    const userExperience: model.UserExperience = await model.addUserExperience(
      request.body.id,
      request.body.description,
      request.body.yearsOfExperience,
      //request.body.experiences,
    );

    response.status(200);
    response.send(
      `User Experience with ID ${userExperience.user_ID} successfully added to the database.`,
    );
  } catch (error: unknown) {
    if (error instanceof DatabaseError) {
      response.status(500);
      response.send(`Unexpected database error: ${error.message}.`);
    } else if (error instanceof InvalidInputError) {
      response.status(400);
      response.send(`Invalid input for provided values: ${error.message}.`);
    } else {
      response.send("Unexpected error occurred.");
    }
  }
}

export { router, routeRoot };
