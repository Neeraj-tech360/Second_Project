if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const session = require("express-session");
const { MongoStore } = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user");

const listingRouter = require("./routes/listings");
const reviewRouter = require("./routes/reviews");
const userRouter = require("./routes/user");
const bookingRouter = require("./routes/bookings");

// DATABASE CONNECTION
const dbUrl = process.env.ATLASDB_URL || "mongodb://127.0.0.1:27017/StayHub";

mongoose.connect(dbUrl)
  .then(() => console.log("Connected to DB"))
  .catch((err) => console.log("DB Connection Error:", err));

// VIEW ENGINE
app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// MIDDLEWARE
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

// SESSION STORE (MongoDB)
const store = MongoStore.create({
  mongoUrl: dbUrl,
  collectionName: "sessions",
  touchAfter: 24 * 3600
});

store.on("error", (err) => {
  console.log("SESSION STORE ERROR", err);
});

// SESSION CONFIG
app.use(session({
  store,
  secret: process.env.SECRET || "thisshouldbeabettersecret",
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24 * 7
  }
}));

app.use(flash());

// PASSPORT CONFIGURATION
const GoogleStrategy = require("passport-google-oauth20").Strategy;

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID || "MOCK_CLIENT_ID",
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || "MOCK_SECRET",
    callbackURL: "/users/auth/google/callback"
  },
  async function(accessToken, refreshToken, profile, cb) {
    try {
      // 1. Check if user already exists via Google ID
      let user = await User.findOne({ googleId: profile.id });
      if (user) return cb(null, user);
      
      // 2. Check if user already exists via Email (Link Account)
      const email = profile.emails && profile.emails.length > 0 ? profile.emails[0].value : null;
      if (email) {
        user = await User.findOne({ email: email });
        if (user) {
          user.googleId = profile.id; // Link Google
          await user.save();
          return cb(null, user);
        }
      }
      
      // 3. Create entirely new user
      // Passport-Local-Mongoose requires a password, so we generate a random 32-char hex string
      const randomPassword = require('crypto').randomBytes(16).toString('hex');
      
      user = new User({
         username: profile.displayName || `user_${profile.id.substring(0,6)}`,
         email: email || `no-email-${profile.id}@stayhub.com`,
         googleId: profile.id
      });
      
      const registeredUser = await User.register(user, randomPassword);
      return cb(null, registeredUser);
      
    } catch (err) {
      return cb(err, null);
    }
  }
));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// FLASH + CURRENT USER
app.use((req, res, next) => {
  res.locals.currentUser = req.user;
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  next();
});

// HOME ROUTE
app.get("/", (req, res) => {
  res.redirect("/listings");
});

// ROUTES
app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/listings/:id/bookings", bookingRouter);
app.use("/users", userRouter);

// SERVER
const port = process.env.PORT || 8080;
app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});