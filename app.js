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

app.get("/class8", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "class8.html"));
});

app.get("/class9", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "class9.html"));
});

app.get("/class10", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "class10.html"));
});

app.get("/experiment", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "experiment.html"));
});

app.listen(3000, () => {
    console.log("Server is running on port 3000");
});