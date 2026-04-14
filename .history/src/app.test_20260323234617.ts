import * as model from "./models/userExperienceModelMongoDb.js";
import { MongoMemoryServer } from "mongodb-memory-server";
import app from "./app.js";
import supertest from "supertest";
import { vi, test } from "vitest";

const testRequest = supertest(app);
let mongod: MongoMemoryServer;

const userExperienceData: model.UserExperience[] = [
  {
    user_ID: 1234567,
    description: "Database engineer @ Google.",
    years_of_experience: 23,
  },
  {
    user_ID: 7654321,
    description: "Networking engineer @ Amazon.",
    years_of_experience: 16,
    experience_types: {
      technical_skills: ["Hardware systems", "Assembly"],
      soft_skills: ["Peer feedback", "Public speaker"],
    },
  },
  {
    user_ID: 2348675,
    description: "Student in Computer Engineering @ Concordia.",
    years_of_experience: 2,
    experience_types: {
      hobbies: ["Reading", "Writing"],
      awards: ["Dean's List Fall 2024 & Winter 2026"],
    },
  },
];

/**
 * Sets up a mock MongoDB instance before running all tests.
 * NOTE: Each test will initialize a new database, so the data will not persist across tests.
 * After all tests are completed, the mock MongoDB instance is stopped.
 */
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  console.log("Mock Database started");
});

/**
 * Closes the connection to the mock MongoDB instance after all tests have been completed.
 */
afterAll(async () => {
  await mongod.stop();
  console.log("Mock Database stopped");
});

/**
 * Generates a random user experience data object from the predefined array of user experience data.
 * @returns A random user experience data object from the predefined array of user experience data.
 */
const generatePokemonData = () =>
  userExperienceData.splice(
    Math.floor(Math.random() * userExperienceData.length),
    1,
  )[0];

const dbName = "user_experiences_db_test";
vi.setConfig({ testTimeout: 5_000 });

/**
 * A new database is initialized before each test to ensure that the tests are independent and not affecting each other.
 * @throws {Error} if there is an issue initializing the database connection.
 */
beforeEach(async () => {
  try {
    const url: string = mongod.getUri();
    await model.initialize(dbName, true, url);
  } catch (err: unknown) {
    if (err instanceof Error) {
      console.log(err.message);
    } else {
      console.log("An unknown error occurred.");
    }
  }
});

test("Test #1: POST /userExperiences - Success Case (Generated Data)", async () => {
  const userExperience: model.UserExperience | undefined =
    generatePokemonData();

  if (userExperience != undefined) {
    const testResponse = await testRequest.post("/userExperiences").send({
      id: userExperience.user_ID,
      description: userExperience.description,
      yearsOfExperience: userExperience.years_of_experience,
    });

    const cursor = await model.getCollection().find();
    const results = await cursor.toArray();
    const addOperation = await model.addUserExperience(
      userExperience.user_ID,
      userExperience.description,
      userExperience.years_of_experience,
    );

    expect(addOperation).toBeDefined();
    expect(results[0]?.user_ID).toBe(userExperience.user_ID);
    expect(results[0]?.description).toBe(userExperience.description);
    expect(results[0]?.years_of_experience).toBe(
      userExperience.years_of_experience,
    );
    expect(results.length).toBe(1);
    expect(testResponse.status).toBe(200);
  }
});

test("Test #2: POST /userExperiences - Success Case (Manually chosen data)", async () => {
  const id: number = 1;
  const description: string =
    "3rd Year Computer Science Student @ Saint-Laurent";
  const yearsOfExperience: number = 3;

  const testResponse = await testRequest.post("/userExperiences").send({
    id: id,
    description: description,
    yearsOfExperience: yearsOfExperience,
  });

  const cursor = await model.getCollection().find();
  const results = await cursor.toArray();
  const addOperation = await model.addUserExperience(
    id,
    description,
    yearsOfExperience,
  );

  expect(addOperation).toBeDefined();
  expect(Array.isArray(results)).toBe(true);
  expect(results.length).toBe(1);
  expect(results[0]?.user_ID).toBe(1);
  expect(results[0]?.description).toBe(
    "3rd Year Computer Science Student @ Saint-Laurent",
  );
  expect(testResponse.status).toBe(200);
});

test("Test #3: POST /userExperiences/ - Success Case (Years of Experience: 0)", async () => {
  const testResponse = await testRequest.post("/userExperiences").send({
    id: 2,
    description: "Businessman in Data Analysis",
    yearsOfExperience: 0,
  });

  const cursor = await model.getCollection().find();
  const results = await cursor.toArray();

  expect(results.length).toBe(1);
  expect(testResponse.status).toBe(200);
  expect(results[0]?.years_of_experience).toBe(0);
});

test("Test #4: POST /userExperiences/ - Failure Case (Negative ID)", async () => {
  const testResponse = await testRequest.post("/userExperiences").send({
    id: -1,
    description: "Senior Programmer @ CAE",
    yearsOfExperience: 25,
  });

  const cursor = await model.getCollection().find();
  const results = await cursor.toArray();

  expect(results.length).toBe(0);
  expect(testResponse.status).toBe(400);
});

test("Test #5: POST /userExperiences/ - Failure Case (ID: 0)", async () => {
  const testResponse = await testRequest.post("/userExperiences").send({
    id: 0,
    description: "Senior Programmer @ CAE",
    yearsOfExperience: 25,
  });

  const cursor = await model.getCollection().find();
  const results = await cursor.toArray();

  expect(results.length).toBe(0);
  expect(testResponse.status).toBe(400);
});

test("Test #6: POST /userExperiences/ - Failure Case (Undefined ID)", async () => {
  const testResponse = await testRequest.post("/userExperiences").send({
    id: undefined,
    description: "Senior Programmer @ CAE",
    yearsOfExperience: 25,
  });

  const cursor = await model.getCollection().find();
  const results = await cursor.toArray();

  expect(results.length).toBe(0);
  expect(testResponse.status).toBe(400);
});

test("Test #7: POST /userExperiences/ - Failure Case (Empty description)", async () => {
  const testResponse = await testRequest.post("/userExperiences").send({
    id: 2,
    description: "",
    yearsOfExperience: 15,
  });

  const cursor = await model.getCollection().find();
  const results = await cursor.toArray();

  expect(results.length).toBe(0);
  expect(testResponse.status).toBe(400);
});

test("Test #8: POST /userExperiences/ - Failure Case (Negative Number for Years of Experience)", async () => {
  const testResponse = await testRequest.post("/userExperiences").send({
    id: 2,
    description: "",
    yearsOfExperience: -6,
  });

  const cursor = await model.getCollection().find();
  const results = await cursor.toArray();

  expect(results.length).toBe(0);
  expect(testResponse.status).toBe(400);
});

test("Test #9: POST /userExperiences/ - Failure Case (Years of Experience: Undefined)", async () => {
  const testResponse = await testRequest.post("/userExperiences").send({
    id: 2789563,
    description: "Senior Programmer @ CAE",
    yearsOfExperience: undefined,
  });

  const cursor = await model.getCollection().find();
  const results = await cursor.toArray();

  expect(results.length).toBe(0);
  expect(testResponse.status).toBe(400);
});

test("Test #10: GET /userExperiences/:id - Success Case", async () => {
  const generatedUserExperience: model.UserExperience | undefined =
    generatePokemonData();

  if (generatedUserExperience != undefined) {
    const testResponse1 = await testRequest.post("/userExperiences").send({
      id: generatedUserExperience.user_ID,
      description: generatedUserExperience.description,
      yearsOfExperience: generatedUserExperience.years_of_experience,
    });

    expect(testResponse1.status).toBe(200);

    const id: number = generatedUserExperience.user_ID;
    const userExperience: model.UserExperience =
      await model.getSingleUserExperience(id);
    const testResponse2 = await testRequest.get("/userExperiences/" + id);

    expect(userExperience.user_ID).toBe(id);
    expect(testResponse2.status).toBe(200);
  }
});

test("Test #11: GET /userExperiences/:id - Failure Case (Non-Existing ID)", async () => {
  const id: number = 9999999;

  expect(async () => {
    await model.getSingleUserExperience(id);
  }).rejects.toThrow();

  const testResponse = await testRequest.get("/userExperiences/" + id);
  expect(testResponse.status).toBe(500);
});

test("Test #12: GET /userExperiences/:id - Failure Case (Undefined ID)", async () => {
  const id = undefined;

  expect(async () => {
    await model.getSingleUserExperience(id!);
  }).rejects.toThrow();

  const testResponse = await testRequest.get("/userExperiences/" + id);

  expect(testResponse.status).toBe(400);
});

test("Test #13: GET /userExperiences/:id - Failure Case (Negative ID)", async () => {
  const id = -4;

  expect(async () => {
    await model.getSingleUserExperience(id);
  }).rejects.toThrow();

  const testResponse = await testRequest.get("/userExperiences/" + id);

  expect(testResponse.status).toBe(400);
});

test("Test #14: GET /userExperiences/:id - Failure Case (ID: 0)", async () => {
  const id = 0;

  expect(async () => {
    await model.getSingleUserExperience(id);
  }).rejects.toThrow();

  const testResponse = await testRequest.get("/userExperiences/" + id);

  expect(testResponse.status).toBe(400);
});

test("Test #15: GET /userExperiences/all - Success Case (With empty database)", async () => {
  const testResponse = await testRequest.get("/userExperiences/all");
  const cursor = await model.getCollection().find();
  const results = await cursor.toArray();

  expect(results.length).toBe(0);
  expect(testResponse.status).toBe(200);
});

test("Test #16: GET /userExperiences/all - Success Case (With filled database)", async () => {
  const generatedUserExperience: model.UserExperience | undefined =
    generatePokemonData();

  if (generatedUserExperience != undefined) {
    const testResponse1 = await testRequest.post("/userExperiences").send({
      id: generatedUserExperience.user_ID,
      description: generatedUserExperience.description,
      yearsOfExperience: generatedUserExperience.years_of_experience,
    });

    expect(testResponse1.status).toBe(200);

    const testResponse = await testRequest.get("/userExperiences/all");
    const cursor = await model.getCollection().find();
    const results = await cursor.toArray();

    expect(results.length).toBe(1);
    expect(testResponse.status).toBe(200);
  }
});

test("Test #17: GET /userExperiences/all - Failure Case (Closing the connection)", async () => {
  await model.close();
  const testResponse = await testRequest.get("/userExperiences/all");

  expect(testResponse.status).toBe(500);
});

test("Test #18: PUT /userExperiences/:id - Success Case (Manually chosen data)", async () => {
  const testResponse1 = await testRequest.post("/userExperiences").send({
    id: 1,
    description: "3rd Year Computer Science Student @ Saint-Laurent",
    yearsOfExperience: 3,
  });

  expect(testResponse1.status).toBe(200);

  const testResponse2 = await testRequest
    .put("/userExperiences/1")
    .send({ new_id: 10 });

  const cursor = await model.getCollection().find();
  const results = await cursor.toArray();

  expect(results[0]?.user_ID).toBe(10);
  expect(testResponse2.status).toBe(200);
});

test("Test #19: PUT /userExperiences/:id - Failure Case (Negative Old ID)", async () => {
  const testResponse2 = await testRequest
    .put("/userExperiences/-1")
    .send({ new_id: 10 });

  expect(testResponse2.status).toBe(400);
});

test("Test #20: PUT /userExperiences/:id - Failure Case (Old ID: 0)", async () => {
  const testResponse2 = await testRequest
    .put("/userExperiences/0")
    .send({ new_id: 10 });

  expect(testResponse2.status).toBe(400);
});

test("Test #21: PUT /userExperiences/:id - Failure Case (Non-Existing Old ID)", async () => {
  const testResponse2 = await testRequest
    .put("/userExperiences/50")
    .send({ new_id: 10 });

  expect(testResponse2.status).toBe(500);
});

test("Test #22: PUT /userExperiences/:id - Failure Case (Negative New ID)", async () => {
  const testResponse1 = await testRequest.post("/userExperiences").send({
    id: 1,
    description: "3rd Year Computer Science Student @ Saint-Laurent",
    yearsOfExperience: 3,
  });

  expect(testResponse1.status).toBe(200);

  const testResponse2 = await testRequest
    .put("/userExperiences/1")
    .send({ new_id: -2 });

  expect(testResponse2.status).toBe(400);
});

test("Test #23: PUT /userExperiences/:id - Failure Case (New ID: 0)", async () => {
  const testResponse1 = await testRequest.post("/userExperiences").send({
    id: 1,
    description: "3rd Year Computer Science Student @ Saint-Laurent",
    yearsOfExperience: 3,
  });

  expect(testResponse1.status).toBe(200);

  const testResponse2 = await testRequest
    .put("/userExperiences/1")
    .send({ new_id: 0 });

  expect(testResponse2.status).toBe(400);
});

test("Test #24: DELETE /userExperiences/:id - Success Case", async () => {
  const generatedUserExperience: model.UserExperience | undefined =
    generatePokemonData();

  if (generatedUserExperience != undefined) {
    const testResponse1 = await testRequest.post("/userExperiences").send({
      id: generatedUserExperience.user_ID,
      description: generatedUserExperience.description,
      yearsOfExperience: generatedUserExperience.years_of_experience,
    });

    expect(testResponse1.status).toBe(200);

    const id: number = generatedUserExperience.user_ID;
    const deletedCount: number = await model.deleteUserExperience(id);
    const testResponse2 = await testRequest.get("/userExperiences/" + id);

    const cursor = await model.getCollection().find();
    const results = await cursor.toArray();

    expect(results.length).toBe(0);
    expect(deletedCount).toBe(1);
    expect(testResponse2.status).toBe(200);
  }
});

test("Test #25: DELETE /userExperiences/:id - Failure Case (Non-Existing ID)", async () => {
  const id: number = 9999999;

  const testResponse = await testRequest.delete("/userExperiences/" + id);
  expect(testResponse.status).toBe(500);
});

test("Test #25: DELETE /userExperiences/:id - Failure Case (Negative ID)", async () => {
  const id: number = -4567894;

  const testResponse = await testRequest.delete("/userExperiences/" + id);
  expect(testResponse.status).toBe(400);
});

test("Test #25: DELETE /userExperiences/:id - Failure Case (ID: 0)", async () => {
  const id: number = 0;

  const testResponse = await testRequest.delete("/userExperiences/" + id);
  expect(testResponse.status).toBe(400);
});

test("Test #25: DELETE /userExperiences/:id - Failure Case (Undefined ID)", async () => {
  const id = undefined;

  const testResponse = await testRequest.delete("/userExperiences/" + id);
  expect(testResponse.status).toBe(400);
});

/**
 * Closes the connection to the mock MongoDB instance after each test to ensure that the tests are independent and not affecting each other.
 */
afterEach(async () => {
  await model.close();
});
