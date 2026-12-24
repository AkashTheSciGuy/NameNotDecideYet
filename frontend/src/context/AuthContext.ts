import { createContext } from 'react'

import type {
  User,
  LoginCredentials,
  RegisterCredentials,
} from '../types/auth'

export interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (data: LoginCredentials) => Promise<void>
  register: (data: RegisterCredentials) => Promise<User>
  logout: () => void
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
)
