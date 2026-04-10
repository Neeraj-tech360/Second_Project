# StayHub - Premium Full-Stack Platform

StayHub is an advanced, high-fidelity property rental marketplace built to mirror the modern Airbnb experience. It features dynamic interactive mapping, real-time AJAX wishlists, robust reservation and cancellation flows, advanced price filtering, and user authentication with profile management.

---

## 🚀 Features
- **MVC Architecture** with robust RESTful APIs
- **Immersive Map Interface** via Mapbox & Leaflet.js
- **Dynamic Dual-Calendars** using Flatpickr (with booked date blocking)
- **Advanced Discovery:** Real-time search and `$gte`/`$lte` price-range filtering
- **Host & Guest Dashboards:** Granular reservation tracking and cancellations
- **Secure File Uploads:** Cloudinary integration with local fallback engines
- **Authentication:** Sessions & Cryptography via Passport.js

## 🛠️ Tech Stack
**Frontend:** EJS (Server-Side Rendering), Bootstrap 5, Vanilla CSS, Vanilla JS
**Backend:** Node.js, Express.js
**Database:** MongoDB, Mongoose ORM
**Services:** Cloudinary (Images), Mapbox (Geocoding)

---

## 💻 Developer Setup Guide (VS Code)

If you are a developer looking to clone, run, and explore this project locally on your machine, follow these exact steps:

### 1. Prerequisites
Before you begin, ensure you have the following installed on your system:
- [Node.js](https://nodejs.org/) (v16 or higher)
- [MongoDB](https://www.mongodb.com/try/download/community) (Running locally or via MongoDB Atlas)
- [Git](https://git-scm.com/)

### 2. Clone to a New Folder & Install
If you are setting this up from scratch, open your terminal in a brand new folder where you want to download the code, and run:
```bash

# 2. Navigate into the new project directory
cd StayHub

# 3. Install all required backend dependencies
npm install
```

### 3. Environment Variables
The application relies on hidden API keys to function securely. Create a file named exactly `.env` in the root directory of `StayHub-Project` (next to `app.js`) and paste the following template:

```env
NODE_ENV=development

# Session Configuration
SECRET="your_super_secret_session_string"

# MongoDB Database Connection
ATLASDB_URL="mongodb://127.0.0.1:27017/StayHub"

# Mapbox API (For the interactive map)
MAP_TOKEN="your_mapbox_public_token_here"

# Cloudinary Setup (Optional - App falls back to local storage if omitted)
CLOUD_NAME="your_cloudinary_name"
CLOUD_API_KEY="your_cloudinary_key"
CLOUD_API_SECRET="your_cloudinary_secret"
```
*Note: If you do not have Cloudinary keys, the application will intelligently fall back to saving uploaded images locally in an `/uploads` folder!*

### 4. Database Initialization
Before starting the app, you need to populate your completely empty database with sample destinations and properties. Run the execution script:
```bash
node init/index.js
```

### 5. Execute the Server
To boot up the application, simply run:
```bash
node app.js
```
The terminal will print `Server is listening to port 8080`. 
Open your web browser and navigate to: **[http://localhost:8080](http://localhost:8080)** to explore StayHub!
# StayHub-FullStack
