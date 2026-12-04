import Link from "@docusaurus/Link";
import clsx from "clsx";
import type { ReactNode } from "react";
import { LuGithub } from "react-icons/lu";

interface IGitHubNavbarItemProps {
  href: string;
  mobile?: boolean;
}

export default function GitHubNavbarItem({
  href,
  mobile = false,
}: IGitHubNavbarItemProps): ReactNode {
  const link = (
    <Link
      aria-label="Panteon on GitHub"
      className={clsx(
        "navbar-github-link",
        mobile ? "menu__link" : "navbar__item navbar__link",
      )}
      href={href}
    >
      <LuGithub aria-hidden="true" size={24} />
    </Link>
  );

  return mobile ? <li className="menu__list-item">{link}</li> : link;
}
