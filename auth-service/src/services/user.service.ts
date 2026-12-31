import bcrypt from "bcryptjs";
import { pool } from "../config/db";
import jwt from "jsonwebtoken";
interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export const registerUser = async (data: RegisterInput) => {
  const { name, email, password } = data;

  // Check whether the email is already registered
  const existingUser = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [email]
  );

  if (existingUser.rows.length > 0) {
    throw new Error("Email already registered");
  }

  // Hash the password before storing it
  const passwordHash = await bcrypt.hash(password, 10);

  // Save the user in PostgreSQL
  const result = await pool.query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, name, email, created_at`,
    [name, email, passwordHash]
  );

  return result.rows[0];
};

export const loginUser = async (email: string, password: string) => {
  // Find user by email
  const result = await pool.query(
    "SELECT id, name, email, password_hash FROM users WHERE email = $1",
    [email]
  );

  const user = result.rows[0];

  // Check if user exists and password matches
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw new Error("Invalid email or password");
  }

  // Generate JWT token
  const token = jwt.sign(
    { email: user.email },
    process.env.JWT_SECRET as string,
    {
      subject: user.id,
      expiresIn: 3600
    }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email
    }
  };
};