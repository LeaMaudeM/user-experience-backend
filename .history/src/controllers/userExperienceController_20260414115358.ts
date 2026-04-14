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
): Promise<model.UserExperience | undefined> {
  try {
    if (!isValidID(request.body.id)) {
      console.warn("(POST /userExperiences) --> User ID is not valid.");
      response.status(400);
      response.send(
        "(POST /userExperiences) --> Invalid ID passed in as a URL parameter.",
      );
      return undefined;
    }

    if (!isValidDescription(request.body.description)) {
      console.warn(
        "(POST /userExperiences) --> User Experience description is not valid.",
      );
      response.status(400);
      response.send(
        "(POST /userExperiences) --> Invalid description passed in as a URL parameter.",
      );
      return undefined;
    }

    if (!isValidYearsOfExperience(request.body.yearsOfExperience)) {
      console.warn(
        "(POST /userExperiences) --> User's years of experience is not valid.",
      );
      response.status(400);
      response.send(
        "(POST /userExperiences) --> Invalid years of experience passed in as a URL parameter.",
      );
      return undefined;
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
    response.send(
      `(POST /userExperiences) --> User Experience with ID ${userExperience.user_ID} successfully added to the database.`,
    );
    return userExperience;
  } catch (error: unknown) {
    if (error instanceof DatabaseError) {
      console.error(
        `(POST /userExperiences) --> Database error: ${error.message}.`,
      );
      response.status(500);
      response.send(
        `(POST /userExperiences) --> Unexpected database error: ${error.message}.`,
      );
    } else if (error instanceof InvalidInputError) {
      console.warn(
        `(POST /userExperiences) --> Invalid input: ${error.message}.`,
      );
      response.status(400);
      response.send(
        `(POST /userExperiences) --> Invalid input for provided values: ${error.message}.`,
      );
    } else {
      console.error(`(POST /userExperiences) --> Unexpected error: ${error}`);
      response.status(500);
      response.send("(POST /userExperiences) --> Unexpected error occurred.");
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
): Promise<model.UserExperience[] | undefined> {
  try {
    const userExperiences: model.UserExperience[] =
      await model.getAllUserExperiences();

    console.info(
      `(GET /userExperiences/all) --> Successfully retrieved ${userExperiences.length} user experiences.`,
    );
    response.status(200);
    response.send(userExperiences);
    return userExperiences;
  } catch (error: unknown) {
    if (error instanceof DatabaseError) {
      console.error(
        `(GET /userExperiences/all) --> Database error: ${error.message}.`,
      );
      response.status(500);
      response.send(
        `(GET /userExperiences/all) --> Unexpected database error: ${error.message}.`,
      );
    } else {
      console.error(
        `(GET /userExperiences/all) --> Unexpected error: ${error}.`,
      );
      response.status(500);
      response.send(
        "(GET /userExperiences/all) --> Unexpected error occurred.",
      );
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
 *    - 200: A detailed summary of the retrieved user experience.
 *    - 400: Invalid `id`.
 *    - 500: Database error or unexpected error while executing.
 */
async function handleGetSingleUserExperience(
  request: Request,
  response: Response,
): Promise<model.UserExperience | undefined> {
  try {
    const id: number = parseInt(request.params.id as string);

    if (!isValidID(id)) {
      console.warn(
        `(GET /userExperiences/:id) Invalid ID provided: ${request.params.id}`,
      );
      response.status(400);
      response.send("User experience has an undefined ID.");
      return undefined;
    }

    const userExperience: model.UserExperience =
      await model.getSingleUserExperience(id);

    console.info(
      `(GET /userExperiences/:id) --> Successfully retrieved user experience with ID: ${id}`,
    );
    response.status(200);
    response.type("text/plain");
    response.send(
      `User experience with ID ${userExperience.user_ID} was successfully retrieved from the database:\n
      Description: ${userExperience.description}\n
      Years of Experience: ${userExperience.years_of_experience} years\n
      Technical Skills: ${userExperience.experience_types?.technical_skills || "None"}\n
      Soft Skills: ${userExperience.experience_types?.soft_skills || "None"}\n
      Awards: ${userExperience.experience_types?.awards || "None"}\n
      Hobbies: ${userExperience.experience_types?.hobbies || "None"}`,
    );
    return userExperience;
  } catch (error: unknown) {
    if (error instanceof DatabaseError) {
      console.error(
        `(GET /userExperiences/:id) --> Database error: ${error.message}.`,
      );
      response.status(500);
      response.send(
        `Unexpected error occurred while trying to retrieve user experience (ID: ${request.params.id}): ${error.message}`,
      );
    } else if (error instanceof InvalidInputError) {
      console.warn(
        `(GET /userExperiences/:id) --> Invalid input for ID ${request.params.id}: ${error.message}.`,
      );
      response.status(400);
      response.send("Input provided for user experience ID is invalid.");
    } else {
      console.error(
        `(GET /userExperiences/:id) --> Unexpected error for ID ${request.params.id}: ${error}.`,
      );
      response.status(500);
      response.send(
        "Unexpected error occurred while trying to retrieve user experience.",
      );
    }
  }
}

router.put("/userExperiences/:id", handleUpdateSingleUserExperience);

/**
 * Handles PUT requests to update the user ID of an existing user experience in the database.
 * Route: PUT /userExperiences/:id
 *
 * @param request - A request object containing the following body field and URL parameter:
 *    - `params.id`: The current user ID that uniquely identifies the user experience to update.
 *    - `body.new_id`: The new user ID to assign to the user experience.
 * @param response - A response object.
 * @returns Promise<void> --> Responds with one of the below:
 *    - 200: User Experience successfully updated.
 *    - 400: Invalid `old_id` or `new_id`.
 *    - 500: Database error or unexpected error while executing.
 */
async function handleUpdateSingleUserExperience(
  request: Request,
  response: Response,
): Promise<model.UserExperience | undefined> {
  try {
    const old_id: number = parseInt(request.params.id as string);
    const new_id: number = parseInt(request.body.new_id as string);

    if (!isValidID(old_id)) {
      console.warn(
        `(PUT /userExperiences/:id) Invalid ID provided: ${request.params.id}`,
      );
      response.status(400);
      response.send("User experience has an undefined ID.");
      return undefined;
    }

    if (!isValidID(new_id)) {
      console.warn(
        `(PUT /userExperiences/:id) Invalid ID provided: ${request.params.new_id}`,
      );
      response.status(400);
      response.send("User experience has an undefined ID.");
      return undefined;
    }

    const userExperience: model.UserExperience =
      await model.updateUserIDUserExperience(old_id, new_id);

    console.info(
      `(PUT /userExperiences/:id) --> Successfully updated user experience with intial ID: ${old_id}, with new ID: ${new_id}.`,
    );
    response.status(200);
    response.type("text/plain");
    response.send(
      `User experience with intial ID: ${old_id} was successfully updated from the database with new ID: ${new_id}!`,
    );
    return userExperience;
  } catch (error: unknown) {
    if (error instanceof DatabaseError) {
      console.error(
        `(PUT /userExperiences/:id) --> Database error: ${error.message}.`,
      );
      response.status(500);
      response.send(
        `Unexpected error occurred while trying to update user experience (ID: ${request.params.id}): ${error.message}`,
      );
    } else if (error instanceof InvalidInputError) {
      console.warn(
        `(PUT /userExperiences/:id) --> Invalid input(s) for ID ${request.params.id}: ${error.message}.`,
      );
      response.status(400);
      response.send(
        "Input(s) provided for user experience information are invalid.",
      );
    } else {
      console.error(
        `(PUT /userExperiences/:id) --> Unexpected error for ID ${request.params.id}: ${error}.`,
      );
      response.status(500);
      response.send(
        "Unexpected error occurred while trying to update user experience.",
      );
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
 *    - 200: User Experience successfully deleted.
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
    response.status(200);
    response.type("text/plain");
    response.send(
      `User experience with ID: ${id} was successfully deleted from the database!`,
    );
  } catch (error: unknown) {
    if (error instanceof DatabaseError) {
      console.error(
        `(DELETE /userExperiences/:id) --> Database error: ${error.message}.`,
      );
      response.status(500);
      response.send(
        `Unexpected error occurred while trying to delete user experience (ID: ${request.params.id}): ${error.message}`,
      );
    } else if (error instanceof InvalidInputError) {
      console.warn(
        `(DELETE /userExperiences/:id) --> Invalid input(s) for ID ${request.params.id}: ${error.message}.`,
      );
      response.status(400);
      response.send(
        "Input(s) provided for user experience information are invalid.",
      );
    } else {
      console.error(
        `(DELETE /userExperiences/:id) --> Unexpected error for ID ${request.params.id}: ${error}.`,
      );
      response.status(500);
      response.send(
        "Unexpected error occurred while trying to delete user experience.",
      );
    }
  }
}

export { router, routeRoot };
