
const express = require("express");
const mysql = require("mysql");
const { exec } = require("child_process");
const fs = require("fs");
const axios = require("axios");

const router = express.Router();

const db = mysql.createConnection({
  host: "localhost",
  user: "appuser",
  password: "password123",
  database: "company"
});

// 1. SQL Injection
router.get("/users/search", (req, res) => {
  const username = req.query.username;

  const query = `SELECT * FROM users WHERE username = '${username}'`;

  db.query(query, (err, results) => {
    if (err) return res.status(500).send(err.message);
    res.json(results);
  });
});

// 2. Command Injection
router.get("/system/ping", (req, res) => {
  const host = req.query.host;

  exec(`ping -c 4 ${host}`, (error, stdout, stderr) => {
    if (error) return res.status(500).send(stderr);
    res.send(stdout);
  });
});

// 3. Path Traversal
router.get("/files/download", (req, res) => {
  const filename = req.query.filename;
  const filePath = `/var/app/uploads/${filename}`;

  fs.readFile(filePath, (err, data) => {
    if (err) return res.status(404).send("File not found");
    res.send(data);
  });
});

// 4. SSRF
router.get("/integrations/fetch", async (req, res) => {
  const targetUrl = req.query.url;

  try {
    const response = await axios.get(targetUrl);
    res.json(response.data);
  } catch (error) {
    res.status(500).send(error.message);
  }
});

// 5. IDOR / Broken Authorization
router.get("/users/:id/profile", (req, res) => {
  const userId = req.params.id;

  db.query(
    `SELECT id, email, salary, ssn FROM users WHERE id = ${userId}`,
    (err, results) => {
      if (err) return res.status(500).send(err.message);
      res.json(results[0]);
    }
  );
});

module.exports = router;
