import z from "zod";

export const registerSchema = z
  .object({
    email: z
      .email("Invalid email address")
      .nonoptional("email must be provided"),
    password: z
      .string()
      .regex(
        /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).*$/,
        "Password must contain at least one uppercase letter, one number, and one symbol",
      )
      .min(8, "Password must be at least 8 characters long")
      .max(15, "Password must be no more than 15 characters long"),
    confirmPassword: z
      .string()
      .regex(
        /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).*$/,
        "Password must contain at least one uppercase letter, one number, and one symbol",
      )
      .min(8, "Password must be at least 8 characters long")
      .max(15, "Password must be no more than 15 characters long"),
    role: z.enum(["user", "admin"], {
      error: "Role must be either user or admin",
    }),
  })
  .refine((val) => val.password === val.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

//loginSchema
export const loginSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().nonempty("Password must be provided"),
});


const newPasswordRule = z
  .string()
  .regex(
    /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).*$/,
    "Password must contain at least one uppercase letter, one number, and one symbol",
  )
  .min(8, "Password must be at least 8 characters long")
  .max(15, "Password must be no more than 15 characters long");

export const forgetPasswordSchema = z.object({
  email: z.email("Invalid email address"),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "token must be provided"),
    newPassword: newPasswordRule,
    confirmPassword: z.string().min(1, "confirm password must be provided"),
  })
  .refine((val) => val.newPassword === val.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });


