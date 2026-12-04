import type { TMeQuery } from "@panteon/web/generated/graphql";

export interface IAccountHeadingProps {
  profile: TMeQuery["me"];
}
