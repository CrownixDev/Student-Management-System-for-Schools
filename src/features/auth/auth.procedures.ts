import {
  usernamePasswordRequiredError,
  usernameTakenError,
  accountDeactivatedError,
  invalidCredentialsError,
  invalidRefreshTokenError,
  refreshTokenExpiredError,
  somethingWendWrongError,
} from "./auth.errors";
import { authSchema } from "./auth.schema";
import { clearAuthCookies, setAuthCookies } from "@/lib/auth/cookies";
import { REFRESH_TOKEN_COOKIE } from "@/lib/auth/constants";
import { publicProcedure } from "@/lib/orpc/base";
import { authService } from ".";
import { cookies } from "next/headers";

const authProcedure = publicProcedure.errors({
  [usernamePasswordRequiredError.code]: usernamePasswordRequiredError,
  [usernameTakenError.code]: usernameTakenError,
  [accountDeactivatedError.code]: accountDeactivatedError,
  [invalidCredentialsError.code]: invalidCredentialsError,
  [invalidRefreshTokenError.code]: invalidRefreshTokenError,
  [refreshTokenExpiredError.code]: refreshTokenExpiredError,
  [somethingWendWrongError.code]: somethingWendWrongError,
});

export const authProcedures = {
  isFirst: authProcedure.handler(() => {
    return authService.isFirstUser();
  }),

  login: authProcedure.input(authSchema).handler(async ({ input }) => {
    const { accessToken, refreshToken, active } = await authService.login({
      username: input.username,
      password: input.password,
    });

    if (!active) {
      throw new accountDeactivatedError();
    }

    if (!refreshToken || !accessToken) {
      throw new somethingWendWrongError();
    }

    await setAuthCookies({ accessToken, refreshToken });
  }),

  register: authProcedure.input(authSchema).handler(async ({ input }) => {
    const { accessToken, refreshToken, active } = await authService.register({
      username: input.username,
      password: input.password,
    });

    if (!refreshToken || !accessToken) {
      if (!active) {
        throw new accountDeactivatedError();
      }
      throw new somethingWendWrongError();
    }

    await setAuthCookies({ accessToken, refreshToken });
  }),

  logout: authProcedure.handler(async () => {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;

    if (refreshToken) {
      await authService.logOut(refreshToken);
    }

    await clearAuthCookies();
  }),
};
