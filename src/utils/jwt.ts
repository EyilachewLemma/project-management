import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env";
import type { AccessTokenPayload } from "../modules/auth/auth.types";


export const generateAccessToken = (payload: AccessTokenPayload): string => {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as NonNullable<SignOptions["expiresIn"]>,
  });
};
export const generateRefreshToken = (userId: string) => {
  return jwt.sign({ userId }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN as NonNullable<SignOptions["expiresIn"]>,
  });
};

export const verifyAccessToken = (token: string) => {
  return jwt.verify(token, env.JWT_ACCESS_SECRET);
};

export const decodeAccessToken = (token: string) => {
  return jwt.decode(token);
};

export const getAccessTokenExpirationDate = () => {
  return new Date(
    Date.now() + 15 * 60 * 1000
  );
}

export const getRefreshTokenExpirationDate = () => {
  return new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
  );
}