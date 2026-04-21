import express from "express";
import type { Request, Response } from "express";
import { DatabaseError } from "../models/DatabaseError.js";
import { InvalidInputError } from "../models/InvalidInputError.js";
import * as model from "../models/userExperienceModelMongoDb.js";
import {
  isValidID,
  isValidDescription,
  isValidYearsOfExperience,
} from "../models/validateUtils.js";

const router = express.Router();
const routeRoot = "/";

router.post("/userExperiences", handleAddUserExperience);

/**
 * Handles POST requests to add a new user experience to the database.
 * Route: POST /userExperiences
 *
 * @param request - A request object containing the following body fields:
 *    - `id`: The user ID that uniquely identifies the user experience.
 *    - `description`: A description of the user experience.
 *    - `yearsOfExperience`: An integer representing the number of years of experience.
 *    - `experiences`: An array containing optional additional experience details.
 * @param response - A response object.
 * @returns Promise<void> --> Responds with one of the below:
 *    - 200: User Experience successfully added.
 *    - 400: Invalid `id`, `description`, or `yearsOfExperience`.
 *    - 500: Database error or unexpected error while executing.
 */
async function handleAddUserExperience(
  request: Request,
  response: Response,
): Promise<void> {
  try {
    if (!isValidID(request.body.id)) {
      console.warn("(POST /userExperiences) --> User ID is not valid.");
      response.status(400).json({
        errorMessage: "Invalid ID",
      });
      return;
    }

    if (!isValidDescription(request.body.description)) {
      console.warn(
        "(POST /userExperiences) --> User Experience description is not valid.",
      );
      response.status(400).json({
        errorMessage: "Invalid description",
      });
      return;
    }

    if (!isValidYearsOfExperience(request.body.yearsOfExperience)) {
      console.warn(
        "(POST /userExperiences) --> User's years of experience is not valid.",
      );
      response.status(400).json({
        errorMessage: "Invalid years of experience",
      });
      return;
    }

    const userExperience: model.UserExperience = await model.addUserExperience(
      request.body.id,
      request.body.description,
      request.body.yearsOfExperience,
      request.body.experiences,
    );

    console.info(
      `(POST /userExperiences) --> Successfully added user experience with ID ${userExperience.user_ID}.`,
    );
    response.status(200);
    response.send(userExperience);
  } catch (error: unknown) {
    if (error instanceof DatabaseError) {
      console.error(
        `(POST /userExperiences) --> Database error: ${error.message}.`,
      );
      response.status(500);
      response.send({
        errorMessage: `(POST /userExperiences) --> Unexpected database error: ${error.message}.`,
      });
    } else if (error instanceof InvalidInputError) {
      console.warn(
        `(POST /userExperiences) --> Invalid input: ${error.message}.`,
      );
      response.status(400);
      response.send({
        errorMessage: `(POST /userExperiences) --> Invalid input for provided values: ${error.message}.`,
      });
    } else {
      console.error(`(POST /userExperiences) --> Unexpected error: ${error}`);
      response.status(500);
      response.send({
        errorMessage: "(POST /userExperiences) --> Unexpected error occurred.",
      });
    }
  }
}

router.get("/userExperiences/all", handleGetAllUserExperiences);

/**
 * Handles GET requests to retrieve all user experiences from the database.
 * Route: GET /userExperiences/all
 *
 * @param request - A request object (containing no parameters or body fields)
 * @param response - A response object.
 * @returns Promise<void> --> Responds with one of the below:
 *    - 200: An array with all of the user experiences.
 *    - 500: Database error or unexpected error while executing.
 */
async function handleGetAllUserExperiences(
  request: Request,
  response: Response,
): Promise<void> {
  try {
    const userExperiences: model.UserExperience[] =
      await model.getAllUserExperiences();

    console.info(
      `(GET /userExperiences/all) --> Successfully retrieved ${userExperiences.length} user experiences.`,
    );
    response.status(200);
    response.send(userExperiences);
  } catch (error: unknown) {
    if (error instanceof DatabaseError) {
      console.error(
        `(GET /userExperiences/all) --> Database error: ${error.message}.`,
      );
      response.status(500);
      response.send({
        errorMessage: `(GET /userExperiences/all) --> Unexpected database error: ${error.message}.`,
      });
    } else {
      console.error(
        `(GET /userExperiences/all) --> Unexpected error: ${error}.`,
      );
      response.status(500);
      response.send({
        errorMessage:
          "(GET /userExperiences/all) --> Unexpected error occurred.",
      });
    }
  }
}

router.get("/userExperiences/:id", handleGetSingleUserExperience);

/**
 * Handles GET requests to retrieve a single user experience from the database by its ID.
 * Route: GET /userExperiences/:id
 *
 * @param request - A request object containing the following URL parameter:
 *    - `params.id`: The user ID that uniquely identifies the user experience to retrieve.
 * @param response - A response object.
 * @returns Promise<void> --> Responds with one of the below:
 *    - 200: The user experience object corresponding to the provided ID.
 *    - 400: Invalid `id`.
 *    - 500: Database error or unexpected error while executing.
 */
async function handleGetSingleUserExperience(
  request: Request,
  response: Response,
): Promise<void> {
  try {
    const id: number = parseInt(request.params.id as string);

    const id = Number(request.params.id);

    if (!Number.isInteger(id) || !isValidID(id)) {
      return response.status(400).json({
        errorMessage: "Invalid ID",
      });
    }

    if (!isValidID(id)) {
      console.warn(
        `(GET /userExperiences/:id) Invalid ID provided: ${request.params.id}`,
      );
      response.status(400);
      response.json({
        errorMessage: "Invalid ID",
      });
      return;
    }

    const userExperience: model.UserExperience =
      await model.getSingleUserExperience(id);

    console.info(
      `(GET /userExperiences/:id) --> Successfully retrieved user experience with ID: ${id}`,
    );
    response.status(200).json(userExperience);
  } catch (error: unknown) {
    if (error instanceof DatabaseError) {
      console.error(
        `(GET /userExperiences/:id) --> Database error: ${error.message}.`,
      );
      response.status(500);
      response.send({
        errorMessage: `Unexpected error occurred while trying to retrieve user experience (ID: ${request.params.id}): ${error.message}`,
      });
    } else if (error instanceof InvalidInputError) {
      console.warn(
        `(GET /userExperiences/:id) --> Invalid input for ID ${request.params.id}: ${error.message}.`,
      );
      response.status(400);
      response.send({
        errorMessage: "Input provided for user experience ID is invalid.",
      });
    } else {
      console.error(
        `(GET /userExperiences/:id) --> Unexpected error for ID ${request.params.id}: ${error}.`,
      );
      response.status(500);
      response.send({
        errorMessage:
          "Unexpected error occurred while trying to retrieve user experience.",
      });
    }
  }
}

router.put("/userExperiences/:id", handleUpdateYEOSingleUserExperience);

/**
 * Handles PUT requests to update an existing user experience in the database.
 * Route: PUT /userExperiences/:id *
 * @param request - A request object containing the following body fields and URL parameter:
 *    - `params.id`: The user ID that uniquely identifies the user experience to update.
 *    - `body.new_yoe`: The updated number of years of experience.
 *    - `body.new_description`: The updated description of the user experience.
 * @param response - A response object. * @returns Promise<void> --> Responds with one of the below:
 *    - 200: User Experience successfully updated.
 *    - 400: Invalid `id`, `new_yoe`, or `new_description`.
 *    - 500: Database error or unexpected error while executing.
 */
async function handleUpdateYEOSingleUserExperience(
  request: Request,
  response: Response,
): Promise<void> {
  try {
    const user_id: number = parseInt(request.params.id as string);
    const new_yoe: number = parseInt(request.body.new_yoe as string);
    const new_description: string = request.body.new_description as string;

    if (!isValidID(user_id)) {
      console.warn(
        `(PUT /userExperiences/:id) Invalid ID provided: ${request.params.id}`,
      );
      response.status(400).json({
        errorMessage: "Invalid ID",
      });
      return;
    }

    if (!isValidID(new_yoe)) {
      console.warn(
        `(PUT /userExperiences/:id) Invalid YOE provided: ${request.params.new_yoe}`,
      );
      response.status(400).json({
        errorMessage: "Invalid years of experience",
      });
      return;
    }

    const userExperience: model.UserExperience =
      await model.updateUserExperience(user_id, new_yoe, new_description);

    console.info(
      `(PUT /userExperiences/:id) --> Successfully updated user ${user_id} experience with new YOE: ${new_yoe}.`,
    );
    response.status(200).json(userExperience);
  } catch (error: unknown) {
    if (error instanceof DatabaseError) {
      console.error(
        `(PUT /userExperiences/:id) --> Database error: ${error.message}.`,
      );
      response.status(500);
      response.send({
        errorMessage: `Unexpected error occurred while trying to update user experience (ID: ${request.params.id}): ${error.message}`,
      });
    } else if (error instanceof InvalidInputError) {
      console.warn(
        `(PUT /userExperiences/:id) --> Invalid input(s) for ID ${request.params.id}: ${error.message}.`,
      );
      response.status(400);
      response.send({
        errorMessage:
          "Input(s) provided for user experience information are invalid.",
      });
    } else {
      console.error(
        `(PUT /userExperiences/:id) --> Unexpected error for ID ${request.params.id}: ${error}.`,
      );
      response.status(500);
      response.send({
        errorMessage:
          "Unexpected error occurred while trying to update user experience.",
      });
    }
  }
}

router.delete("/userExperiences/:id", handleDeleteSingleUserExperience);

/**
 * Handles DELETE requests to remove a single user experience from the database.
 * Route: DELETE /userExperiences/:id
 *
 * @param request - A request object containing the following URL parameter:
 *    - `params.id`: The user ID that uniquely identifies the user experience to delete.
 * @param response - A response object.
 * @returns Promise<void> --> Responds with one of the below:
 *    - 200: Confirmation message indicating the user experience was successfully deleted.
 *    - 400: Invalid `id`.
 *    - 500: Database error or unexpected error while executing.
 */
async function handleDeleteSingleUserExperience(
  request: Request,
  response: Response,
): Promise<void> {
  try {
    const id: number = parseInt(request.params.id as string);

    if (!isValidID(id)) {
      console.warn(
        `(DELETE /userExperiences/:id) Invalid ID provided: ${request.params.id}`,
      );
      response.status(400);
      response.send("User experience has an undefined ID.");
      return;
    }

    await model.deleteUserExperience(id);

    console.info(
      `(DELETE /userExperiences/:id) --> Successfully deleted user experience with ID: ${id}.`,
    );
    response.status(200).json({
      message: `User experience ${id} deleted`,
    });
  } catch (error: unknown) {
    if (error instanceof DatabaseError) {
      console.error(
        `(DELETE /userExperiences/:id) --> Database error: ${error.message}.`,
      );
      response.status(500);
      response.send({
        errorMessage: `Unexpected error occurred while trying to delete user experience (ID: ${request.params.id}): ${error.message}`,
      });
    } else if (error instanceof InvalidInputError) {
      console.warn(
        `(DELETE /userExperiences/:id) --> Invalid input(s) for ID ${request.params.id}: ${error.message}.`,
      );
      response.status(400);
      response.send({
        errorMessage:
          "Input(s) provided for user experience information are invalid.",
      });
    } else {
      console.error(
        `(DELETE /userExperiences/:id) --> Unexpected error for ID ${request.params.id}: ${error}.`,
      );
      response.status(500);
      response.send({
        errorMessage:
          "Unexpected error occurred while trying to delete user experience.",
      });
    }
  }
}

export { router, routeRoot };
