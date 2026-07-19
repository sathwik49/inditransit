interface UserType {
  id: string;
  accountId: string;
  email: string;
  name: string;
  age: string;
  mobile: string;
  gender: "MALE" | "FEMALE";
  createdAt: Date;
  updatedAt: Date;
}

declare global {
  namespace Express {
    interface Request {
      userData: UserType;
    }
  }
}

export {};
