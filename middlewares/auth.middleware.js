import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

const getTokenFromRequest = (req) => {
  const authHeader = req.headers.authorization || req.headers.Authorization || "";

  if (typeof authHeader === "string" && authHeader.trim()) {
    if (authHeader.startsWith("Bearer ")) {
      return authHeader.slice(7).trim();
    }
    return authHeader.trim();
  }

  return req.query?.token || req.body?.token || null;
};

export const authMiddleware = (req, res, next) => {
  try {
    const token = getTokenFromRequest(req);

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Please login to continue",
      });
    }

    const secret = env.JWT_SECRET || process.env.JWT_SECRET;
    const decoded = jwt.verify(token, secret);

    req.user = {
      ...decoded,
      id: decoded.id || decoded._id,
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Session expired. Please login again",
    });
  }
};
