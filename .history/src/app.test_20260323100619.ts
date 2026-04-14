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

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  console.log("Mock Database started");
});

afterAll(async () => {
  await mongod.stop();
  console.log("Mock Database stopped");
});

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

const generatePokemonData = () =>
  userExperienceData.splice(
    Math.floor(Math.random() * userExperienceData.length),
    1,
  )[0];
vi.setConfig({ testTimeout: 5_000 });

const dbName = "active_portfolio_assignment_2_test";

test("Test #1: GET /userExperiences/:id - Success Case", async () => {
  const userExperience: model.UserExperience | undefined =
    generatePokemonData();

  if (userExperience != undefined) {
    await model.addUserExperience(
      userExperience.user_ID,
      userExperience.description,
      userExperience.years_of_experience,
      userExperience.experience_types,
    );

    const testResponse = await testRequest.get(
      "/userExperiences/" + userExperience.user_ID,
    );
    expect(testResponse.status).toBe(200);
  }
});

test("Test #2: POST /userExperiences/ - Success Case", async () => {
  const pokemon: model.UserExperience | undefined = generatePokemonData();

  if (pokemon != undefined) {
    const testResponse = await testRequest.post("/userExperiences").send({
      id: 2378645,
      description: "Database Engineer @ Google",
      yearsOfExperience: 5,
    });

    const cursor = await model.getCollection().find();
    const results = await cursor.toArray();

    expect(Array.isArray(results)).toBe(true);
    expect(results.length).toBe(1);
    expect(results[0]!.name.toLowerCase() == pokemon.name.toLowerCase()).toBe(
      true,
    );
    expect(results[0]!.type.toLowerCase() == pokemon.type.toLowerCase()).toBe(
      true,
    );
    expect(testResponse.status).toBe(200);
  }
});

test("GET /pokemons/getSingle - Failure Case (Invalid name)", async () => {
  const name = "";
  const type = "Grass";
  expect(async () => {
    await model.addUserExperience(name, type);
  }).rejects.toThrow();

  const testResponse = await testRequest.get("/pokemons/getSingle/" + name);
  expect(testResponse.status).toBe(404);
});

test("GET /pokemons/getSingle - Failure Case (Non-Existing name)", async () => {
  const name = "Clara";

  const testResponse = await testRequest.get("/pokemons/getSingle/" + name);
  expect(testResponse.status).toBe(500);
});

test("POST /pokemons/add - Failure Case (Invalid name)", async () => {
  const name = "";
  const type = "Grass";
  const testResponse = await testRequest.post("/pokemons/add").send({
    name: name,
    type: type,
  });
  expect(testResponse.status).toBe(400);
});

test("POST /pokemons/add - Failure Case (Invalid type)", async () => {
  const name = "Mewtwo";
  const type = "q";
  const testResponse = await testRequest.post("/pokemons/add").send({
    name: name,
    type: type,
  });
  expect(testResponse.status).toBe(400);
});

afterEach(async () => {
  await model.close();
});
