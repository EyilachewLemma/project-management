export interface AccessTokenPayload {
  sub: string;
  email: string;
  workspaceId?: string;
  name: string;
}

export interface RefreshTokenPayload {
  sub: string;
  sessionId: string;
}