import { logout } from "@panteon/web/server/lib/authentication";
import { defineHandler } from "nitro/h3";

export default defineHandler(logout);
