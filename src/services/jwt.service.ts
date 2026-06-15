import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env";

import type { AccessTokenPayload,RefreshTokenPayload } from "../modules/auth/auth.types";
import { ApiError } from "../utils/ApiError";

export class JwtService {
  generateAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as NonNullable<SignOptions["expiresIn"]>,
  });
  }

  generateRefreshToken(payload: RefreshTokenPayload): string {
    return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
      expiresIn: env.JWT_REFRESH_EXPIRES_IN as NonNullable<SignOptions["expiresIn"]>,
    });
  }

verifyAccessToken(token: string): AccessTokenPayload {
  try {
    return jwt.verify(token,env.JWT_ACCESS_SECRET) as AccessTokenPayload;
  } catch {
    throw new ApiError(401,"Invalid token");
  }
}

  verifyRefreshToken(token: string ): RefreshTokenPayload {
    return jwt.verify(token,env.JWT_REFRESH_SECRET) as RefreshTokenPayload;
  }

  decodeToken(token: string) {
          return jwt.decode(token);
      }
  getAccessTokenExpirationDate():Date {
          return new Date(Date.now() + 15 * 60 * 1000 );
  }
  getRefreshTokenExpirationDate():Date {
     return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
}

}
 

export const jwtService = new JwtService();