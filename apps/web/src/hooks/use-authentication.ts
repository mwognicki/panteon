import { loginWithPassword, logout } from "@panteon/web/lib/auth-actions";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";

export function useLogin() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: loginWithPassword,
    onSuccess: async () => {
      queryClient.clear();
      await router.navigate({ to: "/account", replace: true });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: logout,
    onSuccess: async () => {
      queryClient.clear();
      await router.navigate({ to: "/login", replace: true });
    },
  });
}
