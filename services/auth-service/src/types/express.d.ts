interface AccountType {
  id: string;
  email: string;
  passwordHash: string | null;
  emailVerified: boolean;
  lastLogin: Date | null;
  status: "ACTIVE" | "DELETED" | "SUSPENDED";
  createdAt: Date;
  updatedAt: Date;
}

declare global {
  namespace Express {
    interface Request {
      account: AccountType;
    }
  }
}

export {};
