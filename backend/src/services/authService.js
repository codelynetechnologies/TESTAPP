import jwt from "jsonwebtoken";
import { StatusCodes } from "http-status-codes";
import bcrypt from "bcryptjs";
import { db } from "../config/db.js";
import { env } from "../config/env.js";
import ApiError from "../utils/ApiError.js";

function comparePassword(plainPassword, storedHash) {
  if (storedHash.startsWith("$2a$") || storedHash.startsWith("$2b$") || storedHash.startsWith("$2y$")) {
    return bcrypt.compareSync(plainPassword, storedHash);
  }
  return plainPassword === storedHash;
}

function signAuthToken(payload) {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn
  });
}

function buildLoginResponse({ id, name, email }) {
  const tokenPayload = {
    sub: id,
    role: "admin",
    email,
    name
  };

  return {
    token: signAuthToken(tokenPayload),
    user: {
      id,
      name,
      email,
      role: "admin"
    }
  };
}

export async function loginAdmin(email, password) {
  const query = `
    SELECT id, name, email, password_hash
    FROM admin_users
    WHERE email = $1 AND is_active = TRUE
    LIMIT 1
  `;
  let rows = [];
  try {
    const result = await db.query(query, [email]);
    rows = result.rows;
  } catch (error) {
    if (!(env.devAuthBypass && email === env.devAdminEmail && password === env.devAdminPassword)) {
      throw error;
    }
    return buildLoginResponse({
      id: 0,
      name: "Dev Admin",
      email: env.devAdminEmail
    });
  }

  const admin = rows[0];
  if (!admin || !comparePassword(password, admin.password_hash)) {
    if (env.devAuthBypass && email === env.devAdminEmail && password === env.devAdminPassword) {
      return buildLoginResponse({
        id: 0,
        name: "Dev Admin",
        email: env.devAdminEmail
      });
    }
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Invalid email or password.");
  }

  return buildLoginResponse({
    id: admin.id,
    name: admin.name,
    email: admin.email
  });
}
