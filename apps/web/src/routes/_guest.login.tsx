import { LoginView } from "@panteon/web/components/login/LoginView";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_guest/login")({ component: LoginView });
