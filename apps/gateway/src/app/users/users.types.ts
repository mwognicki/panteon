export interface IUserLanguage {
  browser?: string;
  preferred?: string;
  appLanguage: string;
}

export interface IUpdateUserLanguage {
  browser?: string;
  preference?: string;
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
