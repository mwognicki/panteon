export interface IUserLanguage {
  browser?: string;
  preferred?: string;
  app: string;
}

export interface IUpdateUserLanguage extends Omit<IUserLanguage, "app"> {}

export interface IUserCountry {
  browser?: string;
  preferred?: string;
  app: string;
}

export interface IUpdateUserCountry extends Omit<IUserCountry, "app"> {}

export interface IUpdateUserPassword {
  currentPassword: string;
  newPassword: string;
}

export interface IUpdateUserEmail {
  email: string;
}

export interface IUpdateUser {
  firstname?: string | null;
  lastname?: string | null;
}
