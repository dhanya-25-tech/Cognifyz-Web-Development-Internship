const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) {
        reject(err);
      } else {
        resolve({ lastID: this.lastID, changes: this.changes });
      }
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row);
      }
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });
}

async function initialize() {
  await run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    passwordHash TEXT NOT NULL,
    createdAt TEXT NOT NULL
  )`);

  await run(`CREATE TABLE IF NOT EXISTS submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    timestamp TEXT NOT NULL,
    username TEXT NOT NULL,
    email TEXT NOT NULL,
    fullName TEXT NOT NULL,
    age INTEGER NOT NULL,
    country TEXT NOT NULL,
    gender TEXT NOT NULL,
    bio TEXT NOT NULL,
    interests TEXT,
    newsletter INTEGER NOT NULL,
    FOREIGN KEY(userId) REFERENCES users(id)
  )`);
}

async function createUser({ username, email, passwordHash }) {
  const now = new Date().toISOString();
  const result = await run(
    `INSERT INTO users (username, email, passwordHash, createdAt) VALUES (?, ?, ?, ?)`,
    [username, email, passwordHash, now]
  );
  return get(`SELECT id, username, email, createdAt FROM users WHERE id = ?`, [result.lastID]);
}

function getUserByUsername(username) {
  return get(`SELECT * FROM users WHERE username = ?`, [username]);
}

function getUserByEmail(email) {
  return get(`SELECT * FROM users WHERE email = ?`, [email]);
}

function getUserById(id) {
  return get(`SELECT id, username, email, createdAt FROM users WHERE id = ?`, [id]);
}

async function createSubmission(data) {
  const result = await run(
    `INSERT INTO submissions (userId, timestamp, username, email, fullName, age, country, gender, bio, interests, newsletter)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.userId,
      data.timestamp,
      data.username,
      data.email,
      data.fullName,
      data.age,
      data.country,
      data.gender,
      data.bio,
      JSON.stringify(data.interests || []),
      data.newsletter ? 1 : 0
    ]
  );
  return getSubmissionById(result.lastID);
}

async function getAllSubmissions() {
  const rows = await all(`SELECT * FROM submissions ORDER BY id DESC`, []);
  return rows.map(row => ({
    ...row,
    interests: row.interests ? JSON.parse(row.interests) : [],
    newsletter: !!row.newsletter
  }));
}

async function getSubmissionById(id) {
  const row = await get(`SELECT * FROM submissions WHERE id = ?`, [id]);
  if (!row) return null;
  return {
    ...row,
    interests: row.interests ? JSON.parse(row.interests) : [],
    newsletter: !!row.newsletter
  };
}

async function getSubmissionCount() {
  const row = await get(`SELECT COUNT(*) AS count FROM submissions`, []);
  return row ? row.count : 0;
}

async function updateSubmission(id, data) {
  await run(
    `UPDATE submissions SET username = ?, email = ?, fullName = ?, age = ?, country = ?, gender = ?, bio = ?, interests = ?, newsletter = ? WHERE id = ?`,
    [
      data.username,
      data.email,
      data.fullName,
      data.age,
      data.country,
      data.gender,
      data.bio,
      JSON.stringify(data.interests || []),
      data.newsletter ? 1 : 0,
      id
    ]
  );
  return getSubmissionById(id);
}

async function deleteSubmission(id) {
  const result = await run(`DELETE FROM submissions WHERE id = ?`, [id]);
  return result.changes;
}

module.exports = {
  initialize,
  createUser,
  getUserByUsername,
  getUserByEmail,
  getUserById,
  createSubmission,
  getAllSubmissions,
  getSubmissionById,
  getSubmissionCount,
  updateSubmission,
  deleteSubmission
};
