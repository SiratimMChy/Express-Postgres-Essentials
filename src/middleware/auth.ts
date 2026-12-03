import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/config";
import { pool } from "../db";
import type { Role } from "../types";
import sendResponse from "../utils/sencResponse";

const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    //if token is exists
    try {
      console.log(roles);

      const token = req.headers.authorization;
      //console.log("Authorization Header:", token);
      if (!token) {
        return sendResponse(res, {
          statusCode: 401,
          success: false,
          message: "You are not authorized!",
        });
      }

      const decode = jwt.verify(
        token as string,
        config.jwt_secret,
      ) as JwtPayload;
      //console.log(decode);
      const user = await pool.query(
        `
    SELECT * FROM users WHERE email=$1
    `,
        [decode.email],
      );

      // console.log(user.rows[0]);

      if (user.rowCount === 0) {
        return sendResponse(res, {
          statusCode: 404,
          success: false,
          message: "user not found!",
        });
      }

      if (!user.rows[0].is_active) {
        return sendResponse(res, {
          statusCode: 403,
          success: false,
          message: "forbidden!",
        });
      }
      //roles =["admin","agent","user"]
      //user.role ="admin"

      if (roles.length && !roles.includes(user.rows[0].role)) {
        return sendResponse(res, {
          statusCode: 401,
          success: false,
          message: "You are not authorized!",
        });
      }

      req.user = decode;

      next();
    } catch (error) {
      next(error);
    }
  };
};

export default auth;
