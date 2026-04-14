import express from "express";
import type { Request, Response } from "express";
import { DatabaseError } from "../models/DatabaseError.js";

const router = express.Router();
const routeRoot = "/";

router.get("/", addUserExperience);
function addUserExperience(request: Request, response: Response): void {
  try {

  } catch (error: unknown) {
    if (error instanceof DatabaseError) {
        response.status(500)
    }
  }

export { router, routeRoot };
