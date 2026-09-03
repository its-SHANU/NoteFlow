require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const noteRoutes = require("./routes/noteRoutes");
const cors = require("cors");

const app = express();

const PORT = process.env.PORT;
app.use(express.json());
app.use(cors());
app.use("/api/auth", authRoutes);
app.use("/api/notes", noteRoutes);

connectDB();

app.get("/", (req, res) => {
    res.send("NoteFlow NEW SERVER 🚀");
});

console.log("RUNNING FILE:", __filename);
console.log("CURRENT FOLDER:", process.cwd());
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});