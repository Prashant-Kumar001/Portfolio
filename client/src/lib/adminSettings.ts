import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import type { RemoteSettings } from "./settings";

export function useSaveSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: RemoteSettings) =>
      api
        .put<{ settings: RemoteSettings }>("/settings", payload)
        .then((d) => d.settings),
    onSuccess: (settings) => qc.setQueryData(["settings"], settings),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (v: { currentPassword: string; newPassword: string }) =>
      api.put("/account/password", v),
  });
}
