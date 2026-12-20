import { authenticate } from "@/lib/auth/authenticate";

export const POST = (request: Request) => authenticate(request, "/auth/register");