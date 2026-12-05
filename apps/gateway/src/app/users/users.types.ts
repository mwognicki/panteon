export interface IUserLanguage {
  browser?: string;
  preferred?: string;
  app: string;
}

export interface IUpdateUserLanguage extends Omit<IUserLanguage, "app"> {}

export interface IUpdateUserLocalization {
  language?: IUpdateUserLanguage;
  country?: string;
}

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
