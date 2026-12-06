const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.Port||3000;

// Tell Express where the CSS, JS, and images are
app.use(express.static(path.join(__dirname, "public")));

// Show index.html when someone visits the home page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "index.html"));
});
app.get("/chemistry", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "chemistry.html"));
});
// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});