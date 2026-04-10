const express = require("express");
const router = express.Router();

const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");

const { listingSchema } = require("../schema.js");
const Listing = require("../models/listing.js");

const { isLoggedIn, isOwner } = require("../middleware.js");

const listingController = require("../controllers/listings.js");

const multer = require("multer");
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });


// VALIDATION
const validateListing = (req, res, next) => {

const { error } = listingSchema.validate(req.body);

if(error){
const errMsg = error.details.map(el => el.message).join(",");
throw new ExpressError(errMsg,400);
}

next();

};


// INDEX + CREATE
router.route("/")
.get(wrapAsync(listingController.index))

.post(
isLoggedIn,
upload.single("listing[image]"),
validateListing,
wrapAsync(listingController.createListing)
);


// BUDGET PLANNER ROUTE
router.get("/budget", wrapAsync(listingController.budgetPlanner));


// NEW
router.get(
"/new",
isLoggedIn,
listingController.renderNewForm
);


// SHOW UPDATE DELETE
router.route("/:id")

.get(
wrapAsync(listingController.ShowListing)
)

.put(
isLoggedIn,
isOwner,
upload.single("listing[image]"),
validateListing,
wrapAsync(listingController.updateListing)
)

.delete(
isLoggedIn,
isOwner,
wrapAsync(listingController.destroyListing)
);


// EDIT
router.get(
"/:id/edit",
isLoggedIn,
isOwner,
wrapAsync(listingController.renderEditForm)
);


module.exports = router;