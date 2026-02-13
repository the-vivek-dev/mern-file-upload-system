import { z } from "zod";

export const userSchema = z.object({
  userName: z
    .string()
    .trim()
    .min(3, "Minimum 3 character required! b")
    .max(20, "Maximum 20 character allowed! b")
    .regex(
      /^[a-zA-Z]+( [a-zA-Z]+)*$/,
      "Only letters and single space allowed! b",
    )
    .transform((val) => val.toLowerCase()),
});
