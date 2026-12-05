const express = require("express");
const path = require("path");

const app = express();

app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "index.html"));
});

app.get("/physics", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "physics.html"));
});

// ADD THESE TWO ROUTES HERE 👇
app.get("/first-puc", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "first-puc.html"));
});

app.get("/second-puc", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "second-puc.html"));
});

app.get("/experiment", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "experiment.html"));
});

// DO NOT ADD BELOW THIS
app.listen(3000, () => {
    console.log("Server is running on port 3000");
});