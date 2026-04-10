const express = require("express");
const router = express.Router({ mergeParams: true });
const Booking = require("../models/booking.js");
const Listing = require("../models/listing.js");
const { isLoggedIn } = require("../middleware.js");
const wrapAsync = require("../utils/wrapAsync.js");

router.post("/", isLoggedIn, wrapAsync(async (req, res) => {
    let listing = await Listing.findById(req.params.id);
    if (!listing) {
        req.flash("error", "Listing not found");
        return res.redirect("/listings");
    }

    let { checkIn, checkOut, guests, totalPrice } = req.body.booking;

    let newBooking = new Booking({
        checkIn: new Date(checkIn),
        checkOut: new Date(checkOut),
        guests: Number(guests),
        totalPrice: Number(totalPrice)
    });

    newBooking.user = req.user._id;
    newBooking.listing = listing._id;
    
    await newBooking.save();

    req.flash("success", "Successfully secured your reservation!");
    res.redirect(`/listings/${listing._id}/bookings/${newBooking._id}`);
}));

// Confirmation Page
router.get("/:bookingId", isLoggedIn, wrapAsync(async (req, res) => {
    const booking = await Booking.findById(req.params.bookingId)
        .populate("listing")
        .populate("user");
        
    if (!booking) {
        req.flash("error", "Booking not found.");
        return res.redirect("/listings");
    }

    // Ensure only the user who made the booking or the owner sees it
    if (!booking.user.equals(req.user._id)) {
        req.flash("error", "You do not have permission to view this reservation.");
        return res.redirect("/listings");
    }

    res.render("bookings/show.ejs", { booking });
}));

module.exports = router;
