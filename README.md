ENDPOINTS
1. POST /userExperiences (ADDS a new user experience to the database)
   URL: http://localhost:1339/userExperiences

   No EXRA Experience Types:
   {
       "id": 1234567,
       "description": "Software Developer @ Google",
       "yearsOfExperience": 5
   }

   With Optional Experience Types:
   {
       "id": 1234567,
       "description": "Software Developer @ Google",
       "yearsOfExperience": 5,
       "experiences": {
           "technical_skills": ["TypeScript", "Node.js"],
           "soft_skills": ["Teamwork", "Communication"],
           "awards": ["Employee of the Year 2024"],
           "hobbies": ["Hiking", "Reading"]
       }
   }

2. GET /userExperiences/all (RETRIEVES ALL user experiences from the database)
   URL: http://localhost:1339/userExperiences/all

3. GET /userExperiences/:id (RETRIEVES A SINGLE user experience by user ID)
   URL: http://localhost:1339/userExperiences/1234567 (Taking in consideration the ID 1234567 already exists in the database)

   Note: The user ID needs to exist in the database first to be able to be retrieved.

4. PUT /userExperiences/:id (UPDATES the user ID of an existing user experience)
   URL: http://localhost:1339/userExperiences/1234567 (Taking in consideration the ID 1234567 already exists in the database)

   {
       "new_id": 7654321
   }

   Note: The old ID is passed in the URL, the new ID is passed in the body.
   Note: The user ID needs to exist in the database first to be able to be updated.

5. DELETE /userExperiences/:id (Deletes a user experience by user ID)
   URL: http://localhost:1339/userExperiences/1234567 (Taking in consideration the ID 1234567 already exists in the database)
   
   Note: The user ID needs to exist in the database first to be able to be deleted.

SECRETS
1. MONGODB_PWD="L3l3!MongoDB"
2. URL_PRE="mongodb+srv://MongoUser:"
3. URL_POST="@cluster0.xnnsulc.mongodb.net/?appName=Cluster0"
