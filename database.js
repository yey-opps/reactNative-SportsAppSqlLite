import * as SQLite from 'expo-sqlite';

let db = null;

// Open the database
export const openDB = async () => {
  db = await SQLite.openDatabaseAsync('sportsApp.db');
};

// Initialize tables
export const initDB = async () => {
  if (!db) await openDB();
  
  // Create users table
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL
    );
  `);
  
  // Create notes table
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      text TEXT NOT NULL,
      user_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    );
  `);
};

// ========== USER OPERATIONS ==========

// Register a new user
export const registerUser = async (name, email, password) => {
  try {
    await db.runAsync(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?);',
      [name, email, password]
    );
    return { success: true };
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      return { success: false, error: 'Email already exists' };
    }
    return { success: false, error: error.message };
  }
};

// Login user
export const loginUser = async (email, password) => {
  const result = await db.getAllAsync(
    'SELECT * FROM users WHERE email = ? AND password = ?;',
    [email, password]
  );
  
  if (result.length > 0) {
    return { success: true, user: result[0] };
  }
  return { success: false, error: 'Invalid email or password' };
};

// ========== NOTE OPERATIONS ==========

// Add a note
export const addNote = async (text, userId) => {
  await db.runAsync(
    'INSERT INTO notes (text, user_id) VALUES (?, ?);',
    [text, userId]
  );
};

// Get all notes for a user
export const getNotes = async (userId) => {
  const result = await db.getAllAsync(
    'SELECT * FROM notes WHERE user_id = ? ORDER BY created_at DESC;',
    [userId]
  );
  return result;
};

// Update a note
export const updateNote = async (id, newText) => {
  await db.runAsync(
    'UPDATE notes SET text = ? WHERE id = ?;',
    [newText, id]
  );
};

// Delete a note
export const deleteNote = async (id) => {
  await db.runAsync(
    'DELETE FROM notes WHERE id = ?;',
    [id]
  );
};
