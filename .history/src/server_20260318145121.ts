// import { createServer, IncomingMessage, ServerResponse } from "http";
// import * as model from "./models/userExperienceModelMongoDb.js";
// import { DatabaseError } from "./models/DatabaseError.js";

// const port: number = 1339;
// const url = `${process.env.URL_PRE}${process.env.MONGODB_PWD}${process.env.URL_POST}`;
// let initialized = model.initialize("active_portfolio_test_db", false, url);

// /**
//  * Handles adding a user experience to the database.
//  * @param user_ID - The unique identifier for the user.
//  * @param description - A small description of the user's experience.
//  * @param years_of_experience - The number of years of experience the user has in the field.
//  * @param experience_types - An optional object containing many different arrays of strings for technical skills, soft skills, hobbies,
//  * and awards related to the user's experience.
//  * @returns A string indicating whether the user was successfully added to the database or not. In case of a successful operation, the
//  * string also contains the user ID, description, years of experience, and if any, the technical skills, soft skills, hobbies, and awards
//  * of the user experience that was added to the database.
//  */
// async function handleAddUserExperience(
//     user_ID: number,
//     description: string,
//     years_of_experience: number,
//     experience_types?: model.ExperienceTypes,
// ): Promise<string> {
//     try {
//         const result: model.UserExperience = await model.addUserExperience(
//             user_ID,
//             description,
//             years_of_experience,
//             experience_types,
//         );
//         return `Added new user experience for user ${user_ID} with ${years_of_experience} years of experience: ${description} \n
//             Technical skills (if any): ${experience_types?.technical_skills}\n
//             Soft skills (if any): ${experience_types?.soft_skills}\n
//             Hobbies (if any): ${experience_types?.hobbies}\n
//             Awards (if any): ${experience_types?.awards}`;
//     } catch (error: unknown) {
//         if (error instanceof DatabaseError) {
//             return (
//                 `Failed to add user experience with user ID ${user_ID}.\n` +
//                 error.message
//             );
//         } else if (error instanceof Error) {
//             return (
//                 `Failed to add user experience with user ID ${user_ID}.\n` +
//                 error.message
//             );
//         } else {
//             return `Failed to add user experience with user ID ${user_ID}.`;
//         }
//     }
// }

// /**
//  * Handles reading a user experience from the database with a given user ID.
//  * @param user_ID - The unique identifier for the user experience to be read from the database.
//  * @returns A string indicating whether the user experience was successfully found in the database or not.
//  */
// async function handleReadOneUserExperience(user_ID: number): Promise<string> {
//     try {
//         const result: model.UserExperience =
//             await model.getSingleUserExperience(user_ID);
//         return `Found user experience for user with ID ${user_ID}.`;
//     } catch (error: unknown) {
//         if (error instanceof DatabaseError) {
//             return (
//                 `Failed to find user experience with user ID ${user_ID}.\n` +
//                 error.message
//             );
//         } else if (error instanceof Error) {
//             return (
//                 `Failed to find user experience with user ID ${user_ID}.\n` +
//                 error.message
//             );
//         } else {
//             return `Failed to find user experience with user ID ${user_ID} due to an unknown error.`;
//         }
//     }
// }

// /**
//  * Handles reading all user experiences from the database.
//  * @returns An array of all user experiences that exist in the database.
//  * @throws {DatabaseError} if there is an issue with retrieving the user experiences from the database, or if an unknown error occurs while
//  * trying to do so.
//  */
// async function handleReadAllUserExperience(): Promise<model.UserExperience[]> {
//     try {
//         const result: model.UserExperience[] = await model.getAllUserExperiences();
//         console.table(result);
//         return result;
//     } catch (error: unknown) {
//         const message: string =
//             "Failed to retrieve all user experiences from the database.\n";
//         if (error instanceof DatabaseError) {
//             console.error(`${message}${error.message}`);
//             throw new DatabaseError(`${message}${error.message}`);
//         } else if (error instanceof Error) {
//             console.error(`${message}${error.message}`);
//             throw new DatabaseError(`${message}${error.message}`);
//         } else {
//             console.error(`${message}Unknown error occurred.`);
//             throw new DatabaseError(`${message}Unknown error occurred.`);
//         }
//     }
// }

// /**
//  * Handles updating a user experience's user ID in the database with a given old user ID and a user ID to update the old one with.
//  * @param old_user_ID - The unique identifier for the user experience to be updated in the database.
//  * @param new_user_ID - The new unique identifier to update the old user ID with for the user experience in the database.
//  * @returns A string indicating whether the user experience was successfully updated in the database or not.
//  */
// async function handleUpdateUserIDUserExperience(
//     old_user_ID: number,
//     new_user_ID: number,
// ): Promise<string> {
//     try {
//         const result: model.UserExperience = await model.updateUserIDUserExperience(
//             old_user_ID,
//             new_user_ID,
//         );
//         return `Updated user experience with old user ID ${old_user_ID} to new user ID ${new_user_ID}.`;
//     } catch (error: unknown) {
//         if (error instanceof DatabaseError) {
//             return (
//                 `Failed to update user experience with old user ID ${old_user_ID} to new user ID ${new_user_ID}.\n` +
//                 error.message
//             );
//         } else if (error instanceof Error) {
//             return (
//                 `Failed to update user experience with old user ID ${old_user_ID} to new user ID ${new_user_ID}.\n` +
//                 error.message
//             );
//         } else {
//             return (
//                 "Failed to update user experience with old user ID " +
//                 old_user_ID +
//                 " to new user ID " +
//                 new_user_ID +
//                 ": " +
//                 error
//             );
//         }
//     }
// }

// /**
//  * Handles deleting a user experience from the database with a given user ID.
//  * @param user_ID - The unique identifier of the user experience to be deleted from the database.
//  * @returns A string indicating whether the user experience was successfully deleted from the database or not.
//  */
// async function handleDeleteUserExperience(user_ID: number): Promise<string> {
//     try {
//         const deletedCount = await model.deleteUserExperience(user_ID);
//         if (deletedCount === 0) {
//             return `No user experience found with user ID ${user_ID} to delete.`;
//         } else {
//             return `Deleted user experience with user ID ${user_ID}.`;
//         }
//     } catch (error: unknown) {
//         if (error instanceof DatabaseError) {
//             return (
//                 `Failed to delete user experience with user ID ${user_ID}.\n` +
//                 error.message
//             );
//         } else if (error instanceof Error) {
//             return (
//                 `Failed to delete user experience with user ID ${user_ID}.\n` +
//                 error.message
//             );
//         } else {
//             return `Failed to delete user experience with user ID ${user_ID}.`;
//         }
//     }
// }

// createServer(async function (
//     request: IncomingMessage,
//     response: ServerResponse,
// ): Promise<void> {
//     await initialized;
//     response.writeHead(200, { "Content-Type": "text/plain" });
//     response.write(
//         "***** Success cases for adding user experiences to the database. *****\n",
//     );
//     response.write(
//         (await handleAddUserExperience(
//             2470673,
//             "Etudiant en informatique @ Gerald-Godin.",
//             7,
//             {
//                 technical_skills: ["Game Development", "Java"],
//                 soft_skills: ["Discipline", "On time"],
//                 hobbies: ["Video Games", "Programming"],
//                 awards: ["Best Student Award 2023"],
//             },
//         )) + "\n",
//     );
//     response.write(
//         "\n" +
//         (await handleAddUserExperience(
//             3465907,
//             "Student in Cybersecurity @ Concordia.",
//             7,
//             {
//                 technical_skills: ["Operating Systems", "Security"],
//                 soft_skills: ["Teamwork", "Communication"],
//                 hobbies: ["Hiking", "Cooking"],
//             },
//         )) +
//         "\n",
//     );
//     response.write(
//         "\n" +
//         (await handleAddUserExperience(
//             3423687,
//             "Student in Computer Science @ John Abbott College.",
//             7,
//             {
//                 technical_skills: ["C#", "TypeScript"],
//                 soft_skills: ["Motivated", "Funny @ work"],
//             },
//         )),
//     );
//     response.write(
//         "\n" +
//         (await handleAddUserExperience(2571674, "Data analyst @ Google.", 7, {
//             technical_skills: ["MySQL", "SQLite"],
//         })) +
//         "\n",
//     );
//     response.write(
//         "\n" +
//         (await handleAddUserExperience(
//             2571674,
//             "Database engineer @ Amazon.",
//             12,
//             {},
//         )) +
//         "\n",
//     );
//     response.write("***********************************\n");

//     response.write(
//         "***** Failure cases for adding user experiences to the database. *****\n",
//     );
//     response.write(
//         (await handleAddUserExperience(
//             -2470673,
//             "Etudiant en informatique @ Gerald-Godin.",
//             7,
//             {
//                 technical_skills: ["Game Development", "Java"],
//                 soft_skills: ["Discipline", "On time"],
//                 hobbies: ["Video Games", "Programming"],
//                 awards: ["Best Student Award 2023"],
//             },
//         )) + "\n",
//     );
//     response.write(
//         "\n" +
//         (await handleAddUserExperience(3465907, "", 7, {
//             technical_skills: ["Operating Systems", "Security"],
//             soft_skills: ["Teamwork", "Communication"],
//             hobbies: ["Hiking", "Cooking"],
//         })) +
//         "\n",
//     );
//     response.write(
//         "\n" +
//         (await handleAddUserExperience(
//             3423687,
//             "Student in Computer Science @ John Abbott College.",
//             -7,
//             {
//                 technical_skills: ["C#", "TypeScript"],
//                 soft_skills: ["Motivated", "Funny @ work"],
//             },
//         )),
//     );

//     response.write("\n***********************************\n");

//     response.write(
//         "***** Success cases for reading user experiences from the database. *****\n",
//     );
//     response.write((await handleReadOneUserExperience(2571674)) + "\n");
//     response.write((await handleReadOneUserExperience(3465907)) + "\n");
//     response.write((await handleReadOneUserExperience(2470673)) + "\n");
//     response.write("***********************************\n");

//     response.write(
//         "***** Failure cases for reading user experiences from the database. *****\n",
//     );
//     response.write((await handleReadOneUserExperience(1234567)) + "\n");
//     response.write((await handleReadOneUserExperience(9876543)) + "\n");
//     response.write((await handleReadOneUserExperience(1357975)) + "\n");
//     response.write("***********************************\n");

//     response.write(
//         "***** Success case for reading all user experiences from the database. *****\n",
//     );
//     const userExperiences = await handleReadAllUserExperience();
//     response.write(JSON.stringify(userExperiences));
//     response.write("\n***********************************\n");

//     response.write(
//         "***** Success cases for updating user experiences in the database. *****\n",
//     );
//     response.write(
//         (await handleUpdateUserIDUserExperience(2470673, 3075645)) + "\n",
//     );
//     response.write(
//         (await handleUpdateUserIDUserExperience(3423687, 4567325)) + "\n",
//     );
//     response.write(
//         (await handleUpdateUserIDUserExperience(3465907, 2345783)) + "\n",
//     );
//     response.write("***********************************\n");

//     response.write(
//         "***** Failure cases for updating user experiences in the database. *****\n",
//     );
//     response.write(
//         (await handleUpdateUserIDUserExperience(3465823, 6789546)) + "\n",
//     );
//     response.write(
//         (await handleUpdateUserIDUserExperience(1236547, 1234567)) + "\n",
//     );
//     response.write(
//         (await handleUpdateUserIDUserExperience(4657686, 5784322)) + "\n",
//     );
//     response.write("***********************************\n");

//     response.write(
//         "***** Success cases for deleting user experiences from the database. *****\n",
//     );
//     response.write((await handleDeleteUserExperience(4567325)) + "\n");
//     response.write((await handleDeleteUserExperience(3075645)) + "\n");
//     response.write((await handleDeleteUserExperience(2345783)) + "\n");
//     response.write("***********************************\n");

//     response.write(
//         "***** Failure cases for deleting user experiences from the database. *****\n",
//     );
//     response.write((await handleDeleteUserExperience(5673293)) + "\n");
//     response.write((await handleDeleteUserExperience(4688322)) + "\n");
//     response.write((await handleDeleteUserExperience(3454538)) + "\n");
//     response.write("***********************************\n");
//     response.end("Hello World LeaMaudeM!");
// }).listen(port, () => {
//     console.log(`Server running at http://localhost:${port}/`);
// });

import * as model from "./models/userExperienceModelMongoDb.js";
import app from "./app.js";

const port: number = 1339;
const url = `${process.env.URL_PRE}${process.env.MONGODB_PWD}${process.env.URL_POST}`;

model
  .initialize("active_portfolio_assignment_2", false, url)
  .then(() => {
    app.listen(port, () => {
      console.log(`Server running at http://localhost:${port}/`);
    });
  })
  .catch((error: Error) => {
    console.error("Error initializing the database:", error);
  });
