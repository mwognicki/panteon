import { AccountView } from "@panteon/web/components/account/AccountView";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/account")({ component: AccountView });
