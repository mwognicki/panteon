export interface ISmtpConnectionConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  isSecure: boolean;
}

export interface ISmtpConfig {
  from?: string;
  connection?: ISmtpConnectionConfig;
}

export interface ISmtpMail {
  from?: string;
  to: string | string[];
  subject: string;
  text?: string;
  html?: string;
}
