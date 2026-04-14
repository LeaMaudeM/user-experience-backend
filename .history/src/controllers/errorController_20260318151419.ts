import express from "express";
import type { Request, Response } from "express";
import * as model from "../models/userExperienceModelMongoDb.js";
import { DatabaseError } from "../models/DatabaseError.js";
import { InvalidInputError } from "../models/InvalidInputError.js";

const router = express.Router();
const routeRoot = "/";

router.all("*trash", showHomeScreen);
function showHomeScreen(request: Request, response: Response): void {
  response.status(404);
  response.send("Invlaid URL entered. \n Please try again.");
}

export { router, routeRoot };
