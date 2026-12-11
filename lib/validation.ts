import { z } from "zod";

export const formSchema = z.object({
  title: z.string().trim().min(3).max(100),
  description: z.string().trim().min(20).max(500),
  category: z.string().trim().min(3).max(20),
  link: z
    .string()
    .trim()
    .max(2048)
    .url()
    .refine((url) => {
      try {
        const protocol = new URL(url).protocol;
        return protocol === "http:" || protocol === "https:";
      } catch {
        return false;
      }
    }, "Image URL must use HTTP or HTTPS"),
  pitch: z.string().trim().min(10).max(5000),
});

export type FormFieldName = keyof z.infer<typeof formSchema>;
export type FormFieldErrors = Partial<Record<FormFieldName, string>>;
export type PitchActionState = {
  error: string;
  status: "INITIAL" | "ERROR" | "SUCCESS";
  _id?: string;
  fieldErrors?: FormFieldErrors;
};
