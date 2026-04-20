import { MongoError, Db, MongoClient, Collection } from "mongodb";
import {
  isValidID,
  isValidDescription,
  isValidYearsOfExperience,
} from "./validateUtils.js";
import { InvalidInputError } from "./InvalidInputError.js";
import { DatabaseError } from "./DatabaseError.js";

let client: MongoClient;
let userExperiencesCollection: Collection<UserExperience> | undefined;
interface ExperienceTypes {
  technical_skills?: string[];
  soft_skills?: string[];
  hobbies?: string[];
  awards?: string[];
}
interface UserExperience {
  user_ID: number;
  description: string;
  years_of_experience: number;
  experience_types?: ExperienceTypes | undefined;
}

/**
 * Initializes the connection to the MongoDB database and sets up the user experiences collection.
 * NOTE: If the reset flag is set to true, the user experiences collection will be dropped and recreated, resetting all data in the collection.
 * @param dbName2 - The name of the database to connect to.
 * @param resetFlag - A boolean flag indicating whether to reset the user experiences collection by dropping it and recreating it.
 * @param url - The connection string URL for the MongoDB database.
 */
async function initialize(
  dbName2: string,
  resetFlag: boolean,
  url: string,
): Promise<void> {
  try {
    client = new MongoClient(url);
    await client.connect();
    console.log("Connected to MongoDB.");

    const db: Db = client.db(dbName2);
    userExperiencesCollection =
      db.collection<UserExperience>("user_experiences");

    let collectionCursor = db.listCollections({ name: "user_experiences" });
    let collectionArray = await collectionCursor.toArray();

    if (resetFlag && collectionArray.length > 0) {
      await db.collection("user_experiences").drop();
      collectionArray = [];
    }

    if (collectionArray.length === 0) {
      const collation = { locale: "en", strength: 1 };
      await db.createCollection("user_experiences", { collation: collation });
    }

    userExperiencesCollection =
      db.collection<UserExperience>("user_experiences");
  } catch (error) {
    if (error instanceof MongoError) {
      console.error("MongoDB connection failed: " + error.message);
    }
    if (error instanceof Error) {
      console.error("Unexpected error: " + error);
      throw new DatabaseError("Unexpected error: " + error);
    } else {
      console.error("Unknown error: " + error);
      throw new DatabaseError("Unknown error: " + error);
    }
  }
}

/**
 * Adds a new user experience to the database with the given user ID, description, years of experience, and optional experience
 * types (technical skills, soft skills, hobbies, awards).
 * @param user_ID - The unique identifier for the user experience to be added to the database. It should be a positive integer.
 * @param description -  A string describing the user experience to be added to the database. It should not be empty.
 * @param years_of_experience - The number of years of experience that the user has for the given experience. It should be a positive integer.
 * @param experience_types - An optional object containing arrays of strings for different types of experience, including technical skills, soft skills,
 * hobbies, and awards. Any of these arrays can be left unfilled.
 * @returns An object representing the newly created user experience, including all the fields mentioned above and passed as parameters to the function.
 * @throws {InvalidInputError} if any of the required parameters are invalid (user_ID, description, years_of_experience) or if the optional experience_types
 * object contains invalid data.
 * @throws {DatabaseError} if there is an issue with the database connection or operation while trying to add the new user experience to the database or if
 * the user experiences collection is not initialized yet.
 */
async function addUserExperience(
  user_ID: number,
  description: string,
  years_of_experience: number,
  experience_types?: ExperienceTypes,
): Promise<UserExperience> {
  if (!isValidID(user_ID)) {
    const message: string = `Invalid input -> user_ID: ${user_ID}.`;
    console.warn(message);
    throw new InvalidInputError(message);
  }

  if (!isValidDescription(description)) {
    const message: string = `Invalid input -> description: ${description}.`;
    console.warn(message);
    throw new InvalidInputError(message);
  }

  if (!isValidYearsOfExperience(years_of_experience)) {
    const message: string = `Invalid input -> years of experience: ${years_of_experience}.`;
    console.warn(message);
    throw new InvalidInputError(message);
  }

  if (!userExperiencesCollection) {
    throw new DatabaseError(
      "Error in adding new user experience: Collection not initialized yet.",
    );
  }
  try {
    const newUserExperience: UserExperience = {
      user_ID: user_ID,
      description: description,
      years_of_experience: years_of_experience,
    };
    if (experience_types) {
      newUserExperience.experience_types = experience_types;
    }
    let result = await userExperiencesCollection.insertOne(newUserExperience);
    console.log("ID of new inserted user: " + result.insertedId);
    return newUserExperience;
  } catch (error) {
    if (error instanceof MongoError) {
      console.error(error.message);
      throw new DatabaseError(error.message);
    } else if (error instanceof Error) {
      const message =
        "Unexpected error occurred while trying to add a new user experience: " +
        error.message;
      console.error(message);
      throw new DatabaseError(message);
    } else {
      const message =
        "Unknow issue caught while trying to add a new user experience.";
      console.error(message);
      throw new DatabaseError(message);
    }
  }
}

/**
 * Finds and retrieves a single user experience from the database that matches the passed in user ID.
 * @param user_ID - The unique identifier for the user experience to be retrieved from the database. It should be a positive integer.
 * @returns A user experience object that exists in the database and matches the given user ID.
 * @throws {DatabaseError} if there is an issue with the database connection or operation while trying to find the user experience in the
 * database, if the user experiences collection is not initialized yet or if no user experience is found that matches the given user ID.
 * @throws {InvalidInputError} if the user ID passed in as a parameter is not valid (not a positive integer).
 */
async function getSingleUserExperience(
  user_ID: number,
): Promise<UserExperience> {
  if (!userExperiencesCollection) {
    throw new DatabaseError(
      "Error in finding given user experience; collection not initialized yet.",
    );
  }
  if (!isValidID(user_ID)) {
    const message = `Invalid input for user_ID: ${user_ID}. Should be a positive integer.`;
    console.log(message);
    throw new InvalidInputError(message);
  }
  try {
    const result = await userExperiencesCollection.findOne<UserExperience>({
      user_ID: user_ID,
    });
    if (!result) {
      throw new DatabaseError("No match found, result is null.");
    }
    return result;
  } catch (error) {
    if (error instanceof MongoError) {
      console.error(error.message);
      throw new DatabaseError(error.message);
    }
    if (error instanceof Error) {
      const message =
        "Unexpected error occurred while trying to find user experience: " +
        error.message;
      console.error(message);
      throw new DatabaseError(message);
    } else {
      const message =
        "Unknown issue caught while trying to find user experience.";
      console.error(message);
      throw new DatabaseError(message);
    }
  }
}

/**
 * Retrieves all user experiences from the database.
 * @returns An array of user experience objects representing all the user experiences currently stored in the database.
 * @throws {DatabaseError} if there is an issue with the database connection or operation while trying to find the user experience in the
 * database or if the user experiences collection is not initialized yet.
 */
async function getAllUserExperiences(): Promise<UserExperience[]> {
  if (!userExperiencesCollection) {
    throw new DatabaseError(
      "Error in finding user experiences; collection not initialized yet.",
    );
  }
  try {
    const cursor = await userExperiencesCollection.find<UserExperience>({});
    const userExperiencesArray: UserExperience[] = await cursor.toArray();
    return userExperiencesArray;
  } catch (error) {
    if (error instanceof MongoError) {
      console.error(error.message);
      throw new DatabaseError(error.message);
    }
    if (error instanceof Error) {
      const message =
        "Unexpected error occurred while trying to find user experiences: " +
        error.message;
      console.error(message);
      throw new DatabaseError(message);
    } else {
      const message =
        "Unknown issue caught while trying to find user experiences.";
      console.error(message);
      throw new DatabaseError(message);
    }
  }
}

/**
 * Updates the user ID of an existing user experience in the database that matches the given old user ID and change it to the new user ID
 * passed in as a parameter.
 * @param old_user_ID - The unique identifier for the user experience to be updated in the database. It should be a positive integer and
 * should match an existing user experience in the database.
 * @param new_user_ID - The new unique identifier to update the old user ID with for the user experience in the database. It should be a
 * positive integer and should not already exist in the database for another user experience.
 * @returns A user experience object representing the updated user experience in the database with the new user ID.
 * @throws {DatabaseError} if the user experiences collection is not initialized yet or if there is an issue with the database operation while
 * trying to update the user experience in the database.
 * @throws {InvalidInputError} if the old user ID or new user ID passed in as parameters are not valid (not positive integers).
 */
async function updateUserYOEUserExperience(
  user_ID: number,
  new_user_YOE: number,
): Promise<UserExperience> {
  if (!userExperiencesCollection) {
    throw new DatabaseError(
      "Error in updating user experience; collection not initialized yet.",
    );
  }
  if (!isValidID(user_ID) || !isValidID(new_user_YOE)) {
    const message = `Invalid input for years_of_experience: ${new_user_YOE} or old_years_of_experience: ${user_ID}. Both should be positive integers.`;
    console.log(message);
    throw new InvalidInputError(message);
  }
  try {
    const result = await userExperiencesCollection.updateOne(
      { user_ID: user_ID },
      { $set: { years_of_experience: new_user_YOE } },
    );
    // Explicitly check if the update operation found any IDs to update.
    if (result.matchedCount === 0) {
      throw new InvalidInputError(
        "No match found for the given user_ID, update failed.",
      );
    }
    console.log("Update operation successful.");
    return await getSingleUserExperience(user_ID);
  } catch (error) {
    if (error instanceof MongoError) {
      console.log(error.message);
      throw new DatabaseError(error.message);
    } else if (error instanceof Error) {
      const message =
        "Unexpected error occurred while trying to update user experience: " +
        error.message;
      console.log(message);
      throw new DatabaseError(message);
    } else {
      const message =
        "Unknown issue caught while trying to update user experience.";
      console.error(message);
      throw new DatabaseError(message);
    }
  }
}

async function updateUserDescriptionUserExperience(
  user_ID: number,
  new_user_description: string,
): Promise<UserExperience> {
  if (!userExperiencesCollection) {
    throw new DatabaseError(
      "Error in updating user experience; collection not initialized yet.",
    );
  }
  if (!isValidID(user_ID) || !isValidID(new_user_YOE)) {
    const message = `Invalid input for years_of_experience: ${new_user_YOE} or old_years_of_experience: ${user_ID}. Both should be positive integers.`;
    console.log(message);
    throw new InvalidInputError(message);
  }
  try {
    const result = await userExperiencesCollection.updateOne(
      { user_ID: user_ID },
      { $set: { years_of_experience: new_user_YOE } },
    );
    // Explicitly check if the update operation found any IDs to update.
    if (result.matchedCount === 0) {
      throw new InvalidInputError(
        "No match found for the given user_ID, update failed.",
      );
    }
    console.log("Update operation successful.");
    return await getSingleUserExperience(user_ID);
  } catch (error) {
    if (error instanceof MongoError) {
      console.log(error.message);
      throw new DatabaseError(error.message);
    } else if (error instanceof Error) {
      const message =
        "Unexpected error occurred while trying to update user experience: " +
        error.message;
      console.log(message);
      throw new DatabaseError(message);
    } else {
      const message =
        "Unknown issue caught while trying to update user experience.";
      console.error(message);
      throw new DatabaseError(message);
    }
  }
}

/**
 * Deletes an existing user experience from the database that matches the given user ID.
 * @param user_ID - The unique identifier for the user experience to be deleted from the database. It should be a positive integer and should match
 * an existing user experience in the database.
 * @returns The number of user experiences deleted from the database. Technically, it should be either 1 (if the operation was successful) or 0 (if
 * the operation was not successful).
 * @throws {DatabaseError} if the user experiences collection is not initialized yet or if there is an issue with the database operation while
 * trying to update the user experience in the database.
 * @throws {InvalidInputError} if the user ID passed in as a parameter is not valid (not a positive integer).
 */
async function deleteUserExperience(user_ID: number): Promise<number> {
  if (!userExperiencesCollection) {
    throw new DatabaseError(
      "Error in deleting user experience; collection not initialized yet.",
    );
  }
  if (!isValidID(user_ID)) {
    const message = `Invalid input for user_ID: ${user_ID}. Should be a positive integer.`;
    console.log(message);
    throw new InvalidInputError(message);
  }
  try {
    const result = await userExperiencesCollection.deleteOne({
      user_ID: user_ID,
    });

    if (result.deletedCount === 0) {
      throw new DatabaseError(
        `No user experience deleted with ID: ${user_ID}.`,
      );
    }

    return result.deletedCount;
  } catch (error) {
    if (error instanceof MongoError) {
      console.error(error.message);
      throw new DatabaseError(error.message);
    } else if (error instanceof Error) {
      const message =
        "Unexpected error occurred while trying to delete user experience: " +
        error.message;
      console.error(message);
      throw new DatabaseError(message);
    } else {
      const message =
        "Unknown issue caught while trying to delete user experience.";
      console.error(message);
      throw new DatabaseError(message);
    }
  }
}

/**
 * Closes the connection to the MongoDB database.
 * @throws {DatabaseError} if there is an issue with closing the database connection.
 */
async function close() {
  try {
    await client.close();
    console.log("MongoDb connection closed.");
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.error(error.message);
      throw new DatabaseError(error.message);
    } else {
      console.log("Unknown error occurred while closing database connection.");
      throw new DatabaseError(
        "Unknown error occurred while closing database connection.",
      );
    }
  }
}

/**
 * Returns the MongoDB collection for user experiences.
 * @returns The MongoDB collection for user experiences.
 * @throws {DatabaseError} if the collection is not initialized yet.
 */
function getCollection(): Collection<UserExperience> {
  if (!userExperiencesCollection) {
    throw new DatabaseError(
      "Collection is not defined. Db should have been initialized properly before use.",
    );
  }
  return userExperiencesCollection;
}

export {
  initialize,
  addUserExperience,
  getSingleUserExperience,
  getAllUserExperiences,
  updateUserYOEUserExperience,
  deleteUserExperience,
  close,
  getCollection,
};
export type { ExperienceTypes, UserExperience };
