import * as model from "./userExperienceModelMongoDb.js";
import { MongoMemoryServer } from "mongodb-memory-server";
let mongodb: MongoMemoryServer;

const userExperienceData: model.UserExperience[] = [
  {
    user_ID: 2369672,
    description: "Database engineer @ Google.",
    years_of_experience: 23,
  },
  {
    user_ID: 2268671,
    description: "Networking engineer @ Amazon.",
    years_of_experience: 16,
    experience_types: {
      technical_skills: ["Hardware systems", "Assembly"],
      soft_skills: ["Peer feedback"],
    },
  },
  {
    user_ID: 2167670,
    description: "Student in Computer Science @ Vanier.",
    years_of_experience: 2,
    experience_types: {
      hobbies: ["Hiking"],
      awards: ["Dean's List Fall 2024"],
    },
  },
];

/**
 * Sets up a mock MongoDB instance before running all tests.
 * NOTE: Each test will initialize a new database, so the data will not persist across tests.
 * After all tests are completed, the mock MongoDB instance is stopped.
 */
beforeAll(async () => {
  mongodb = await MongoMemoryServer.create();
  console.log("Mock Database started.");
}, 120_000);

/**
 * Closes the connection to the mock MongoDB instance after all tests have been completed.
 */
afterAll(async () => {
  await mongodb.stop();
  console.log("Mock Database stopped.");
});

/**
 * Generates a random user experience data object from the predefined array of user experience data.
 * @returns A random user experience data object from the predefined array of user experience data.
 */
const generateUserExperienceData = () => {
  const index = Math.floor(Math.random() * userExperienceData.length);
  return userExperienceData.slice(index, index + 1)[0];
};

const dbName = "user_experiences_db_test";
vi.setConfig({ testTimeout: 5_000 });

/**
 * A new database is initialized before each test to ensure that the tests are independent and not affecting each other.
 * @throws {Error} if there is an issue initializing the database connection.
 */
beforeEach(async () => {
  try {
    const url = mongodb.getUri();
    await model.initialize(dbName, true, url);
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.log(error.message);
    } else {
      console.log("An unknown error occurred.");
    }
  }
});

/**
 * Closes the connection to the mock MongoDB instance after each test to ensure that the tests are independent and not affecting each other.
 */
afterEach(async () => {
  await model.close();
});

// TESTS.
// Added tests from 1.4 Exercise and changed the data for more relevance.
test("Add User Experience Test #1 - Success Cases.", async () => {
  const userExperience: model.UserExperience | undefined =
    generateUserExperienceData();
  await model.addUserExperience(
    userExperience!.user_ID,
    userExperience!.description,
    userExperience!.years_of_experience,
    userExperience!.experience_types,
  );
  const cursor = await model.getCollection().find();
  const results = await cursor.toArray();

  expect(Array.isArray(results)).toBe(true);
  expect(results.length).toBe(1);
  expect(results[0]!.user_ID == userExperience!.user_ID).toBe(true);
  expect(
    results[0]!.years_of_experience == userExperience!.years_of_experience,
  ).toBe(true);
});

test("Add User Experiences Test #2 - Success Cases.", async () => {
  const userExperience1: model.UserExperience | undefined =
    generateUserExperienceData();
  const userExperience2: model.UserExperience | undefined =
    generateUserExperienceData();
  await model.addUserExperience(
    userExperience1!.user_ID,
    userExperience1!.description,
    userExperience1!.years_of_experience,
    userExperience1!.experience_types,
  );
  await model.addUserExperience(
    userExperience2!.user_ID,
    userExperience2!.description,
    userExperience2!.years_of_experience,
    userExperience2!.experience_types,
  );
  const cursor = await model.getCollection().find();
  const results = await cursor.toArray();

  expect(Array.isArray(results)).toBe(true);
  expect(results.length).toBe(2);
  expect(results[0]!.user_ID).toBe(userExperience1!.user_ID);
  expect(results[1]!.user_ID).toBe(userExperience2!.user_ID);
});

test("Add User Experience Test #3 - Failing Case With Invalid Negative User ID.", async () => {
  const user_ID: number = -145;
  const description: string = "Software Engineer";
  const years_of_experience: number = 5;
  const experience_types: model.ExperienceTypes = {
    technical_skills: ["JavaScript", "TypeScript"],
    soft_skills: ["Communication", "Teamwork"],
  };

  await expect(
    model.addUserExperience(
      user_ID,
      description,
      years_of_experience,
      experience_types,
    ),
  ).rejects.toThrow();
});

test("Add User Experience Test #4 - Failing Case With Invalid Empty Description.", async () => {
  const user_ID: number = 3564342;
  const description: string = "";
  const years_of_experience: number = 5;
  const experience_types: model.ExperienceTypes = {
    technical_skills: ["TypeScript", "Python"],
    soft_skills: ["Talkative", "Listener"],
  };

  await expect(
    model.addUserExperience(
      user_ID,
      description,
      years_of_experience,
      experience_types,
    ),
  ).rejects.toThrow();
});

test("Add User Experience Test #5 - Failing Case With Invalid Negative Years of Experience.", async () => {
  const user_ID: number = 3564342;
  const description: string = "Software Engineer";
  const years_of_experience: number = -1;
  const experience_types: model.ExperienceTypes = {
    technical_skills: ["TypeScript", "Python"],
    soft_skills: ["Talkative", "Listener"],
  };

  await expect(
    model.addUserExperience(
      user_ID,
      description,
      years_of_experience,
      experience_types,
    ),
  ).rejects.toThrow();
});

test("Find User Experience by User ID Test #6 - Success Cases.", async () => {
  const userExperience: model.UserExperience | undefined =
    generateUserExperienceData();
  await model.addUserExperience(
    userExperience!.user_ID,
    userExperience!.description,
    userExperience!.years_of_experience,
    userExperience!.experience_types,
  );
  const userExperienceFound = await model.getSingleUserExperience(
    userExperience!.user_ID,
  );

  expect(userExperienceFound!.user_ID).toBe(userExperience!.user_ID);
  expect(userExperienceFound!.description).toBe(userExperience!.description);
  expect(userExperienceFound!.years_of_experience).toBe(
    userExperience!.years_of_experience,
  );
  expect(userExperienceFound!.experience_types).toEqual(
    userExperience!.experience_types,
  );
});

test("Find User Experience by User ID Test #7 - Failing Case With Invalid Negative User ID.", async () => {
  const user_ID: number = -2345662;

  await expect(model.getSingleUserExperience(user_ID)).rejects.toThrow();
});

test("Find User Experience by User ID Test #8 - Failing Case With Invalid Null User ID.", async () => {
  // Forced the null value to be treated as a number.
  // Reference: https://www.w3schools.com/typescript/typescript_casting.php
  const user_ID: number = null as unknown as number;

  await expect(model.getSingleUserExperience(user_ID)).rejects.toThrow();
});

test("Find User Experience by User ID Test #9 - Failing Case With Invalid Non-Existing User ID.", async () => {
  const user_ID: number = 1234567;

  await expect(model.getSingleUserExperience(user_ID)).rejects.toThrow();
});

test("Find all User Experiences Test #10 - Success Cases With User Experiences.", async () => {
  const userExperience1: model.UserExperience | undefined =
    generateUserExperienceData();
  const userExperience2: model.UserExperience | undefined =
    generateUserExperienceData();
  await model.addUserExperience(
    userExperience1!.user_ID,
    userExperience1!.description,
    userExperience1!.years_of_experience,
    userExperience1!.experience_types,
  );
  await model.addUserExperience(
    userExperience2!.user_ID,
    userExperience2!.description,
    userExperience2!.years_of_experience,
    userExperience2!.experience_types,
  );

  const result: model.UserExperience[] = await model.getAllUserExperiences();

  expect(result.length).toBe(2);
});

test("Find all User Experiences Test #11 - Success Cases with No User Experiences.", async () => {
  const result: model.UserExperience[] = await model.getAllUserExperiences();

  expect(result.length).toBe(0);
});

test("Update User Experience Test #12 - Success Cases.", async () => {
  const userExperience: model.UserExperience | undefined =
    generateUserExperienceData();
  await model.addUserExperience(
    userExperience!.user_ID,
    userExperience!.description,
    userExperience!.years_of_experience,
    userExperience!.experience_types,
  );
  const updatedUserExperience = await model.updateUserExperience(
    userExperience!.user_ID,
    userExperience!.years_of_experience + 1,
    userExperience!.description,
  );
  await expect(updatedUserExperience!.years_of_experience).toBe(
    userExperience!.years_of_experience + 1,
  );
});

test("Update User Experience Test #13 - Failing Cases With Invalid Non-Existing Old User ID.", async () => {
  const userExperience: model.UserExperience | undefined =
    generateUserExperienceData();
  await model.addUserExperience(
    userExperience!.user_ID,
    userExperience!.description,
    userExperience!.years_of_experience,
    userExperience!.experience_types,
  );

  await expect(
    model.updateUserExperience(
      9090909,
      userExperience!.years_of_experience,
      userExperience!.description,
    ),
  ).rejects.toThrow();
});

test("Update User Experience Test #14 - Failing Cases With Invalid Negative Old User Years Of Experience.", async () => {
  const userExperience: model.UserExperience | undefined =
    generateUserExperienceData();
  await model.addUserExperience(
    userExperience!.user_ID,
    userExperience!.description,
    userExperience!.years_of_experience,
    userExperience!.experience_types,
  );

  await expect(
    model.updateUserExperience(
      -4567890,
      userExperience!.years_of_experience,
      userExperience!.description,
    ),
  ).rejects.toThrow();
});

test("Update User Experience Test #15 - Failing Cases With Invalid Null Old User Years Of Experience.", async () => {
  const userExperience: model.UserExperience | undefined =
    generateUserExperienceData();
  await model.addUserExperience(
    userExperience!.user_ID,
    userExperience!.description,
    userExperience!.years_of_experience,
    userExperience!.experience_types,
  );

  await expect(
    model.updateUserExperience(
      null as unknown as number,
      userExperience!.years_of_experience,
      userExperience!.description,
    ),
  ).rejects.toThrow();
});

test("Update User Experience Test #16 - Failing Cases With Invalid Negative New User Years Of Experience.", async () => {
  const userExperience: model.UserExperience | undefined =
    generateUserExperienceData();
  await model.addUserExperience(
    userExperience!.user_ID,
    userExperience!.description,
    userExperience!.years_of_experience,
    userExperience!.experience_types,
  );

  await expect(
    model.updateUserExperience(
      userExperience!.user_ID,
      -4567890,
      userExperience!.description,
    ),
  ).rejects.toThrow();
});

test("Update User Experience Test #17 - Failing Cases With Invalid Null New User Years Of Experience.", async () => {
  const userExperience: model.UserExperience | undefined =
    generateUserExperienceData();
  await model.addUserExperience(
    userExperience!.user_ID,
    userExperience!.description,
    userExperience!.years_of_experience,
    userExperience!.experience_types,
  );

  await expect(
    model.updateUserExperience(
      userExperience!.user_ID,
      null as unknown as number,
      userExperience!.description,
    ),
  ).rejects.toThrow();
});

test("Delete User Experience Test #18 - Success Cases.", async () => {
  const userExperience: model.UserExperience | undefined =
    generateUserExperienceData();
  await model.addUserExperience(
    userExperience!.user_ID,
    userExperience!.description,
    userExperience!.years_of_experience,
    userExperience!.experience_types,
  );
  const result = await model.deleteUserExperience(userExperience!.user_ID);

  expect(result).toBe(1);
});

test("Delete User Experience Test #19 - Failing Case With Invalid Non-Existing User ID.", async () => {
  await expect(model.deleteUserExperience(9090909)).rejects.toThrow();
});

test("Delete User Experience Test #20 - Failing Case With Invalid Negative User ID.", async () => {
  await expect(model.deleteUserExperience(-9090909)).rejects.toThrow();
});

test("Delete User Experience Test #21 - Failing Case With Invalid Null User ID.", async () => {
  await expect(
    model.deleteUserExperience(null as unknown as number),
  ).rejects.toThrow();
});
