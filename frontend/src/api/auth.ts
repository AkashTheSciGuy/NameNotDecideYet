import api from './client'

import type {
  User,
  LoginCredentials,
  RegisterCredentials,
  TokenResponse,
} from '../types/auth'

export const authApi = {
  async register(data: RegisterCredentials): Promise<User> {
    const response = await api.post<User>('/auth/register', data)
    return response.data
  },

  async login(data: LoginCredentials): Promise<TokenResponse> {
    const response = await api.post<TokenResponse>('/auth/login', data)
    return response.data
  },

  async me(): Promise<User> {
    const response = await api.get<User>('/auth/me')
    return response.data
  },
}
