/* eslint-disable */
import type { DocumentTypeDecoration } from '@graphql-typed-document-node/core';
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type LoginWithPasswordInput = {
  email: string;
  password: string;
};

export type RefreshAccessTokenInput = {
  refreshToken: string;
};

export type UpdateUserEmailInput = {
  email: string;
};

export type UpdateUserInput = {
  firstname?: string | null | undefined;
  lastname?: string | null | undefined;
};

export type UpdateUserPasswordInput = {
  currentPassword: string;
  newPassword: string;
  newPasswordConfirmation: string;
};

export type HealthQueryVariables = Exact<{ [key: string]: never; }>;


export type HealthQuery = { health: { status: string } };

export type LoginWithPasswordMutationVariables = Exact<{
  input: LoginWithPasswordInput;
}>;


export type LoginWithPasswordMutation = { loginWithPassword: { accessToken: string, tokenType: string, refreshToken: string, expiresIn: number } };

export type MeQueryVariables = Exact<{ [key: string]: never; }>;


export type MeQuery = { me: { id: string, createdAt: string, updatedAt: string, email: string, isPrimary: boolean, firstname: string | null, lastname: string | null } };

export type RefreshAccessTokenMutationVariables = Exact<{
  input: RefreshAccessTokenInput;
}>;


export type RefreshAccessTokenMutation = { refreshAccessToken: { accessToken: string, tokenType: string, refreshToken: string, expiresIn: number } };

export type UpdateUserEmailMutationVariables = Exact<{
  input: UpdateUserEmailInput;
}>;


export type UpdateUserEmailMutation = { updateUserEmail: boolean };

export type UpdateUserPasswordMutationVariables = Exact<{
  input: UpdateUserPasswordInput;
}>;


export type UpdateUserPasswordMutation = { updateUserPassword: boolean };

export type UpdateUserMutationVariables = Exact<{
  input: UpdateUserInput;
}>;


export type UpdateUserMutation = { updateUser: boolean };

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

export const HealthDocument = new TypedDocumentString(`
    query Health {
  health {
    status
  }
}
    `) as unknown as TypedDocumentString<HealthQuery, HealthQueryVariables>;
export const LoginWithPasswordDocument = new TypedDocumentString(`
    mutation LoginWithPassword($input: LoginWithPasswordInput!) {
  loginWithPassword(loginWithPasswordInput: $input) {
    accessToken
    tokenType
    refreshToken
    expiresIn
  }
}
    `) as unknown as TypedDocumentString<LoginWithPasswordMutation, LoginWithPasswordMutationVariables>;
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
  }
}
    `) as unknown as TypedDocumentString<MeQuery, MeQueryVariables>;
export const RefreshAccessTokenDocument = new TypedDocumentString(`
    mutation RefreshAccessToken($input: RefreshAccessTokenInput!) {
  refreshAccessToken(refreshAccessTokenInput: $input) {
    accessToken
    tokenType
    refreshToken
    expiresIn
  }
}
    `) as unknown as TypedDocumentString<RefreshAccessTokenMutation, RefreshAccessTokenMutationVariables>;
export const UpdateUserEmailDocument = new TypedDocumentString(`
    mutation UpdateUserEmail($input: UpdateUserEmailInput!) {
  updateUserEmail(updateUserEmailInput: $input)
}
    `) as unknown as TypedDocumentString<UpdateUserEmailMutation, UpdateUserEmailMutationVariables>;
export const UpdateUserPasswordDocument = new TypedDocumentString(`
    mutation UpdateUserPassword($input: UpdateUserPasswordInput!) {
  updateUserPassword(updateUserPasswordInput: $input)
}
    `) as unknown as TypedDocumentString<UpdateUserPasswordMutation, UpdateUserPasswordMutationVariables>;
export const UpdateUserDocument = new TypedDocumentString(`
    mutation UpdateUser($input: UpdateUserInput!) {
  updateUser(updateUserInput: $input)
}
    `) as unknown as TypedDocumentString<UpdateUserMutation, UpdateUserMutationVariables>;