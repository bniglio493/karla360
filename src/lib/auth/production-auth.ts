// ============================================
// SISTEMA DE AUTENTICAÇÃO PARA PRODUÇÃO
// Sistema: Fokus360
// Autenticação robusta com JWT e refresh tokens
// ============================================

import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { createServiceClient } from '@/lib/supabase/server';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-super-secret-refresh-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m';
const REFRESH_TOKEN_EXPIRES_IN = process.env.REFRESH_TOKEN_EXPIRES_IN || '7d';

export interface User {
  id: string;
  email: string;
  name: string;
  organization_id: string;
  role: 'admin' | 'user' | 'agent';
  is_active: boolean;
  last_login?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  organization_id?: string;
  role?: 'user' | 'agent';
}

export class ProductionAuthService {
  private supabase = createServiceClient();

  /**
   * Autentica usuário com email e senha
   */
  async login(credentials: LoginCredentials): Promise<{ user: User; tokens: AuthTokens } | null> {
    try {
      const { email, password } = credentials;

      // Buscar usuário no banco
      const { data: userData, error: userError } = await this.supabase
        .from('users')
        .select('*')
        .eq('email', email.toLowerCase())
        .eq('is_active', true)
        .single();

      if (userError || !userData) {
        console.error('❌ [Auth] Usuário não encontrado:', email);
        return null;
      }

      // Verificar senha
      const isValidPassword = await bcrypt.compare(password, userData.password_hash);
      if (!isValidPassword) {
        console.error('❌ [Auth] Senha inválida para:', email);
        return null;
      }

      // Atualizar último login
      await this.supabase
        .from('users')
        .update({ last_login: new Date().toISOString() })
        .eq('id', userData.id);

      // Gerar tokens
      const tokens = await this.generateTokens(userData);

      // Log de auditoria
      await this.logAuthEvent('login', userData.id, {
        email: userData.email,
        ip: 'unknown', // Em produção, pegar do request
        user_agent: 'unknown'
      });

      const user: User = {
        id: userData.id,
        email: userData.email,
        name: userData.name,
        organization_id: userData.organization_id,
        role: userData.role,
        is_active: userData.is_active,
        last_login: new Date(userData.last_login),
        created_at: new Date(userData.created_at),
        updated_at: new Date(userData.updated_at)
      };

      return { user, tokens };
    } catch (error) {
      console.error('❌ [Auth] Erro no login:', error);
      return null;
    }
  }

  /**
   * Registra novo usuário
   */
  async register(data: RegisterData): Promise<{ user: User; tokens: AuthTokens } | null> {
    try {
      const { email, password, name, organization_id, role = 'user' } = data;

      // Verificar se usuário já existe
      const { data: existingUser } = await this.supabase
        .from('users')
        .select('id')
        .eq('email', email.toLowerCase())
        .single();

      if (existingUser) {
        throw new Error('Usuário já existe');
      }

      // Hash da senha
      const passwordHash = await bcrypt.hash(password, 12);

      // Criar usuário
      const { data: newUser, error: createError } = await this.supabase
        .from('users')
        .insert({
          email: email.toLowerCase(),
          password_hash: passwordHash,
          name,
          organization_id: organization_id || null,
          role,
          is_active: true
        })
        .select()
        .single();

      if (createError) {
        throw createError;
      }

      // Gerar tokens
      const tokens = await this.generateTokens(newUser);

      // Log de auditoria
      await this.logAuthEvent('register', newUser.id, {
        email: newUser.email,
        role: newUser.role
      });

      const user: User = {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        organization_id: newUser.organization_id,
        role: newUser.role,
        is_active: newUser.is_active,
        created_at: new Date(newUser.created_at),
        updated_at: new Date(newUser.updated_at)
      };

      return { user, tokens };
    } catch (error) {
      console.error('❌ [Auth] Erro no registro:', error);
      return null;
    }
  }

  /**
   * Renova access token usando refresh token
   */
  async refreshToken(refreshToken: string): Promise<AuthTokens | null> {
    try {
      const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as any;
      
      // Verificar se refresh token existe no banco
      const { data: tokenData, error } = await this.supabase
        .from('refresh_tokens')
        .select('user_id, is_revoked')
        .eq('token', refreshToken)
        .eq('is_revoked', false)
        .single();

      if (error || !tokenData) {
        return null;
      }

      // Buscar usuário
      const { data: userData, error: userError } = await this.supabase
        .from('users')
        .select('*')
        .eq('id', tokenData.user_id)
        .eq('is_active', true)
        .single();

      if (userError || !userData) {
        return null;
      }

      // Gerar novos tokens
      const tokens = await this.generateTokens(userData);

      // Revogar refresh token antigo
      await this.supabase
        .from('refresh_tokens')
        .update({ is_revoked: true })
        .eq('token', refreshToken);

      return tokens;
    } catch (error) {
      console.error('❌ [Auth] Erro ao renovar token:', error);
      return null;
    }
  }

  /**
   * Valida access token
   */
  async validateToken(token: string): Promise<User | null> {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      
      // Buscar usuário
      const { data: userData, error } = await this.supabase
        .from('users')
        .select('*')
        .eq('id', decoded.userId)
        .eq('is_active', true)
        .single();

      if (error || !userData) {
        return null;
      }

      const user: User = {
        id: userData.id,
        email: userData.email,
        name: userData.name,
        organization_id: userData.organization_id,
        role: userData.role,
        is_active: userData.is_active,
        last_login: userData.last_login ? new Date(userData.last_login) : undefined,
        created_at: new Date(userData.created_at),
        updated_at: new Date(userData.updated_at)
      };

      return user;
    } catch (error) {
      console.error('❌ [Auth] Token inválido:', error);
      return null;
    }
  }

  /**
   * Logout - revoga todos os tokens do usuário
   */
  async logout(userId: string, refreshToken?: string): Promise<void> {
    try {
      if (refreshToken) {
        // Revogar refresh token específico
        await this.supabase
          .from('refresh_tokens')
          .update({ is_revoked: true })
          .eq('token', refreshToken);
      } else {
        // Revogar todos os refresh tokens do usuário
        await this.supabase
          .from('refresh_tokens')
          .update({ is_revoked: true })
          .eq('user_id', userId);
      }

      // Log de auditoria
      await this.logAuthEvent('logout', userId);
    } catch (error) {
      console.error('❌ [Auth] Erro no logout:', error);
    }
  }

  /**
   * Gera access token e refresh token
   */
  private async generateTokens(userData: any): Promise<AuthTokens> {
    const payload = {
      userId: userData.id,
      email: userData.email,
      organizationId: userData.organization_id,
      role: userData.role
    };

    const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRES_IN });

    // Salvar refresh token no banco
    await this.supabase
      .from('refresh_tokens')
      .insert({
        user_id: userData.id,
        token: refreshToken,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 dias
      });

    return {
      accessToken,
      refreshToken,
      expiresIn: 15 * 60 * 1000 // 15 minutos em ms
    };
  }

  /**
   * Log de eventos de autenticação
   */
  private async logAuthEvent(event: string, userId: string, metadata?: any): Promise<void> {
    try {
      await this.supabase
        .from('audit_logs')
        .insert({
          user_id: userId,
          event_type: 'auth',
          event_name: event,
          metadata: metadata || {},
          ip_address: metadata?.ip || 'unknown',
          user_agent: metadata?.user_agent || 'unknown'
        });
    } catch (error) {
      console.error('❌ [Auth] Erro ao salvar log de auditoria:', error);
    }
  }
}

// Singleton
export const productionAuthService = new ProductionAuthService();
