import { api } from "./api";

export async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const { url } = await api.upload<{ url: string }>("/upload", form);
  return url;
}
