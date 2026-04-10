const Listing = require("./models/listing");
const Reviews = require("./models/review.js");
const { reviewSchema } = require("./schema.js");
const ExpressError = require("./utils/ExpressError.js");


// Validate Review (Joi Validation)
module.exports.validateReview = (req, res, next) => {

    const { error } = reviewSchema.validate(req.body);

    if (error) {
        let errMsg = error.details.map(el => el.message).join(",");
        throw new ExpressError(errMsg, 400);
    }

    next();
};


// Check if user logged in
module.exports.isLoggedIn = (req, res, next) => {

    if (!req.isAuthenticated()) {
        req.session.redirectUrl = req.originalUrl;

        req.flash("error", "You must be logged in!");

        return res.redirect("/users/login");
    }

    next();
};


// Save redirect url
module.exports.saveRedirectUrl = (req, res, next) => {

    if (req.session.redirectUrl) {
        res.locals.redirectUrl = req.session.redirectUrl;
    }

    next();
};


// Check if listing owner
module.exports.isOwner = async (req, res, next) => {

    const { id } = req.params;

    const listing = await Listing.findById(id);

    if (!listing.owner.equals(req.user._id)) {

        req.flash("error", "You don't have permission to do that");

        return res.redirect(`/listings/${id}`);
    }

    next();
};


// Check if review author
module.exports.isReviewAuthor = async (req, res, next) => {

    const { id, reviewId } = req.params;

    const review = await Reviews.findById(reviewId);

    if (!review.author.equals(req.user._id)) {

        req.flash("error", "You don't have permission to do that");

        return res.redirect(`/listings/${id}`);
    }

    next();
};