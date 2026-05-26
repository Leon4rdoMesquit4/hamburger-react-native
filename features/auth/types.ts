export type User = {
  id: string;
  name: string;
  phone: string;
  createdAt: string;
};

export type AuthSession = {
  user: User;
  token: string;
};
