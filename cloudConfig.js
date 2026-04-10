const cloudinary = require('cloudinary').v2;
const cloudinaryPkg = require('multer-storage-cloudinary');
const CloudinaryStorage = cloudinaryPkg.CloudinaryStorage || cloudinaryPkg;
const multer = require('multer');
const fs = require('fs');

let storage;

if (process.env.CLOUD_API_KEY) {
    cloudinary.config({
        cloud_name: process.env.CLOUD_NAME,
        api_key: process.env.CLOUD_API_KEY,
        api_secret: process.env.CLOUD_API_SECRET
    });

    storage = new CloudinaryStorage({
      cloudinary: cloudinary,
      params: {
        folder: 'StayHub_DEV',
        allowedFormats: ["png", "jpg", "jpeg"]
      },
    });
} else {
    // Ensure local directory exists
    const dir = './public/uploads';
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }

    storage = multer.diskStorage({
      destination: function (req, file, cb) {
        cb(null, dir)
      },
      filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname)
      }
    });
}

module.exports = {
    cloudinary,
    storage,
};