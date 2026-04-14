import validator from "validator";

/**
 * Validates the user experience data passed in as parameters to ensure they are in the correct format before being stored in the database.
 * @param user_ID - The unique identifier for the user experience to be stored in the database.
 * @returns A boolean indicating whether the user experience data is valid or not.
 * @throws {InvalidInputError} if any of the user experience data is invalid.
 */
function isValidID(user_ID: number) {
  if (user_ID === undefined || !Number.isInteger(user_ID) || user_ID <= 0) {
    console.warn("User ID must be a positive number.");
    return false;
  }
  return true;
}

/**
 * Validates the user experience data passed in as parameters to ensure they are in the correct format before being stored in the database.
 * @param description - A string describing the user experience to be stored in the database.
 * @returns A boolean indicating whether the user experience data is valid or not.
 * @throws {InvalidInputError} if the description input is invalid.
 */
function isValidDescription(description: string) {
  if (
    description === undefined ||
    !validator.isLength(description, { min: 1, max: 400 })
  ) {
    // Arbitrary number for max; still wanted to limit excessive description.
    console.warn(
      "The description should be less than 400 characters and at least one character long.",
    );
    return false;
  }

  return true;
}

/**
 * Validates the user experience data passed in as parameters to ensure they are in the correct format before being stored in the database.
 * @param years_of_experience - The number of years of experience of the user adding their experience to the database.
 * @returns A boolean indicating whether the user experience data is valid or not.
 * @throws {InvalidInputError} if any of the user experience data is invalid.
 */
function isValidYearsOfExperience(years_of_experience: number) {
  if (
    years_of_experience === undefined ||
    typeof years_of_experience !== "number" ||
    years_of_experience < 0
  ) {
    console.warn("Years of experience need to at least be 0.");
    return false;
  }

  return true;
}

export { isValidID, isValidDescription, isValidYearsOfExperience };
