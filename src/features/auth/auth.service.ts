import "server-only";

import { AuthRepository } from "./auth.repository";
import { ILoginData } from "./auth.types";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import {
  calculateRefreshTokenExpiry,
  generateRefreshToken,
  hashRefreshToken,
  isRefreshTokenExpired,
} from "@/lib/auth/refresh-token";
import { createAccessToken } from "@/lib/auth/jwt";
import { REFRESH_TOKEN_DAYS } from "@/lib/auth/constants";
import {
  invalidCredentialsError,
  invalidRefreshTokenError,
  refreshTokenExpiredError,
  usernamePasswordRequiredError,
  usernameTakenError,
} from "./auth.errors";

export class AuthService {
  constructor(private repository: AuthRepository) {}

  async isFirstUser(): Promise<boolean> {
    return this.repository.isFirstUser();
  }

  async register(data: ILoginData): Promise<{
    accessToken: string | null;
    refreshToken: string | null;
    active?: boolean;
  }> {
    const { username, password } = data;

    if (!username || !password) throw new usernamePasswordRequiredError();

    const isUsernameAvailable = await this.repository.isUsernameAvailable(username);
    if (!isUsernameAvailable) {
      throw new usernameTakenError();
    }

    const firstUser = await this.isFirstUser();

    const role = firstUser ? "admin" : "class_teacher";
    const passwordHash = await hashPassword(password);
    const accessToken = await createAccessToken({ username, role });
    const refreshToken = generateRefreshToken();
    const refreshTokenHash = hashRefreshToken(refreshToken);
    const refreshTokenExpiresAt = calculateRefreshTokenExpiry(REFRESH_TOKEN_DAYS);

    await this.repository.registerUser(
      {
        username,
        password: passwordHash,
        refreshToken: refreshTokenHash,
        refreshTokenExpiresAt,
      },
      role,
      firstUser,
    );

    if (firstUser) {
      return { accessToken, refreshToken };
    } else {
      return { accessToken: null, refreshToken: null, active: false };
    }
  }

  async login(data: ILoginData): Promise<{
    accessToken: string | null;
    refreshToken: string | null;
    active: boolean;
  }> {
    const { username, password } = data;

    if (!username || !password) throw new usernamePasswordRequiredError();

    const user = await this.repository.getUserForLogin(username);
    if (!user) throw new invalidCredentialsError();

    const isPasswordValid = await verifyPassword(password, user.passwordHash);
    if (!isPasswordValid) throw new invalidCredentialsError();

    if (!user.isActive) {
      return { accessToken: null, refreshToken: null, active: false };
    }

    const accessToken = await createAccessToken({ username, role: user.role });
    const refreshToken = generateRefreshToken();
    const refreshTokenHash = hashRefreshToken(refreshToken);
    const refreshTokenExpiresAt = calculateRefreshTokenExpiry(REFRESH_TOKEN_DAYS);

    await this.repository.updateUserByUsername(username, { refreshTokenHash, refreshTokenExpiresAt });
    return { accessToken, refreshToken, active: true };
  }

  async refreshSession(refreshToken: string): Promise<{
    accessToken: string | null;
    refreshToken: string | null;
    active: boolean;
  }> {
    if (!refreshToken) throw new refreshTokenExpiredError();

    const refreshTokenHash = hashRefreshToken(refreshToken);

    const user = await this.repository.getUserByRefreshToken(refreshTokenHash);

    if (!user || !user.refreshTokenExpiresAt) {
      throw new invalidRefreshTokenError();
    }

    if (!user.isActive) {
      return { accessToken: null, refreshToken: null, active: false };
    }

    const isExpired = isRefreshTokenExpired(user.refreshTokenExpiresAt);
    if (isExpired) {
      throw new invalidRefreshTokenError();
    }

    const newAccessToken = await createAccessToken({ username: user.username, role: user.role });
    const oldRefreshTokenHash = hashRefreshToken(refreshToken);

    const newRefreshToken = generateRefreshToken();
    const newRefreshTokenHash = hashRefreshToken(newRefreshToken);
    const newRefreshTokenExpiresAt = calculateRefreshTokenExpiry(REFRESH_TOKEN_DAYS);

    await this.repository.rotateRefreshToken(oldRefreshTokenHash, newRefreshTokenHash, newRefreshTokenExpiresAt);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
      active: true,
    };
  }

  async logOut(refreshToken: string) {
    if (!refreshToken) return;
    const refreshTokenHash = hashRefreshToken(refreshToken);
    await this.repository.deleteRefreshToken(refreshTokenHash);
  }

  async verifyPassword(username: string, password: string): Promise<{ valid: true }> {
    if (!username || !password) throw new usernamePasswordRequiredError();

    const user = await this.repository.getUserForLogin(username);
    if (!user) throw new invalidCredentialsError();

    const isPasswordValid = await verifyPassword(password, user.passwordHash);
    if (!isPasswordValid) throw new invalidCredentialsError();
    return { valid: true };
  }
}
