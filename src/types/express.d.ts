declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        name: string;
        role: {
          id: string;
          name: string;
          } | null;
          permissions: {
            id: string;
            name: string;
          }[]
      };
       workspaceMember?: {
        userId: string;
        roleId: string;
        workspaceId: string;
      };
    }
  }
}

export {};