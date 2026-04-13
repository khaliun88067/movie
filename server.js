const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const path = require("path");
const multer = require("multer");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.json());

// static folder
app.use(express.static(path.join(__dirname, "public")));

// DB connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "P@ssw0rd",
  database: "movie",
});

db.connect((err) => {
  if (err) {
    console.log("DB connection error:", err);
  } else {
    console.log("MySQL connected...");
  }
});

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "public/img/");
  },
  filename: function (req, file, cb) {
    const fileName = Date.now() + ".jpg";
    cb(null, fileName);
  },
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "image/jpeg") {
      cb(null, true);
    } else {
      cb(new Error("Зөвхөн JPG файл!"), false);
    }
  },
});

// LOGIN
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  const sql = "SELECT * FROM users WHERE username=? AND password=?";

  db.query(sql, [username, password], (err, result) => {
    if (err) {
      return res.status(500).json({ success: false });
    }

    if (result.length > 0) {
      const user = result[0];

      res.json({
        success: true,
        role: user.role,
      });
    } else {
      res.json({ success: false });
    }
  });
});

// GET MOVIES (image нэмсэн)
app.get("/movies", (req, res) => {
  const sql = "SELECT movieID, title, year1, director, imgname FROM movie";

  db.query(sql, (err, result) => {
    if (err) {
      return res.status(500).json({ error: "DB алдаа" });
    }

    res.json(
      result.map((m) => ({
        id: m.movieID,
        name: m.title,
        year: m.year1,
        producer: m.director,
        image: m.imgname,
      })),
    );
  });
});

app.post("/upload", upload.single("image"), (req, res) => {
  const movieId = req.body.movieId;
  const fileName = req.file.filename;

  // DB update
  const sql = "UPDATE movie SET imgname=? WHERE movieID=?";

  db.query(sql, [fileName, movieId], (err) => {
    if (err) {
      return res.json({ success: false });
    }

    res.json({
      success: true,
      fileName: fileName,
    });
  });
});

app.listen(3000, () => {
  console.log("Server running: http://localhost:3000");
});
