# Secrets App

## Overview
```
Secrets App is a simple web application built with Node.js that allows users to register, log in, and share anonymous secrets. Each user can create and view secrets securely after authentication. This project demonstrates authentication, backend development, and database integration concepts.
```

## Features
```
* User registration and login authentication
* Create anonymous secrets after logging in
* View secrets submitted by users
* Secure session handling (if implemented)
* Simple and clean UI
```

## Tech Stack
```
* Node.js
* Express.js
* PostgreSQL (if used in your version)
* EJS (or your templating engine if applicable)
* HTML, CSS, JavaScript
```

## Project Structure
```
* app.js (main server file)
* routes (handles application routes)
* views (frontend templates)
* public (static assets like CSS and images)
* db or database config (database connection setup)
```

## Installation
```
To run this project locally:

1. Clone the repository

```bash
git clone <your-repo-url>
```

2. Navigate into the project folder

```bash
cd secrets-app
```

3. Install dependencies

```bash
npm install
```

4. Create environment variables if required
   If you are using PostgreSQL, add a .env file:

DATABASE_URL=your_database_connection_string

If not using a hosted database, ensure your local database is running.

5. Start the server

```bash
node app.js
```

or if you use nodemon

```bash
npx nodemon app.js
```

6. Open in browser

```
http://localhost:3000
```

## Environment Variables
```
If your project uses environment variables, include:

DATABASE_URL
Used for connecting to PostgreSQL database

PORT
Optional server port configuration
```

## Notes
```
* Do not commit sensitive information such as passwords or database URLs
* Ensure .env file is added to .gitignore
* This project is intended for learning and portfolio demonstration purposes
```

## Future Improvements
```
* Add social login (Google, GitHub)
* Improve UI design
* Add ability to delete or edit secrets
* Deploy live version for public access
```

## Author
```
Arrey Franky

Full Stack Web Developer
```