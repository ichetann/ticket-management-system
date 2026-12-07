import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import {
  CSRF_COOKIE_NAME,
  generateCsrfToken,
  setCsrfCookie,
} from "../middleware/csrf.js";

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

const signToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
});

const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/",
});

const setAuthCookies = (res, token) => {
  res.cookie("token", token, getCookieOptions());
  const csrfToken = generateCsrfToken();
  setCsrfCookie(res, csrfToken);
  return csrfToken;
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const errors = {};

    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const rawPassword = typeof password === "string" ? password : "";

    if (!cleanName || cleanName.length < 2) {
      errors.name = "Name must be at least 2 characters";
    } else if (cleanName.length > 60) {
      errors.name = "Name cannot exceed 60 characters";
    }

    if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
      errors.email = "Please enter a valid email address";
    }

    if (!rawPassword || rawPassword.length < 6) {
      errors.password = "Password must be at least 6 characters";
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: "Validation failed", errors });
    }

    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return res
        .status(409)
        .json({ message: "An account with this email already exists" });
    }

    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      password: hashedPassword,
      role: "user",
    });

    const token = signToken(user);
    const csrfToken = setAuthCookies(res, token);

    res.status(201).json({
      message: "Account created successfully",
      csrfToken,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const errors = {};

    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const rawPassword = typeof password === "string" ? password : "";

    if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
      errors.email = "Please enter a valid email address";
    }

    if (!rawPassword) {
      errors.password = "Password is required";
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: "Validation failed", errors });
    }

    const user = await User.findOne({ email: cleanEmail }).select("+password");
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(rawPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = signToken(user);
    const csrfToken = setAuthCookies(res, token);

    res.json({
      message: "Logged in successfully",
      csrfToken,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res) => {
  res.json({ user: formatUser(req.user) });
};

export const getCsrfAndSession = async (req, res) => {
  let csrfToken = req.cookies?.[CSRF_COOKIE_NAME];
  if (!csrfToken) {
    csrfToken = generateCsrfToken();
    setCsrfCookie(res, csrfToken);
  }

  let user = null;
  const token = req.cookies?.token;
  if (token && process.env.JWT_SECRET) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const found = await User.findById(decoded.userId);
      if (found) {
        user = formatUser(found);
      }
    } catch {
      user = null;
    }
  }

  res.json({ csrfToken, user });
};

export const logout = async (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
  res.clearCookie(CSRF_COOKIE_NAME, {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
  res.json({ message: "Logged out successfully" });
};
