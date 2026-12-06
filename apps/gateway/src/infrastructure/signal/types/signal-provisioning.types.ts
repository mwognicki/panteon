export interface IRegisterSignalAccount {
  phoneNumber: string;
  isVoice?: boolean;
  captchaToken?: string;
}

export interface IVerifySignalAccount {
  verificationCode: string;
  pin?: string;
}
