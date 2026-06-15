import crypto from "crypto";

class TokenService {
  generateToken(): string {
    return crypto.randomBytes(64).toString("hex");
  }

  hashToken(token: string): string {
    return crypto.createHash("sha256").update(token).digest("hex");
  }
  genReqId (){
    return crypto.randomUUID();
  }
}

export const tokenService = new TokenService();