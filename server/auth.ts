import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express } from "express";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { User as SelectUser } from "@shared/schema";

declare global {
  namespace Express {
    interface User extends SelectUser {}
  }
}

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

export function setupAuth(app: Express) {
  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: false,
    store: storage.sessionStore,
  };

  app.set("trust proxy", 1);
  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      const user = await storage.getUserByUsername(username);
      if (!user || !(await comparePasswords(password, user.passwordHash))) {
        return done(null, false);
      } else {
        return done(null, user);
      }
    }),
  );

  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id: string, done) => {
    const user = await storage.getUser(id);
    done(null, user);
  });

  app.post("/api/register", async (req, res, next) => {
    const existingUser = await storage.getUserByEmail(req.body.email);
    if (existingUser) {
      return res.status(400).send("User already exists");
    }

    const user = await storage.createUser({
      email: req.body.email,
      displayName: req.body.displayName,
      password: await hashPassword(req.body.password),
    });

    req.login(user, (err) => {
      if (err) return next(err);
      res.status(201).json(user);
    });
  });

  app.post("/api/login", passport.authenticate("local"), (req, res) => {
    res.status(200).json(req.user);
  });

  app.post("/api/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.sendStatus(200);
    });
  });

  app.get("/api/user", (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    res.json(req.user);
  });

  // Check if display name already exists
  app.post("/api/check-name", async (req, res) => {
    const { displayName } = req.body;
    if (!displayName) {
      return res.status(400).send("Display name is required");
    }

    const existingUser = await storage.getUserByDisplayName(displayName);
    if (existingUser) {
      // Check if this is an imported user (has @example.com email)
      const isImported = existingUser.email.includes('@example.com');
      return res.json({ 
        exists: true, 
        canClaim: isImported,
        userId: existingUser.id 
      });
    }
    
    res.json({ exists: false, canClaim: false });
  });

  // Claim an existing imported user
  app.post("/api/claim", async (req, res, next) => {
    const { email, password, displayName, importedUserId } = req.body;
    
    // Check if user already exists with this email
    const existingUser = await storage.getUserByEmail(email);
    if (existingUser) {
      return res.status(400).send("User already exists with this email");
    }

    // Verify the imported user exists and matches the display name
    const importedUser = await storage.getUser(importedUserId);
    if (!importedUser || importedUser.displayName !== displayName) {
      return res.status(400).send("Invalid claim request");
    }

    // Create new real user
    const newUser = await storage.createUser({
      email: email,
      displayName: displayName,
      password: await hashPassword(password),
    });

    // Transfer all data from imported user to new user
    await storage.claimImportedUser(newUser.id, importedUserId);

    req.login(newUser, (err) => {
      if (err) return next(err);
      res.status(201).json(newUser);
    });
  });

  // Firebase Google Auth integration
  app.post("/api/auth/google", async (req, res, next) => {
    console.log("Google auth request received:", req.body);
    const { email, displayName, firebaseUid } = req.body;
    
    if (!email || !displayName || !firebaseUid) {
      console.log("Missing required fields:", { email, displayName, firebaseUid });
      return res.status(400).send("Missing required fields");
    }

    try {
      // Check if user already exists with this email (case-insensitive)
      let user = await storage.getUserByEmail(email.toLowerCase());
      console.log("User found by email:", user);
      
      if (user) {
        // User exists, just log them in
        console.log("Logging in existing user:", user.id);
        req.login(user, (err) => {
          if (err) {
            console.error("Login error:", err);
            return next(err);
          }
          res.status(200).json(user);
        });
        return;
      }

      // User doesn't exist, check if there's an imported user with this display name that can be claimed
      const existingUserByName = await storage.getUserByDisplayName(displayName);
      if (existingUserByName && existingUserByName.email.includes('@example.com')) {
        console.log("Found imported user to claim:", existingUserByName.id);
        // Create new real user
        user = await storage.createUser({
          email: email.toLowerCase(),
          displayName: displayName,
          password: "", // No password needed for Google auth users
        });

        // Transfer all data from imported user to new user
        await storage.claimImportedUser(user.id, existingUserByName.id);
        console.log("Claimed imported user, created new user:", user.id);
      } else {
        // Create completely new user
        console.log("Creating new user");
        user = await storage.createUser({
          email: email.toLowerCase(),
          displayName: displayName,
          password: "", // No password needed for Google auth users
        });
        console.log("Created new user:", user.id);
      }

      req.login(user, (err) => {
        if (err) {
          console.error("Login error:", err);
          return next(err);
        }
        console.log("Successfully logged in new user");
        res.status(200).json(user);
      });
    } catch (error) {
      console.error("Google auth error:", error);
      res.status(500).send("Authentication failed");
    }
  });
}
