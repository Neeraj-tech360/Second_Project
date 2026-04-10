require("dotenv").config();

const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const User = require("../models/user.js");

const dbUrl = process.env.ATLASDB_URL || "mongodb://127.0.0.1:27017/StayHub";

async function main() {
  await mongoose.connect(dbUrl);
}

main()
  .then(() => {
    console.log("Connected to MongoDB Atlas");
  })
  .catch((err) => {
    console.log(err);
  });

const initDB = async () => {

  await Listing.deleteMany({});

  const user = await User.findOne();

  if (!user) {
    console.log("❌ No user found. Please register first.");
    return;
  }

  const listingsWithOwner = initData.data.map((obj) => ({
    ...obj,
    owner: user._id
  }));

  await Listing.insertMany(listingsWithOwner);

  console.log("✅ 50 listings added successfully");

  mongoose.connection.close();
};

initDB();