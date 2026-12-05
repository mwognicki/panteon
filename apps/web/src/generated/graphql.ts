/* eslint-disable */
import type { DocumentTypeDecoration } from '@graphql-typed-document-node/core';
/** Internal type. DO NOT USE DIRECTLY. */
type TExact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type TIncremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type TLoginWithPasswordInput = {
  email: string;
  password: string;
};

export type TRefreshAccessTokenInput = {
  refreshToken: string;
};

export type TUpdateUserEmailInput = {
  email: string;
};

export type TUpdateUserInput = {
  firstname?: string | null | undefined;
  lastname?: string | null | undefined;
};

export type TUpdateUserLocalizationInput = {
  /** ISO 3166-1 alpha-2 country code. Null clears the stored value. */
  country?: string | null | undefined;
  /** Language settings. Null clears both browser and preferred language. */
  language?: TUserLanguageInput | null | undefined;
};

export type TUpdateUserPasswordInput = {
  currentPassword: string;
  newPassword: string;
  newPasswordConfirmation: string;
};

export type TUpdateUserSignalAppIdentifierInput = {
  signalAppIdentifier?: string | null | undefined;
};

export type TUpdateUserTimezoneInput = {
  timezone?: string | null | undefined;
};

export type TUserLanguageInput = {
  /** Browser-reported ISO 639-1 language code. Null clears the stored value. */
  browser?: string | null | undefined;
  /** Preferred ISO 639-1 language code. Null clears the stored value. */
  preferred?: string | null | undefined;
};

export type TAvailableLanguagesQueryVariables = TExact<{ [key: string]: never; }>;


export type TAvailableLanguagesQuery = { availableLanguages: Array<{ iso2: string }> };

export type THealthQueryVariables = TExact<{ [key: string]: never; }>;


export type THealthQuery = { health: { status: string } };

export type TLoginWithPasswordMutationVariables = TExact<{
  input: TLoginWithPasswordInput;
}>;


export type TLoginWithPasswordMutation = { loginWithPassword: { accessToken: string, tokenType: string, refreshToken: string, expiresIn: number } };

export type TMeQueryVariables = TExact<{ [key: string]: never; }>;


export type TMeQuery = { me: { id: string, createdAt: string, updatedAt: string, email: string, isPrimary: boolean, firstname: string | null, lastname: string | null, country: string, timezone: string | null, signalAppIdentifier: string | null, language: { app: string, browser: string | null, preferred: string | null } } };

export type TRefreshAccessTokenMutationVariables = TExact<{
  input: TRefreshAccessTokenInput;
}>;


export type TRefreshAccessTokenMutation = { refreshAccessToken: { accessToken: string, tokenType: string, refreshToken: string, expiresIn: number } };

export type TUpdateUserEmailMutationVariables = TExact<{
  input: TUpdateUserEmailInput;
}>;


export type TUpdateUserEmailMutation = { updateUserEmail: boolean };

export type TUpdateUserLocalizationMutationVariables = TExact<{
  input: TUpdateUserLocalizationInput;
}>;


export type TUpdateUserLocalizationMutation = { updateUserLocalization: boolean };

export type TUpdateUserPasswordMutationVariables = TExact<{
  input: TUpdateUserPasswordInput;
}>;


export type TUpdateUserPasswordMutation = { updateUserPassword: boolean };

export type TUpdateUserSignalAppIdentifierMutationVariables = TExact<{
  input: TUpdateUserSignalAppIdentifierInput;
}>;


export type TUpdateUserSignalAppIdentifierMutation = { updateUserSignalAppIdentifier: boolean };

export type TUpdateUserTimezoneMutationVariables = TExact<{
  input: TUpdateUserTimezoneInput;
}>;


export type TUpdateUserTimezoneMutation = { updateUserTimezone: boolean };

export type TUpdateUserMutationVariables = TExact<{
  input: TUpdateUserInput;
}>;


export type TUpdateUserMutation = { updateUser: boolean };

export class TypedDocumentString<TResult, TVariables>
  extends String
  implements DocumentTypeDecoration<TResult, TVariables>
{
  __apiType?: NonNullable<DocumentTypeDecoration<TResult, TVariables>['__apiType']>;
  private value: string;
  public __meta__?: Record<string, any> | undefined;

  constructor(value: string, __meta__?: Record<string, any> | undefined) {
    super(value);
    this.value = value;
    this.__meta__ = __meta__;
  }

  override toString(): string & DocumentTypeDecoration<TResult, TVariables> {
    return this.value;
  }
}

export const AvailableLanguagesDocument = new TypedDocumentString(`
    query AvailableLanguages {
  availableLanguages {
    iso2
  }
}
    `) as unknown as TypedDocumentString<TAvailableLanguagesQuery, TAvailableLanguagesQueryVariables>;
export const HealthDocument = new TypedDocumentString(`
    query Health {
  health {
    status
  }
}
    `) as unknown as TypedDocumentString<THealthQuery, THealthQueryVariables>;
export const LoginWithPasswordDocument = new TypedDocumentString(`
    mutation LoginWithPassword($input: LoginWithPasswordInput!) {
  loginWithPassword(loginWithPasswordInput: $input) {
    accessToken
    tokenType
    refreshToken
    expiresIn
  }
}
    `) as unknown as TypedDocumentString<TLoginWithPasswordMutation, TLoginWithPasswordMutationVariables>;
export const MeDocument = new TypedDocumentString(`
    query Me {
  me {
    id
    createdAt
    updatedAt
    email
    isPrimary
    firstname
    lastname
    country
    language {
      app
      browser
      preferred
    }
    timezone
    signalAppIdentifier
  }
}
    `) as unknown as TypedDocumentString<TMeQuery, TMeQueryVariables>;
export const RefreshAccessTokenDocument = new TypedDocumentString(`
    mutation RefreshAccessToken($input: RefreshAccessTokenInput!) {
  refreshAccessToken(refreshAccessTokenInput: $input) {
    accessToken
    tokenType
    refreshToken
    expiresIn
  }
}
    `) as unknown as TypedDocumentString<TRefreshAccessTokenMutation, TRefreshAccessTokenMutationVariables>;
export const UpdateUserEmailDocument = new TypedDocumentString(`
    mutation UpdateUserEmail($input: UpdateUserEmailInput!) {
  updateUserEmail(updateUserEmailInput: $input)
}
    `) as unknown as TypedDocumentString<TUpdateUserEmailMutation, TUpdateUserEmailMutationVariables>;
export const UpdateUserLocalizationDocument = new TypedDocumentString(`
    mutation UpdateUserLocalization($input: UpdateUserLocalizationInput!) {
  updateUserLocalization(updateUserLocalizationInput: $input)
}
    `) as unknown as TypedDocumentString<TUpdateUserLocalizationMutation, TUpdateUserLocalizationMutationVariables>;
export const UpdateUserPasswordDocument = new TypedDocumentString(`
    mutation UpdateUserPassword($input: UpdateUserPasswordInput!) {
  updateUserPassword(updateUserPasswordInput: $input)
}
    `) as unknown as TypedDocumentString<TUpdateUserPasswordMutation, TUpdateUserPasswordMutationVariables>;
export const UpdateUserSignalAppIdentifierDocument = new TypedDocumentString(`
    mutation UpdateUserSignalAppIdentifier($input: UpdateUserSignalAppIdentifierInput!) {
  updateUserSignalAppIdentifier(updateUserSignalAppIdentifierInput: $input)
}
    `) as unknown as TypedDocumentString<TUpdateUserSignalAppIdentifierMutation, TUpdateUserSignalAppIdentifierMutationVariables>;
export const UpdateUserTimezoneDocument = new TypedDocumentString(`
    mutation UpdateUserTimezone($input: UpdateUserTimezoneInput!) {
  updateUserTimezone(updateUserTimezoneInput: $input)
}
    `) as unknown as TypedDocumentString<TUpdateUserTimezoneMutation, TUpdateUserTimezoneMutationVariables>;
export const UpdateUserDocument = new TypedDocumentString(`
    mutation UpdateUser($input: UpdateUserInput!) {
  updateUser(updateUserInput: $input)
}
    `) as unknown as TypedDocumentString<TUpdateUserMutation, TUpdateUserMutationVariables>;