import express from "express";
import type { Request, Response } from "express";
import { DatabaseError } from "../models/DatabaseError.js";
import { InvalidInputError } from "../models/InvalidInputError.js";
import * as model from "../models/userExperienceModelMongoDb.js";
import { isValid } from "../models/validateUtils.js";

const router = express.Router();
const routeRoot = "/";

router.post("/userExperiences", addUserExperience);
async function addUserExperience(
  request: Request,
  response: Response,
): Promise<void> {
  try {
    const userExperience: model.UserExperience = await model.addUserExperience(
      request.body.id,
      request.body.description,
      request.body.yearsOfExperience,
      request.body.experiences,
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

router.get("/userExperiences/:id", getSingleUserExperience);
async function getSingleUserExperience(request: Request, response: Response) {
  try {
    const id: number = parseInt(request.params.id as string);
    const userExperience: model.UserExperience =
      await model.getSingleUserExperience(id);

    if (!isValid(id)) {
      response.status(400);
      response.send("User experience has an undefined ID.");
    }

    response.status(200);
    response.send(
      `User experience with ID ${userExperience.user_ID} was successfully retrieved from the database.`,
    );
  } catch (error: unknown) {
    if (error instanceof DatabaseError) {
      const message =
        `Unexpected error occurred while trying to retrieve a single Pokemon (${request.params.name}): ` +
        error.message;
      console.error(message);
      response.status(500);
      throw new DatabaseError(message);
    } else if (error instanceof InvalidInputError) {
      const message2 = "Inputs provided for pokemon name is invalid.";
      console.warn(message2);
      response.status(400);
      throw new InvalidInputError(message2);
    }
  }
}

router.("/userExperiences/all", getSingleUserExperience);
async function getSingleUserExperience(request: Request, response: Response) {
  try {
    const id: number = parseInt(request.params.id as string);
    const userExperience: model.UserExperience =
      await model.getSingleUserExperience(id);

    if (!isValid(id)) {
      response.status(400);
      response.send("User experience has an undefined ID.");
    }

    response.status(200);
    response.send(
      `User experience with ID ${userExperience.user_ID} was successfully retrieved from the database.`,
    );
  } catch (error: unknown) {
    if (error instanceof DatabaseError) {
      const message =
        `Unexpected error occurred while trying to retrieve a single Pokemon (${request.params.name}): ` +
        error.message;
      console.error(message);
      response.status(500);
      throw new DatabaseError(message);
    } else if (error instanceof InvalidInputError) {
      const message2 = "Inputs provided for pokemon name is invalid.";
      console.warn(message2);
      response.status(400);
      throw new InvalidInputError(message2);
    }
  }
}

export { router, routeRoot };
