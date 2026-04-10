const User = require("../models/user");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
module.exports.renderSignupForm = (req, res) => {
    res.render("users/signup.ejs");
};


module.exports.signup = async (req, res, next) => {
    try {
        let { username, email, password } = req.body;
        const newUser = new User({ email, username });
        const registeredUser = await User.register(newUser, password);
        console.log(registeredUser);
        req.login(registeredUser, (err) => {
            if(err) {
                return next(err);
            }
            req.flash("success", "Welcome to StayHub!");
        res.redirect("/listings");
        });
        
    } catch (e) {
        req.flash("error", e.message);
        res.redirect("/users/signup");
    }
};

module.exports.renderLoginForm = (req, res) => {
    res.render("users/login.ejs");
};


module.exports.login = (req, res) => {
    req.flash("success", "Welcome back!");

    // ✅ fallback added to prevent undefined redirect
    const redirectUrl = res.locals.redirectUrl || "/listings";
    res.redirect(redirectUrl);
  }


  module.exports.logout = (req, res, next) => {
    req.logout((err) => {
        if(err) {
           return next(err);
        }
        req.flash("success", "you are logged out!");
        res.redirect("/listings");
    });
};

module.exports.renderWishlists = async (req, res) => {
    // Populate the user obj with their full listing instances
    const user = await User.findById(req.user._id).populate('wishlist');
    res.render("users/wishlists.ejs", { wishlists: user.wishlist });
};

module.exports.toggleWishlist = async (req, res) => {
    const { listingId } = req.params;
    const user = await User.findById(req.user._id);

    // Check presence
    const isSaved = user.wishlist.includes(listingId);

    if (isSaved) {
        user.wishlist.pull(listingId);
    } else {
        user.wishlist.push(listingId);
    }

    await user.save();
    
    // Send standard JSON format for AJAX fetch
    res.json({ saved: !isSaved });
};

// --- NEW DASHBOARDS ---

const Booking = require("../models/booking");
const Listing = require("../models/listing");

module.exports.renderTrips = async (req, res) => {
    // Find all bookings belonging to the active user that are NOT cancelled
    const trips = await Booking.find({ user: req.user._id, status: { $ne: 'Cancelled' } }).populate("listing").sort({ checkIn: 1 });
    res.render("users/trips.ejs", { trips });
};

module.exports.renderHostDashboard = async (req, res) => {
    // Find all listings hosted by the active user
    const hostListings = await Listing.find({ owner: req.user._id });
    const listingIds = hostListings.map(l => l._id);
    
    // Aggregate bookings for these properties
    const hostBookings = await Booking.find({ listing: { $in: listingIds } })
        .populate("listing")
        .populate("user")
        .sort({ createdAt: -1 }); // Newest bookings first
        
    // Calculate gross revenue
    let totalRevenue = 0;
    hostBookings.forEach(booking => {
        if(booking.totalPrice && booking.status !== 'Cancelled') {
            totalRevenue += booking.totalPrice;
        }
    });

    res.render("users/dashboard.ejs", { hostListings, hostBookings, totalRevenue });
};

// --- CANCEL BOOKING ---

module.exports.cancelBooking = async (req, res) => {
    const { bookingId } = req.params;
    const booking = await Booking.findById(bookingId).populate("listing");
    
    if (!booking) {
        req.flash("error", "Booking not found.");
        return res.redirect("/users/trips");
    }
    
    // Allow cancellation if current user is either the Guest OR the Host
    const isGuest = booking.user.equals(req.user._id);
    const isHost = booking.listing && booking.listing.owner.equals(req.user._id);
    
    if (isGuest || isHost) {
        booking.status = 'Cancelled';
        await booking.save();
        req.flash("success", "Reservation cancelled successfully.");
    } else {
        req.flash("error", "You do not have permission to cancel this booking.");
    }
    
    res.redirect(req.get('referer') || '/users/trips');
};

// --- USER PROFILE ---

module.exports.renderProfile = async (req, res) => {
    // Re-fetch user to make sure we have the latest data (avatar, bio)
    const activeUser = await User.findById(req.user._id);
    res.render("users/profile.ejs", { activeUser });
};

module.exports.updateProfile = async (req, res) => {
    const activeUser = await User.findById(req.user._id);
    
    if (req.body.bio) {
        activeUser.bio = req.body.bio;
    }
    
    if (req.file) {
        let url = req.file.path;
        if (!process.env.CLOUD_API_KEY) {
            url = url.replace(/\\/g, '/'); // Windows formatting
            url = url.replace('public/', '/');
        }
        activeUser.avatar = {
            url: url,
            filename: req.file.filename
        };
    }
    
    await activeUser.save();
    req.flash("success", "Profile updated successfully!");
    res.redirect("/users/profile");
};

// --- PASSWORD RECOVERY ---

module.exports.renderForgot = (req, res) => {
    res.render("users/forgot.ejs");
};

module.exports.forgotPassword = async (req, res) => {
    // 1. Generate Token
    const buf = crypto.randomBytes(20);
    const token = buf.toString("hex");

    // 2. Find User by Email
    const user = await User.findOne({ email: req.body.email });
    if (!user) {
        req.flash("error", "No account with that email address exists.");
        return res.redirect("/users/forgot");
    }

    // 3. Set Token & Expiration (1 hour)
    user.resetPasswordToken = token;
    user.resetPasswordExpires = Date.now() + 3600000;
    await user.save();

    // 4. Send Email via Nodemailer
    const smtpTransport = nodemailer.createTransport({
        service: "Gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });

    const mailOptions = {
        to: user.email,
        from: "stayhub-support@stayhub.com",
        subject: "StayHub Password Reset Request",
        text: `You are receiving this because you (or someone else) have requested the reset of the password for your StayHub account.\n\n
               Please click on the following link, or paste this into your browser to complete the process:\n\n
               http://${req.headers.host}/users/reset/${token}\n\n
               If you did not request this, please ignore this email and your password will remain unchanged.\n`
    };

    try {
        await smtpTransport.sendMail(mailOptions);
        req.flash("success", `An e-mail has been sent to ${user.email} with further instructions.`);
        return res.redirect("/users/login");
    } catch (err) {
        console.error("Nodemailer Error: ", err);
        req.flash("error", "Error sending the reset email. Please ensure your EMAIL_USER and EMAIL_PASS are correct in the .env file.");
        return res.redirect("/users/forgot");
    }
};

module.exports.renderReset = async (req, res) => {
    const user = await User.findOne({
        resetPasswordToken: req.params.token,
        resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
        req.flash("error", "Password reset token is invalid or has expired.");
        return res.redirect("/users/forgot");
    }
    
    res.render("users/reset.ejs", { token: req.params.token });
};

module.exports.resetPassword = async (req, res, next) => {
    const user = await User.findOne({
        resetPasswordToken: req.params.token,
        resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
        req.flash("error", "Password reset token is invalid or has expired.");
        return res.redirect("/users/forgot");
    }

    if (req.body.password === req.body.confirm) {
        // passport-local-mongoose method
        await user.setPassword(req.body.password);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();
        
        req.login(user, function(err) {
            if (err) return next(err);
            req.flash("success", "Success! Your password has been changed.");
            res.redirect("/listings");
        });
    } else {
        req.flash("error", "Passwords do not match.");
        return res.redirect(`/users/reset/${req.params.token}`);
    }
};