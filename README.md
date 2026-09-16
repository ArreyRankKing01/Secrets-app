# Secrets App

A simple full-stack web application where users can create an account, sign in, and share secrets anonymously.

The project was built to practice authentication, session management, database integration, password hashing, and OAuth using a Node.js and Express backend.

## Features

* User registration
* Login with email and password
* Google OAuth login
* Password hashing with bcrypt
* Session-based authentication
* Protected secrets page
* Submit and update a personal secret
* Logout
* PostgreSQL database integration
* EJS server-side rendering
* Environment variable support

## Built With

* **Node.js** — server-side JavaScript runtime
* **Express.js** — web application framework
* **EJS** — server-side templates
* **PostgreSQL** — database
* **Passport.js** — authentication
* **Passport Local** — email/password authentication
* **Passport Google OAuth2** — Google sign-in
* **bcrypt** — password hashing
* **express-session** — session management
* **dotenv** — environment variables

## How It Works

A user can create an account using an email address and password. The password is hashed with bcrypt before it is stored in PostgreSQL.

After registering or logging in, the user is authenticated through Passport and a session is created. Authenticated users can access the secrets page and submit their own secret.

Google sign-in is also available. When a user signs in with Google for the first time, an account is created using the email address provided by Google.

Unauthenticated users are redirected to the login page when they try to access protected routes.

## Project Structure

```text
Secrets-app/
├── css/
├── partials/
├── public/
│   └── css/
├── views/
│   ├── home.ejs
│   ├── login.ejs
│   ├── register.ejs
│   ├── secrets.ejs
│   └── submit.ejs
├── .gitignore
├── index.js
├── package.json
├── package-lock.json
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

* Node.js
* PostgreSQL
* npm

### 1. Clone the repository

```bash
git clone https://github.com/ArreyRankKing01/Secrets-app.git
```

Move into the project directory:

```bash
cd Secrets-app
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up PostgreSQL

Create a PostgreSQL database and make sure the `users` table contains the fields required by the application.

The application expects the following PostgreSQL connection values:

```text
PG_USER
PG_HOST
PG_DATABASE
PG_PASSWORD
PG_PORT
```

### 4. Configure environment variables

Create a `.env` file in the root of the project.

Example:

```env
PG_USER=your_postgres_user
PG_HOST=localhost
PG_DATABASE=your_database_name
PG_PASSWORD=your_postgres_password
PG_PORT=5432

SESSION_SECRET=your_session_secret

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

Do not commit your `.env` file to GitHub.

### 5. Start the application

```bash
npm start
```

The server runs on:

```text
http://localhost:3000
```

## Google Login

Google authentication is optional. Regular email and password authentication can be used without it.

To enable Google login, create OAuth credentials in the Google Cloud Console and add the application's callback URL to the authorised redirect URIs.

For local development, the callback URL used by the application is:

```text
http://localhost:3000/auth/google/secrets
```

Then add the following credentials to your `.env` file:

```env
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
```

## Authentication

The application uses Passport.js for authentication.

There are two authentication methods:

### Local authentication

Users register with an email and password. Passwords are hashed using bcrypt before being stored in the database.

### Google authentication

Users can also authenticate using their Google account through Passport's Google OAuth2 strategy.

Passport stores the authenticated user in the session, allowing protected routes to check whether a user is currently signed in.

## Main Routes

| Method | Route                  | Purpose                              |
| ------ | ---------------------- | ------------------------------------ |
| GET    | `/`                    | Home page                            |
| GET    | `/register`            | Registration page                    |
| POST   | `/register`            | Create a new account                 |
| GET    | `/login`               | Login page                           |
| POST   | `/login`               | Authenticate a user                  |
| GET    | `/logout`              | Log out                              |
| GET    | `/secrets`             | View the authenticated user's secret |
| GET    | `/submit`              | Secret submission page               |
| POST   | `/submit`              | Save a secret                        |
| GET    | `/auth/google`         | Start Google authentication          |
| GET    | `/auth/google/secrets` | Google OAuth callback                |

## Database

PostgreSQL is used to store user information and secrets.

The application connects to PostgreSQL using the `pg` package and reads the connection details from environment variables.

User passwords created through the normal registration form are hashed before being stored.

## Security Notes

This project is intended as a learning and portfolio project.

When running it outside a local development environment:

* Keep `.env` out of version control.
* Use a strong session secret.
* Use HTTPS in production.
* Configure the correct Google OAuth callback URL for the deployed application.
* Never expose database credentials or OAuth client secrets publicly.
* Avoid logging passwords or other sensitive user information.

## Running in Development

After making changes to the application, restart the server:

```bash
npm start
```

For automatic restarts during development, `nodemon` can also be used if installed:

```bash
npx nodemon index.js
```

## Future Improvements

Some things that could be added later include:

* Better error handling and user feedback
* Password reset functionality
* Email verification
* Improved mobile responsiveness
* Ability to delete or edit submitted secrets
* Production-ready session storage
* More detailed database validation
* Automated tests
* Deployment configuration

## Author

**Arrey Franky**

Full Stack Web Developer

GitHub:
https://github.com/ArreyRankKing01
