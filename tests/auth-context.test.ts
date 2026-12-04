import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

let effectRunner: ((fn: React.EffectCallback) => void) | null = null;
let stateOverride: (() => [unknown, (v: unknown) => void]) | null = null;

const mocks = vi.hoisted(() => {
  const eqMock = vi.fn();
  const updateMock = vi.fn<(...args: unknown[]) => { eq: typeof eqMock }>(
    () => ({ eq: eqMock })
  );
  const fromMock = vi.fn<
    (...args: unknown[]) => { update: typeof updateMock }
  >(() => ({ update: updateMock }));

  const supabaseClientMock = {
    auth: {
      getSession: vi.fn(),
      onAuthStateChange: vi.fn(),
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
    },
    from: fromMock,
  };

  return {
    getSessionMock: supabaseClientMock.auth.getSession,
    onAuthStateChangeMock: supabaseClientMock.auth.onAuthStateChange,
    signInWithPasswordMock: supabaseClientMock.auth.signInWithPassword,
    signUpMock: supabaseClientMock.auth.signUp,
    signOutMock: supabaseClientMock.auth.signOut,
    eqMock,
    updateMock,
    fromMock,
    supabaseClientMock,
  };
});

vi.mock('react', async () => {
  const actual = await vi.importActual<typeof import('react')>('react');
  const wrappedUseEffect: typeof actual.useEffect = (fn, deps) => {
    if (effectRunner) {
      effectRunner(fn);
      return;
    }
    return actual.useEffect(fn, deps);
  };
  const wrappedUseState = ((initial: unknown) => {
    if (stateOverride) {
      const res = stateOverride();
      stateOverride = null;
      return res;
    }
    return actual.useState(initial as never);
  }) as typeof actual.useState;

  return {
    ...actual,
    default: {
      ...actual,
      useEffect: wrappedUseEffect,
      useState: wrappedUseState,
    },
    useEffect: wrappedUseEffect,
    useState: wrappedUseState,
  };
});

vi.mock('../src/lib/supabase/client', () => ({
  createClient: () => mocks.supabaseClientMock,
}));

vi.mock('../src/lib/supabase', () => ({
  db: mocks.supabaseClientMock,
}));

import { AuthProvider, useAuth } from '../src/context/AuthContext';

const el = <P extends object>(
  component: React.ComponentType<P>,
  props: Omit<P, 'children'> | null,
  ...children: React.ReactNode[]
) => React.createElement(component, props as P, ...children);

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    effectRunner = null;
    stateOverride = null;
    mocks.getSessionMock.mockResolvedValue({ data: { session: null } });
    mocks.onAuthStateChangeMock.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } },
    });
  });

  afterEach(() => {
    effectRunner = null;
    stateOverride = null;
    vi.restoreAllMocks();
  });

  it('lanza error si useAuth se usa fuera de AuthProvider', () => {
    function InvalidConsumer() {
      useAuth();
      return null;
    }
    expect(() => renderToStaticMarkup(el(InvalidConsumer, null))).toThrow(
      'useAuth debe usarse dentro de un AuthProvider'
    );
  });

  it('maneja sesión inicial, cambios de auth, login, register y logout', async () => {
    const cleanups: Array<() => void> = [];
    effectRunner = (fn) => {
      const cleanup = fn();
      if (typeof cleanup === 'function') cleanups.push(cleanup);
    };

    let authStateCb:
      | ((event: string, session: unknown) => Promise<void>)
      | undefined;
    const unsubscribeMock = vi.fn();
    mocks.onAuthStateChangeMock.mockImplementation((cb) => {
      authStateCb = cb;
      return { data: { subscription: { unsubscribe: unsubscribeMock } } };
    });

    mocks.getSessionMock.mockResolvedValue({
      data: {
        session: {
          access_token: 'token-init',
          user: { id: 'user-1', email: 'ana@iteso.mx' },
        },
      },
    });

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          id: 'user-1',
          full_name: 'Ana López',
          career_id: 2,
          semester: 6,
          role: 'admin',
          show_project_history: true,
        }),
      })
      .mockResolvedValueOnce({
        ok: false,
      });
    vi.stubGlobal('fetch', fetchMock);

    let captured!: ReturnType<typeof useAuth>;
    function Consumer() {
      captured = useAuth();
      return React.createElement('div', null, 'ok');
    }

    renderToStaticMarkup(el(AuthProvider, null, el(Consumer, null)));

    await Promise.resolve();
    await Promise.resolve();

    // Cambio de estado de autenticación (SIGNED_IN con fallback y SIGNED_OUT)
    await authStateCb?.('SIGNED_IN', {
      access_token: 'token-2',
      user: { id: 'user-2', email: 'luis@iteso.mx' },
    });
    await authStateCb?.('SIGNED_OUT', null);

    // updateProfile sin sesión activa
    const noSessionUpdate = await captured.updateProfile({ full_name: 'Test' });
    expect(noSessionUpdate).toEqual({
      ok: false,
      error: 'No hay sesión activa.',
    });

    // login fallido
    mocks.signInWithPasswordMock.mockResolvedValueOnce({
      data: { user: null, session: null },
      error: { message: 'Credenciales inválidas' },
    });
    const failedLogin = await captured.login('bad@iteso.mx', '123');
    expect(failedLogin).toEqual({
      ok: false,
      error: 'Credenciales inválidas',
    });

    // login exitoso
    mocks.signInWithPasswordMock.mockResolvedValueOnce({
      data: {
        user: { id: 'user-1', email: 'ana@iteso.mx' },
        session: { access_token: 'tok-login' },
      },
      error: null,
    });
    fetchMock.mockReset();
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        id: 'user-1',
        full_name: 'Ana López',
        career_id: 2,
        semester: 6,
        role: 'student',
        show_project_history: true,
      }),
    });
    const okLogin = await captured.login('ana@iteso.mx', 'secret');
    expect(okLogin).toEqual({ ok: true, role: 'student' });

    // register fallido en Auth
    mocks.signUpMock.mockResolvedValueOnce({
      data: { user: null, session: null },
      error: { message: 'Correo ya registrado' },
    });
    const failedReg = await captured.register({
      email: 'ana@iteso.mx',
      password: '123',
      full_name: 'Ana',
      career_id: 1,
      semester: 3,
    });
    expect(failedReg).toEqual({ ok: false, error: 'Correo ya registrado' });

    // register fallido al crear perfil en API
    mocks.signUpMock.mockResolvedValueOnce({
      data: { user: { id: 'user-3' }, session: { access_token: 'tok-3' } },
      error: null,
    });
    fetchMock.mockReset();
    fetchMock.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ message: 'Error al crear perfil' }),
    });
    const failedProfileReg = await captured.register({
      email: 'nuevo@iteso.mx',
      password: '123',
      full_name: 'Nuevo',
      career_id: 1,
      semester: 2,
    });
    expect(failedProfileReg).toEqual({
      ok: false,
      error: 'Error al crear perfil',
    });

    // register exitoso + catch si falla GET /api/profiles
    mocks.signUpMock.mockResolvedValueOnce({
      data: {
        user: { id: 'user-4' },
        session: { access_token: 'tok-reg' },
      },
      error: null,
    });
    fetchMock.mockReset();
    fetchMock
      .mockResolvedValueOnce({ ok: true })
      .mockRejectedValueOnce(new Error('Network error'));
    const okReg = await captured.register({
      email: 'exito@iteso.mx',
      password: '123',
      full_name: 'Éxito',
      career_id: 1,
      semester: 4,
    });
    expect(okReg).toEqual({ ok: true });

    // logout y cleanup
    await captured.logout();
    expect(mocks.signOutMock).toHaveBeenCalledOnce();

    cleanups.forEach((fn) => fn());
    expect(unsubscribeMock).toHaveBeenCalledOnce();
  });

  it('actualiza perfil en Supabase cuando existe usuario activo', async () => {
    const activeUser = {
      id: 'user-99',
      email: 'activo@iteso.mx',
      full_name: 'Usuario Activo',
      career_id: 1,
      semester: 5,
      role: 'student' as const,
      show_project_history: true,
    };

    stateOverride = () => [activeUser, vi.fn()];

    let captured!: ReturnType<typeof useAuth>;
    function Consumer() {
      captured = useAuth();
      return null;
    }

    renderToStaticMarkup(el(AuthProvider, null, el(Consumer, null)));

    mocks.eqMock.mockResolvedValueOnce({ error: { message: 'Error BD' } });
    const errRes = await captured.updateProfile({ semester: 6 });
    expect(errRes).toEqual({ ok: false, error: 'Error BD' });

    mocks.eqMock.mockResolvedValueOnce({ error: null });
    const okRes = await captured.updateProfile({
      semester: 6,
      email: 'ignorado@iteso.mx',
    });
    expect(okRes).toEqual({ ok: true });
  });

  it('cubre errores de getSession, registro sin token y fallback de mensaje', async () => {
    const cleanups: Array<() => void> = [];
    effectRunner = (fn) => {
      const cleanup = fn();
      if (typeof cleanup === 'function') cleanups.push(cleanup);
    };

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.getSessionMock.mockRejectedValueOnce(new Error('Fallo getSession'));

    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    let captured!: ReturnType<typeof useAuth>;
    function Consumer() {
      captured = useAuth();
      return null;
    }

    renderToStaticMarkup(el(AuthProvider, null, el(Consumer, null)));
    await Promise.resolve();
    await Promise.resolve();

    // 1. register sin token de sesión (confirmación de correo pendiente)
    mocks.signUpMock.mockResolvedValueOnce({
      data: { user: { id: 'user-no-tok' }, session: null },
      error: null,
    });
    const noTokenReg = await captured.register({
      email: 'pendiente@iteso.mx',
      password: '123',
      full_name: 'Pendiente',
      career_id: 1,
      semester: 2,
    });
    expect(noTokenReg.ok).toBe(false);
    expect(noTokenReg.error).toContain('Confirm email');

    // 2. register con fallo en API sin campo "message" (usa fallback)
    mocks.signUpMock.mockResolvedValueOnce({
      data: { user: { id: 'user-err' }, session: { access_token: 'tok-err' } },
      error: null,
    });
    fetchMock.mockResolvedValueOnce({
      ok: false,
      json: async () => ({}),
    });
    const fallbackErrReg = await captured.register({
      email: 'err@iteso.mx',
      password: '123',
      full_name: 'Error',
      career_id: 1,
      semester: 2,
    });
    expect(fallbackErrReg).toEqual({
      ok: false,
      error:
        'Cuenta creada en Auth, pero falló al guardar el perfil en la base de datos.',
    });

    consoleSpy.mockRestore();
    cleanups.forEach((fn) => fn());
  });
});
