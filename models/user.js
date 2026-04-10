const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const passportLocalMongoose = require("passport-local-mongoose").default || require("passport-local-mongoose");

const userSchema = new Schema({
  email: {
    type: String,
    required: true
  },
  wishlist: [
    {
      type: Schema.Types.ObjectId,
      ref: "Listing"
    }
  ],
  avatar: {
    url: String,
    filename: String
  },
  bio: String,
  
  // Phase 8: Google OAuth Support
  googleId: {
    type: String,
    unique: true,
    sparse: true 
  },
  
  // Phase 9: Password Recovery Support
  resetPasswordToken: String,
  resetPasswordExpires: Date
});

// Passport plugin: default automatically adds 'username' and handles uniqueness
userSchema.plugin(passportLocalMongoose);

module.exports = mongoose.model("User", userSchema);