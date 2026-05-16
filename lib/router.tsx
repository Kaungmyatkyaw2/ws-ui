"use client";

import Link, { type LinkProps } from "next/link";
import {
  useParams as useNextParams,
  usePathname,
  useRouter,
  useSearchParams as useNextSearchParams,
} from "next/navigation";
import {
  type AnchorHTMLAttributes,
  type PropsWithChildren,
  useEffect,
  useMemo,
} from "react";

type NavigateOptions = {
  replace?: boolean;
};

type LinkLikeProps = PropsWithChildren<
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> &
    Omit<LinkProps, "href"> & {
      to: string;
    }
>;

type NavLinkProps = LinkLikeProps & {
  className?:
    | string
    | ((state: {
        isActive: boolean;
      }) => string);
};

type SearchParamsValue =
  | URLSearchParams
  | string
  | Record<string, string | number | boolean | null | undefined>;

export function useNavigate() {
  const router = useRouter();

  return (to: string, options?: NavigateOptions) => {
    if (options?.replace) {
      router.replace(to);
      return;
    }

    router.push(to);
  };
}

export function useParams<T extends Record<string, string>>() {
  return useNextParams<T>();
}

export function useLocation() {
  const pathname = usePathname();
  const searchParams = useNextSearchParams();
  const search = searchParams.toString();

  return {
    pathname,
    search: search ? `?${search}` : "",
    hash: "",
  };
}

export function useSearchParams() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useNextSearchParams();

  const params = useMemo(
    () => new URLSearchParams(searchParams.toString()),
    [searchParams],
  );

  const setSearchParams = (next: SearchParamsValue, options?: NavigateOptions) => {
    const updated =
      next instanceof URLSearchParams
        ? new URLSearchParams(next.toString())
        : typeof next === "string"
          ? new URLSearchParams(next)
          : new URLSearchParams(
              Object.entries(next).flatMap(([key, value]) =>
                value === null || value === undefined ? [] : [[key, String(value)]],
              ),
            );

    const query = updated.toString();
    const href = query ? `${pathname}?${query}` : pathname;

    if (options?.replace) {
      router.replace(href);
      return;
    }

    router.push(href);
  };

  return [params, setSearchParams] as const;
}

export function Navigate({
  to,
  replace,
}: {
  to: string;
  replace?: boolean;
}) {
  const router = useRouter();

  useEffect(() => {
    if (replace) {
      router.replace(to);
      return;
    }

    router.push(to);
  }, [replace, router, to]);

  return null;
}

export function NavLink({ className, to, ...props }: NavLinkProps) {
  const pathname = usePathname();
  const isActive = pathname === to || pathname.startsWith(`${to}/`);
  const resolvedClassName =
    typeof className === "function" ? className({ isActive }) : className;

  return <Link href={to} className={resolvedClassName} {...props} />;
}

export function RouterLink({ to, ...props }: LinkLikeProps) {
  return <Link href={to} {...props} />;
}

export { RouterLink as Link };
