interface UserType {
  id: string;
  accountId: string;
  email: string;
  name: string;
  age: string | null;
  mobile: string | null;
  gender: "MALE" | "FEMALE" | null;
  onBoardingStatus: "PENDING" | "COMPLETED";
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
