export interface IBrowserEnvironment {
  readonly language?: string;
  readonly timezone?: string;
}

export interface ILanguageReportAttempt {
  userId: string;
  language: string;
  dataUpdatedAt: number;
}
