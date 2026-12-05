export interface ISignalStatus {
  isEnabled: boolean;
  isCliAvailable: boolean;
}

export type TSignalCliProbe = (path: string) => Promise<boolean>;
