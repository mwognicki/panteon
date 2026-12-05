/* eslint-disable */
import * as types from './graphql';



/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type TDocuments = {
    "query AvailableLanguages {\n  availableLanguages {\n    iso2\n  }\n}": typeof types.AvailableLanguagesDocument,
    "query Health {\n  health {\n    status\n  }\n}": typeof types.HealthDocument,
    "mutation LoginWithPassword($input: LoginWithPasswordInput!) {\n  loginWithPassword(loginWithPasswordInput: $input) {\n    accessToken\n    tokenType\n    refreshToken\n    expiresIn\n  }\n}": typeof types.LoginWithPasswordDocument,
    "query Me {\n  me {\n    id\n    createdAt\n    updatedAt\n    email\n    isPrimary\n    firstname\n    lastname\n    country\n    language {\n      app\n      browser\n      preferred\n    }\n    timezone\n    signalAppIdentifier\n  }\n}": typeof types.MeDocument,
    "mutation RefreshAccessToken($input: RefreshAccessTokenInput!) {\n  refreshAccessToken(refreshAccessTokenInput: $input) {\n    accessToken\n    tokenType\n    refreshToken\n    expiresIn\n  }\n}": typeof types.RefreshAccessTokenDocument,
    "mutation UpdateUserEmail($input: UpdateUserEmailInput!) {\n  updateUserEmail(updateUserEmailInput: $input)\n}": typeof types.UpdateUserEmailDocument,
    "mutation UpdateUserLocalization($input: UpdateUserLocalizationInput!) {\n  updateUserLocalization(updateUserLocalizationInput: $input)\n}": typeof types.UpdateUserLocalizationDocument,
    "mutation UpdateUserPassword($input: UpdateUserPasswordInput!) {\n  updateUserPassword(updateUserPasswordInput: $input)\n}": typeof types.UpdateUserPasswordDocument,
    "mutation UpdateUserSignalAppIdentifier($input: UpdateUserSignalAppIdentifierInput!) {\n  updateUserSignalAppIdentifier(updateUserSignalAppIdentifierInput: $input)\n}": typeof types.UpdateUserSignalAppIdentifierDocument,
    "mutation UpdateUserTimezone($input: UpdateUserTimezoneInput!) {\n  updateUserTimezone(updateUserTimezoneInput: $input)\n}": typeof types.UpdateUserTimezoneDocument,
    "mutation UpdateUser($input: UpdateUserInput!) {\n  updateUser(updateUserInput: $input)\n}": typeof types.UpdateUserDocument,
};
const documents: TDocuments = {
    "query AvailableLanguages {\n  availableLanguages {\n    iso2\n  }\n}": types.AvailableLanguagesDocument,
    "query Health {\n  health {\n    status\n  }\n}": types.HealthDocument,
    "mutation LoginWithPassword($input: LoginWithPasswordInput!) {\n  loginWithPassword(loginWithPasswordInput: $input) {\n    accessToken\n    tokenType\n    refreshToken\n    expiresIn\n  }\n}": types.LoginWithPasswordDocument,
    "query Me {\n  me {\n    id\n    createdAt\n    updatedAt\n    email\n    isPrimary\n    firstname\n    lastname\n    country\n    language {\n      app\n      browser\n      preferred\n    }\n    timezone\n    signalAppIdentifier\n  }\n}": types.MeDocument,
    "mutation RefreshAccessToken($input: RefreshAccessTokenInput!) {\n  refreshAccessToken(refreshAccessTokenInput: $input) {\n    accessToken\n    tokenType\n    refreshToken\n    expiresIn\n  }\n}": types.RefreshAccessTokenDocument,
    "mutation UpdateUserEmail($input: UpdateUserEmailInput!) {\n  updateUserEmail(updateUserEmailInput: $input)\n}": types.UpdateUserEmailDocument,
    "mutation UpdateUserLocalization($input: UpdateUserLocalizationInput!) {\n  updateUserLocalization(updateUserLocalizationInput: $input)\n}": types.UpdateUserLocalizationDocument,
    "mutation UpdateUserPassword($input: UpdateUserPasswordInput!) {\n  updateUserPassword(updateUserPasswordInput: $input)\n}": types.UpdateUserPasswordDocument,
    "mutation UpdateUserSignalAppIdentifier($input: UpdateUserSignalAppIdentifierInput!) {\n  updateUserSignalAppIdentifier(updateUserSignalAppIdentifierInput: $input)\n}": types.UpdateUserSignalAppIdentifierDocument,
    "mutation UpdateUserTimezone($input: UpdateUserTimezoneInput!) {\n  updateUserTimezone(updateUserTimezoneInput: $input)\n}": types.UpdateUserTimezoneDocument,
    "mutation UpdateUser($input: UpdateUserInput!) {\n  updateUser(updateUserInput: $input)\n}": types.UpdateUserDocument,
};

/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query AvailableLanguages {\n  availableLanguages {\n    iso2\n  }\n}"): typeof import('./graphql').AvailableLanguagesDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query Health {\n  health {\n    status\n  }\n}"): typeof import('./graphql').HealthDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation LoginWithPassword($input: LoginWithPasswordInput!) {\n  loginWithPassword(loginWithPasswordInput: $input) {\n    accessToken\n    tokenType\n    refreshToken\n    expiresIn\n  }\n}"): typeof import('./graphql').LoginWithPasswordDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "query Me {\n  me {\n    id\n    createdAt\n    updatedAt\n    email\n    isPrimary\n    firstname\n    lastname\n    country\n    language {\n      app\n      browser\n      preferred\n    }\n    timezone\n    signalAppIdentifier\n  }\n}"): typeof import('./graphql').MeDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation RefreshAccessToken($input: RefreshAccessTokenInput!) {\n  refreshAccessToken(refreshAccessTokenInput: $input) {\n    accessToken\n    tokenType\n    refreshToken\n    expiresIn\n  }\n}"): typeof import('./graphql').RefreshAccessTokenDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation UpdateUserEmail($input: UpdateUserEmailInput!) {\n  updateUserEmail(updateUserEmailInput: $input)\n}"): typeof import('./graphql').UpdateUserEmailDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation UpdateUserLocalization($input: UpdateUserLocalizationInput!) {\n  updateUserLocalization(updateUserLocalizationInput: $input)\n}"): typeof import('./graphql').UpdateUserLocalizationDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation UpdateUserPassword($input: UpdateUserPasswordInput!) {\n  updateUserPassword(updateUserPasswordInput: $input)\n}"): typeof import('./graphql').UpdateUserPasswordDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation UpdateUserSignalAppIdentifier($input: UpdateUserSignalAppIdentifierInput!) {\n  updateUserSignalAppIdentifier(updateUserSignalAppIdentifierInput: $input)\n}"): typeof import('./graphql').UpdateUserSignalAppIdentifierDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation UpdateUserTimezone($input: UpdateUserTimezoneInput!) {\n  updateUserTimezone(updateUserTimezoneInput: $input)\n}"): typeof import('./graphql').UpdateUserTimezoneDocument;
/**
 * The graphql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function graphql(source: "mutation UpdateUser($input: UpdateUserInput!) {\n  updateUser(updateUserInput: $input)\n}"): typeof import('./graphql').UpdateUserDocument;


export function graphql(source: string) {
  return (documents as any)[source] ?? {};
}
