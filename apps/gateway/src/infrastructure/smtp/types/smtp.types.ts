export interface ISmtpConnectionConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  isSecure: boolean;
}

export interface ISmtpConfig {
  from?: ISmtpAddress;
  connection?: ISmtpConnectionConfig;
}

export interface ISmtpMail {
  from?: ISmtpAddress;
  to: ISmtpAddress | ISmtpAddress[];
  subject: string;
  text?: string;
  html?: string;
}

export interface ISmtpAddress {
  address: string;
  name?: string;
}

export interface ISmtpConnectivityResult {
  isConnected: boolean;
  reason?: {
    code: string;
    description: string;
  };
}
