
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        role: "CITIZEN" | "STAFF" | "ADMIN";
      };
    }
  }
}

export {};
