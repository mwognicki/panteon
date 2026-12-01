import { UserObjectResolver } from "@panteon/gateway/app/users/graphql/resolvers/user-object.resolver";
import { UsersResolver } from "@panteon/gateway/app/users/graphql/resolvers/users.resolver";

export const UsersResolvers = [UsersResolver, UserObjectResolver];
