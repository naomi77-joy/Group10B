const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.Port||3000;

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
const PORT = process.env.PORT || 3000;

app.get("/chemistry", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "chemistry.html"));
});
// Start the server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
