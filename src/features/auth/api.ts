import { browserApi } from "@/lib/api/browser";
import type { SessionUser } from "@/lib/auth/types";
import type {
  ForgotPasswordValues,
  LoginValues,
  RegisterValues,
  ResetPasswordValues,
} from "./schemas";

export const authApi = {
  login: async (values: LoginValues) =>
    (await browserApi.post<SessionUser>("/auth/login", values)).data,

  register: async (values: RegisterValues) =>
    (
      await browserApi.post<SessionUser>("/auth/register", {
        firstName: values.firstName,
        lastName: values.lastName,
        phone: values.phone,
        email: values.email || undefined,
        role: values.role,
        password: values.password,
      })
    ).data,

  logout: () => browserApi.post("/auth/logout"),

  forgotPassword: (values: ForgotPasswordValues) =>
    browserApi.post("/auth/password/forgot", values),

  resetPassword: ({ email, code, password }: ResetPasswordValues) =>
    browserApi.post("/auth/password/reset", { email, code, password }),

  sendEmailCode: () => browserApi.post("/auth/email/send-code"),

  verifyEmail: (code: string) => browserApi.post("/auth/email/verify", { code }),
};
