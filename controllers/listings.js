const Listing = require("../models/listing");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");

// FIXED: safe Mapbox initialization
let geocoder;

if (process.env.MAP_TOKEN && process.env.MAP_TOKEN.startsWith("pk.")) {
  geocoder = mbxGeocoding({ accessToken: process.env.MAP_TOKEN });
} else {
  // Mock the geocoder to prevent fatal app crash if .env keys are missing or dummy
  geocoder = {
    forwardGeocode: () => ({
      send: async () => ({ body: { features: [] } })
    })
  };
}


// INDEX (Search + Category)
module.exports.index = async (req, res) => {

  const { category, search, minPrice, maxPrice } = req.query;

  let filter = {};

  if (category) {
    filter.category = category;
  }

  if (search && search.trim() !== "") {
    const regex = new RegExp(search, "i");
    filter.$or = [
      { title: regex },
      { location: regex },
      { country: regex }
    ];
  }
  
  if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  // Retrieve listings sorted by newest first
  const allListings = await Listing.find(filter).sort({ _id: -1 }).limit(40);

  res.render("listings/index.ejs", { allListings, currentCategory: category || "Trending" });

};


// BUDGET PLANNER
module.exports.budgetPlanner = async (req, res) => {

  let { budget, days } = req.query;

  budget = Number(budget);
  days = Number(days);

  const pricePerNight = budget / days;

  const allListings = await Listing.find({
    price: { $lte: pricePerNight }
  });

  res.render("listings/index.ejs", { allListings, currentCategory: "Trending" });

};


const Booking = require("../models/booking");

// SHOW
module.exports.ShowListing = async (req, res) => {

  const { id } = req.params;

  const listing = await Listing.findById(id)
    .populate({
      path: "reviews",
      populate: { path: "author" }
    })
    .populate("owner");

  const bookings = await Booking.find({ listing: id, status: { $ne: 'Cancelled' } });

  res.render("listings/show.ejs", {
    listing,
    bookings,
    MAP_TOKEN: process.env.MAP_TOKEN
  });

};


// NEW
module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs");
};


// CREATE
module.exports.createListing = async (req, res) => {

  let geometry = null;

  // FIXED: safe geocoding
  if (geocoder) {
    const response = await geocoder.forwardGeocode({
      query: req.body.listing.location,
      limit: 1
    }).send();

    geometry = response.body.features[0].geometry;
  }

  const newListing = new Listing(req.body.listing);

  // fallback geometry if mapbox fails
  if (geometry) {
    newListing.geometry = geometry;
  } else {
    newListing.geometry = {
      type: "Point",
      coordinates: [77.2090, 28.6139] // Default coordinates (New Delhi)
    };
  }

  // save image from cloudinary if uploaded
  if (req.file) {
    let url = req.file.path;
    // Format local paths correctly for the frontend
    if (!process.env.CLOUD_API_KEY) {
        url = url.replace(/\\/g, '/'); // Windows backslashes
        url = url.replace('public/', '/'); // Remove public root
    }

    newListing.image = {
      url: url,
      filename: req.file.filename
    };
  } else {
    newListing.image = {
      url: "https://images.unsplash.com/photo-1502672260266-1c1e52b154ce?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80",
      filename: "default_image"
    };
  }

  // save owner
  newListing.owner = req.user._id;

  await newListing.save();

  req.flash("success", "New Listing Created!");

  res.redirect("/listings");

};


// EDIT FORM
module.exports.renderEditForm = async (req, res) => {

  const { id } = req.params;

  const listing = await Listing.findById(id);

  if (!listing) {
    req.flash("error", "Listing you requested does not exist!");
    return res.redirect("/listings");
  }

  // create preview image
  let originalImageUrl = listing.image.url;

  originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250");

  res.render("listings/edit.ejs", { listing, originalImageUrl });

};


// UPDATE
module.exports.updateListing = async (req, res) => {

  const { id } = req.params;

  const listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

  if (req.file) {

    listing.image = {
      url: req.file.path,
      filename: req.file.filename
    };

    await listing.save();
  }

  req.flash("success", "Listing Updated!");

  res.redirect(`/listings/${id}`);

};


// DELETE
module.exports.destroyListing = async (req, res) => {

  const { id } = req.params;

  await Listing.findByIdAndDelete(id);

  req.flash("success", "Listing Deleted!");

  res.redirect("/listings");

};