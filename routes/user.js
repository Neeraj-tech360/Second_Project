const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");
const { saveRedirectUrl, isLoggedIn } = require("../middleware.js");
const userController = require("../controllers/users.js");
const multer = require("multer");
const { storage } = require("../cloudConfig.js");

const upload = process.env.CLOUD_API_KEY 
    ? multer({ storage }) 
    : multer({ dest: 'public/uploads/' });

// WISHLIST AND DASHBOARD ROUTES
router.get("/wishlists", isLoggedIn, wrapAsync(userController.renderWishlists));
router.post("/wishlists/:listingId", isLoggedIn, wrapAsync(userController.toggleWishlist));

router.get("/trips", isLoggedIn, wrapAsync(userController.renderTrips));
router.post("/trips/:bookingId/cancel", isLoggedIn, wrapAsync(userController.cancelBooking));
router.get("/dashboard", isLoggedIn, wrapAsync(userController.renderHostDashboard));

router.route("/profile")
    .get(isLoggedIn, wrapAsync(userController.renderProfile))
    .put(isLoggedIn, upload.single("avatar"), wrapAsync(userController.updateProfile));

router.route("/signup")
.get(userController.renderSignupForm)
.post( wrapAsync(userController.signup));


router.route("/login")
.get( userController.renderLoginForm)
.post(
  saveRedirectUrl, // ✅ FIXED: middleware properly used
  passport.authenticate("local", {
    failureRedirect: "/users/login",
    failureFlash: true,
  }),
  userController.login
);



// LOGUT ROUTE //

router.get("/logout",userController.logout);

// --- GOOGLE OAUTH ---
router.get("/auth/google", passport.authenticate("google", { scope: ["profile", "email"] }));

router.get(
  "/auth/google/callback",
  passport.authenticate("google", { failureRedirect: "/users/login", failureFlash: true }),
  (req, res) => {
    req.flash("success", "Welcome to StayHub!");
    // Redirect to saved URL if possible, else listings
    const redirectUrl = res.locals.redirectUrl || "/listings";
    res.redirect(redirectUrl);
  }
);


// --- PASSWORD RECOVERY ---
router.route("/forgot")
  .get(userController.renderForgot)
  .post(wrapAsync(userController.forgotPassword));

router.route("/reset/:token")
  .get(wrapAsync(userController.renderReset))
  .post(wrapAsync(userController.resetPassword));

module.exports = router; 