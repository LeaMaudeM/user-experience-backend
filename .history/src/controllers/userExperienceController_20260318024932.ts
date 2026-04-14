import express from "express";
import type { Request, Response } from "express";
import { DatabaseError } from "../models/DatabaseError.js";
import { InvalidInputError } from "../models/InvalidInputError.js";
import * as model from "../models/userExperienceModelMongoDb.js";

const router = express.Router();
const routeRoot = "/";

router.get("/", addUserExperience);
async function addUserExperience(request: Request, response: Response): void {
  try {
    const userExperience: model.UserExperience = await model.addUserExperience(
      1,
      "Computer Science Student @ JAC.",
      2,
      {
//                 technical_skills: ["Game Development", "Java"],
//                 soft_skills: ["Discipline", "On time"],
//                 hobbies: ["Video Games", "Programming"],
//                 awards: ["Best Student Award 2023"],
//             },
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
