const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();
const userRoutes = require("./routes/userRoutes");
const blogRoutes = require("./routes/blogRoutes");
const cors = require("cors");

// Initialize Express app and configure environment port and database URI
const app = express();
const port = process.env.PORT || 4000;
const mongoUri = process.env.MONGODB_URI;

// Connect to MongoDB and listen for connection events
mongoose.connect(mongoUri);
let db = mongoose.connection;
db.on("error", console.error.bind(console, "Connection Error!"));
db.once("open", () => console.log("We're connected to the cloud database!"));

// Enable CORS and parse incoming JSON and URL-encoded request bodies
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Mount API route handlers
app.use("/users", userRoutes);
app.use("/blogs", blogRoutes);

// Start the server only when this file is run directly
if (require.main === module) {
  app.listen(port, () => {
    console.log(`API is now online on port ${port}`);
  });
}

module.exports = { app, mongoose };
