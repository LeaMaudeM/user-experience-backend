# User Experience Backend

*Part of the **Active Portfolio** project. Frontend: [user-experience-frontend](https://github.com/LeaMaudeM/user-experience-frontend)*

## Project Description

This is the REST API behind **Active Portfolio**, a web app for keeping track of your professional experience in one place. It's for students and job seekers who want an easy way to record what they've done and what they're good at, so it's ready when they need it for a resume or an interview.

The API stores **user experience** entries in a database. Each entry has:

- a **user ID** (a positive whole number)
- a **description** (up to 400 characters)
- the **years of experience** (0 or more)
- optional lists of **technical skills**, **soft skills**, **awards** and **hobbies**

With this API you can:

- **Add** an entry: `POST /userExperiences`
- **Get all** the entries: `GET /userExperiences/all`
- **Get one** entry by ID: `GET /userExperiences/:id`
- **Update** an entry's description and years of experience: `PUT /userExperiences/:id`
- **Delete** an entry: `DELETE /userExperiences/:id`

Invalid input is rejected with a clear message (400) before anything is saved, and database problems return a separate error (500), so the frontend can show the user exactly what went wrong.

## Context

Active Portfolio was a solo assignment at John Abbott College (April 2026). It's split into two repositories: this backend, and a React [frontend](https://github.com/LeaMaudeM/user-experience-frontend) that calls it.

## Purpose

The goal was to build a complete, tested backend for a real full-stack app:

- An **Express** API organized into **controllers** (routes) and a **model** (database access)
- Full **CRUD** on a **MongoDB** database
- **Validation** of every input, with custom error types (`InvalidInputError`, `DatabaseError`)
- **Logging** of every request
- **Automated tests** for both the model and the routes

## How it's built

- **Node.js + TypeScript**, with **Express 5**
- **MongoDB** (online database) through the official MongoDB driver
- **validator** for checking input
- **Pino** for request logging
- **CORS** enabled so the React frontend can call the API from another port
- **Vitest** tests (50 in total): model tests on a temporary in-memory database (**mongodb-memory-server**), and route tests with **Supertest**

## Running it locally

You'll need Node.js and a MongoDB database (MongoDB Atlas works).

1. Clone the repository and run `npm install`
2. Create a `.env` file at the root with your database connection, split in three parts:
   ```
   URL_PRE=mongodb+srv://<your-user>:
   MONGODB_PWD=<your-password>
   URL_POST=@<your-cluster>.mongodb.net/
   ```
   The `.env` file is ignored by Git, so your password is never committed.
3. Build with `npx tsc`, then start the server with `node dist/server.js`
4. The API runs on `http://localhost:1339`

To run the tests: `npm test`

## Using the app

With the backend running, start the [frontend](https://github.com/LeaMaudeM/user-experience-frontend) with `npm run dev` and open `http://localhost:5173/`.

- **Home** (`/`, or the "Visit Home" tab): shows "Welcome to the Active Portfolio website Guest!". Add your name to the URL to be greeted by name: `http://localhost:5173/?name=Lea`
- **Add a UE** (`/add`):
  - User ID must be a positive integer
  - Description must be under 400 characters
  - Years of experience must be 0 or a positive integer
  - Technical skills, soft skills, awards and hobbies are optional
- **Get All UEs** (`/all`): press the button to see every entry in the database
- **Get a Single UE** (`/single`): the ID must be a positive integer and must exist in the database
- **Update a UE** (`/update`): the ID must exist; the new description must be under 400 characters, and the new years of experience must be 0 or a positive integer
- **Delete a UE** (`/delete`): the ID must exist in the database

## Repository structure

- `src/server.ts`: connects to the database and starts the server
- `src/app.ts`: sets up Express (CORS, JSON, logging) and loads the routes
- `src/controllers/`: the routes (`userExperienceController`, `homeController`, `errorController`)
- `src/models/`: database access, input validation and custom errors
- `src/*.test.ts`, `src/models/*.test.ts`: the tests
- `src/logger.ts`: logging setup
