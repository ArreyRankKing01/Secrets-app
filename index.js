import express from "express";
import bodyParser from "body-parser";
import pg from "pg";
import bcrypt from "bcrypt";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Strategy as GoogleStrategy } from "passport-google-oauth2";
import session from "express-session";
import env from "dotenv";

env.config();

const app = express();
const port = 3000;
const saltRounds = 10;

// ===================== MIDDLEWARE =====================
app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(bodyParser.urlencoded({ extended: true }));

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
  })
);

app.use(passport.initialize());
app.use(passport.session());

// ===================== DATABASE =====================
const db = new pg.Client({
  user: process.env.PG_USER,
  host: process.env.PG_HOST,
  database: process.env.PG_DATABASE,
  password: process.env.PG_PASSWORD,
  port: process.env.PG_PORT,
});

db.connect()
  .then(() => console.log("Connected to PostgreSQL"))
  .catch((err) => console.log("DB Connection Error:", err));

// ===================== PASSPORT STRATEGIES =====================

// Local Strategy
passport.use(
  new LocalStrategy(async (username, password, cb) => {
    try {
      const result = await db.query("SELECT * FROM users WHERE email = $1", [username]);
      if (result.rows.length === 0) {
        console.log(`Login failed: Email not found (${username})`);
        return cb(null, false, { message: "Email not found" });
      }

      const user = result.rows[0];
      bcrypt.compare(password, user.password, (err, match) => {
        if (err) return cb(err);
        if (match) {
          console.log(`Login successful: ${user.email}`);
          return cb(null, user);
        }
        console.log(`Login failed: Incorrect password (${username})`);
        return cb(null, false, { message: "Incorrect password" });
      });
    } catch (err) {
      console.log("Error in LocalStrategy:", err);
      cb(err);
    }
  })
);

// Google Strategy
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "http://localhost:3000/auth/google/secrets",
      userProfileURL: "https://www.googleapis.com/oauth2/v3/userinfo",
    },
    async (accessToken, refreshToken, profile, cb) => {
      try {
        const result = await db.query("SELECT * FROM users WHERE email = $1", [profile.email]);
        let user;

        if (result.rows.length === 0) {
          const newUser = await db.query(
            "INSERT INTO users (email, password) VALUES ($1, $2) RETURNING *",
            [profile.email, "google"]
          );
          user = newUser.rows[0];
        } else {
          user = result.rows[0];
        }

        cb(null, user);
      } catch (err) {
        console.log("Error in GoogleStrategy:", err);
        cb(err);
      }
    }
  )
);

// ===================== SESSION =====================
passport.serializeUser((user, cb) => cb(null, user.email));
passport.deserializeUser(async (email, cb) => {
  try {
    const result = await db.query("SELECT * FROM users WHERE email = $1", [email]);
    cb(null, result.rows[0]);
  } catch (err) {
    console.log("Error in deserializeUser:", err);
    cb(err);
  }
});

// ===================== ROUTES =====================

// Home
app.get("/", (req, res) => res.render("home.ejs"));

// ===================== REGISTER =====================
app.get("/register", (req, res) => res.render("register.ejs", { error: null }));

app.post("/register", async (req, res) => {
  const { username, password } = req.body;

  try {
    const existing = await db.query("SELECT * FROM users WHERE email = $1", [username]);
    if (existing.rows.length > 0) {
      console.log(`Registration failed: User already exists (${username})`);
      return res.render("register.ejs", { error: "User already exists" });
    }

    const hash = await bcrypt.hash(password, saltRounds);
    const result = await db.query(
      "INSERT INTO users (email, password) VALUES ($1, $2) RETURNING *",
      [username, hash]
    );

    const user = result.rows[0];

    req.login(user, async (err) => {
      if (err) {
        console.log(`Login failed after registration: ${username}`, err);
        return res.render("register.ejs", { error: "Login failed after registration" });
      }

      // Fetch secret if any
      const secretResult = await db.query("SELECT secret FROM users WHERE email = $1", [user.email]);
      const secret = secretResult.rows[0]?.secret ?? "No secret yet (null)";

      console.log("New user registered:", {
        id: user.id,
        email: user.email,
        hashedPassword: user.password,
        secret,
      });

      res.redirect("/secrets");
    });
  } catch (err) {
    console.log("Server error during registration:", err);
    res.render("register.ejs", { error: "Server error during registration" });
  }
});

// ===================== LOGIN =====================
app.get("/login", (req, res) => res.render("login.ejs", { error: null }));

app.post("/login", (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) {
      console.log("Error during login:", err);
      return next(err);
    }

    if (!user) {
      const email = req.body.username;
      console.log(`Login failed: ${info?.message || "Invalid credentials"} (${email})`);
      return res.render("login.ejs", { error: info?.message || "Invalid credentials" });
    }

    req.logIn(user, async (err) => {
      if (err) {
        console.log("Error logging in:", err);
        return res.render("login.ejs", { error: "Login failed" });
      }

      // Fetch secret if any
      const secretResult = await db.query("SELECT secret FROM users WHERE email = $1", [user.email]);
      const secret = secretResult.rows[0]?.secret ?? "No secret yet (null)";

      console.log(`Login successful: ${user.email}`);
      console.log("User logged in:", {
        id: user.id,
        email: user.email,
        hashedPassword: user.password,
        secret,
      });

      res.redirect("/secrets");
    });
  })(req, res, next);
});

// ===================== LOGOUT =====================
app.get("/logout", (req, res, next) => {
  if (!req.user) return res.redirect("/");

  const userEmail = req.user.email;

  req.logout((err) => {
    if (err) {
      console.log("Error logging out:", err);
      return next(err);
    }

    console.log(`User logged out: ${userEmail}`);
    res.redirect("/");
  });
});

// ===================== SECRETS =====================
app.get("/secrets", async (req, res) => {
  if (!req.isAuthenticated()) return res.redirect("/login");

  try {
    const result = await db.query("SELECT secret FROM users WHERE email = $1", [req.user.email]);
    const secret = result.rows[0]?.secret || "No secret yet!";
    res.render("secrets.ejs", { secret });
  } catch (err) {
    console.log("Error fetching secrets:", err);
  }
});

// ===================== SUBMIT =====================
app.get("/submit", (req, res) => {
  if (!req.isAuthenticated()) return res.redirect("/login");
  res.render("submit.ejs");
});

app.post("/submit", async (req, res) => {
  if (!req.isAuthenticated()) return res.redirect("/login");

  const submittedSecret = req.body.secret;

  try {
    await db.query("UPDATE users SET secret = $1 WHERE email = $2", [submittedSecret, req.user.email]);

    // Log secret submission
    console.log(`Secret submitted by ${req.user.email}: ${submittedSecret}`);

    res.redirect("/secrets");
  } catch (err) {
    console.log("Error submitting secret:", err);
  }
});

// ===================== GOOGLE AUTH =====================
app.get("/auth/google", passport.authenticate("google", { scope: ["profile", "email"] }));

app.get(
  "/auth/google/secrets",
  passport.authenticate("google", { successRedirect: "/secrets", failureRedirect: "/login" })
);

// ===================== START SERVER =====================
app.listen(port, () => console.log(`Server running on port ${port}`));
