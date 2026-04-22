1. Start the backend by launching the program.
2. Start the frontend by running "npm run dev" in the terminal.
3. Use the URL: http://localhost:5173/ to first visit the Home Page.
4. The rest is pretty self-explanatory, but see below for extra details.

a) **HOME (http://localhost:5173/ or CLICK on the "Visit Home" tab)** --> Welcome to the Active Portfolio website Guest!
   **HOME (http://localhost:5173/?name=Lea)** --> Welcome to the Active Portfolio website Lea!

b) **ADD a User Experience to The Database (http://localhost:5173/add or CLICK on the "Add a UE" tab):**
   - User ID must be a POSITIVE INTEGER.
   - Description needs to be less than 400 characters.
   - Years of Experience needs to be ZERO or a POSITIVE INTEGER.
   - Technical Skills, Soft Skills, Awards and Hobbies are OPTIONAL fields.

c) **GET All UEs (http://localhost:5173/all or CLICK on the "Get All UEs" tab):**
   Press on the button to see all user experiences currently stored in the database!

d) **GET a Single User Experience to The Database (http://localhost:5173/single or CLICK on the "Get a Single UE" tab):**
   - User Experience ID needs to EXIST in the database. This makes it mandatory for the UE ID to be a POSITIVE INTEGER.

e) **UPDATE a User Experience to The Database (http://localhost:5173/update or CLICK on the "Update a UE" tab):**
   - User Experience ID must EXIST in the database and so, must be a POSITIVE INTEGER.
   - New Description needs to be less than 400 characters.
   - New Years of Experience needs to be ZERO or a POSITIVE INTEGER.

f) **DELETE a User Experience From The Database (http://localhost:5173/delete or CLICK on the "Delete a UE" tab):**
   - User Experience ID must EXIST in the database and so, must be a POSITIVE INTEGER.
