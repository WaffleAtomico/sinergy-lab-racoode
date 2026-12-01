import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect, vi, beforeEach } from 'vitest';

const pushMock = vi.fn();
const useAuthMock = vi.fn();

vi.mock('next/link', () => ({
  default: ({
    href,
    className,
    children,
  }: {
    href: string;
    className?: string;
    children: React.ReactNode;
  }) => React.createElement('a', { href, className }, children),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock }),
}));

vi.mock('../src/context/AuthContext', () => ({
  useAuth: () => useAuthMock(),
}));

import { Button } from '../src/components/Button';
import { StatusBadge } from '../src/components/StatusBadge';
import { ProjectCard } from '../src/components/ProjectCard';
import { VacancyCard } from '../src/components/VacancyCard';
import { Navbar } from '../src/components/Navbar';

const el = <P extends object>(
  component: React.ComponentType<P>,
  props: Omit<P, 'children'> | null,
  ...children: React.ReactNode[]
) => React.createElement(component, props as P, ...children);

type AnyElement = React.ReactElement<{
  children?: React.ReactNode;
  title?: string;
  onClick?: () => unknown;
}>;

function findElement(
  node: React.ReactNode,
  predicate: (el: AnyElement) => boolean
): AnyElement | null {
  if (!React.isValidElement(node)) return null;
  const item = node as AnyElement;
  if (predicate(item)) return item;
  const children = React.Children.toArray(item.props?.children);
  for (const child of children) {
    const found = findElement(child, predicate);
    if (found) return found;
  }
  return null;
}

describe('Frontend UI Components', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Button', () => {
    it('renderiza como <button> con variantes, tamaños y fullWidth', () => {
      const defaultHtml = renderToStaticMarkup(el(Button, null, 'Guardar'));
      expect(defaultHtml).toContain('<button');
      expect(defaultHtml).toContain('bg-purple-600');
      expect(defaultHtml).toContain('Guardar');

      const customHtml = renderToStaticMarkup(
        el(
          Button,
          {
            variant: 'danger',
            size: 'lg',
            fullWidth: true,
            className: 'extra-cls',
          },
          'Eliminar'
        )
      );
      expect(customHtml).toContain('w-full');
      expect(customHtml).toContain('extra-cls');
      expect(customHtml).toContain('Eliminar');

      const ghostHtml = renderToStaticMarkup(
        el(Button, { variant: 'ghost', size: 'sm' }, 'Cancelar')
      );
      expect(ghostHtml).toContain('bg-transparent');
    });

    it('renderiza como enlace <a> cuando recibe href', () => {
      const html = renderToStaticMarkup(
        el(Button, { href: '/proyectos', variant: 'secondary' }, 'Ver proyectos')
      );
      expect(html).toContain('<a href="/proyectos"');
      expect(html).toContain('Ver proyectos');
    });
  });

  describe('StatusBadge', () => {
    it('aplica estilos según el estado conocido y fallback para desconocidos', () => {
      const openHtml = renderToStaticMarkup(
        el(StatusBadge, { status: 'ABIERTA' })
      );
      expect(openHtml).toContain('bg-emerald-500/20');
      expect(openHtml).toContain('ABIERTA');

      const pendingHtml = renderToStaticMarkup(
        el(StatusBadge, {
          status: 'pendiente',
          className: 'custom-badge',
        })
      );
      expect(pendingHtml).toContain('bg-amber-500/20');
      expect(pendingHtml).toContain('custom-badge');

      const unknownHtml = renderToStaticMarkup(
        el(StatusBadge, { status: 'OTRO_ESTADO' })
      );
      expect(unknownHtml).toContain('bg-purple-500/20');
      expect(unknownHtml).toContain('OTRO_ESTADO');
    });
  });

  describe('ProjectCard', () => {
    it('renderiza proyecto con líder y 1 vacante en singular', () => {
      const html = renderToStaticMarkup(
        el(ProjectCard, {
          id: 10,
          titulo: 'Plataforma IoT',
          descripcion: 'Sensores en campus',
          estado: 'RECLUTANDO',
          tags: ['React', 'IoT'],
          vacantes: 1,
          lider: 'Sofía Pérez',
        })
      );
      expect(html).toContain('Plataforma IoT');
      expect(html).toContain('1 vacante');
      expect(html).toContain('Sofía Pérez');
      expect(html).toContain('React');
      expect(html).toContain('/proyectos/10');
    });

    it('renderiza proyecto sin líder y múltiples vacantes en plural', () => {
      const html = renderToStaticMarkup(
        el(ProjectCard, {
          id: 'abc',
          titulo: 'App Salud',
          descripcion: 'Seguimiento médico',
          estado: 'EN DESARROLLO',
          tags: ['Next.js'],
          vacantes: 4,
        })
      );
      expect(html).toContain('4 vacantes');
      expect(html).toContain('/proyectos/abc');
    });
  });

  describe('VacancyCard', () => {
    it('renderiza enlace por defecto cuando no hay onPostular', () => {
      const html = renderToStaticMarkup(
        el(VacancyCard, {
          id: 5,
          rol: 'Frontend Developer',
          proyecto: 'Synergy Lab',
          lider: 'Carlos Ruiz',
          area: 'Ingeniería',
          modalidad: 'Híbrido',
          dedicacion: '10 hrs/sem',
          descripcion: 'Desarrollo UI',
          requisitos: ['TypeScript', 'Tailwind'],
        })
      );
      expect(html).toContain('Frontend Developer');
      expect(html).toContain('/vacantes/5#postular');
      expect(html).toContain('TypeScript');
    });

    it('ejecuta onPostular al hacer clic en Postularme', () => {
      const onPostular = vi.fn();
      const props = {
        id: 7,
        rol: 'Backend Developer',
        proyecto: 'Synergy Lab',
        lider: 'Laura Gómez',
        area: 'Sistemas',
        modalidad: 'Remoto',
        dedicacion: '15 hrs/sem',
        descripcion: 'APIs REST',
        requisitos: ['Node.js'],
        estado: 'CERRADA',
        onPostular,
      };

      const html = renderToStaticMarkup(el(VacancyCard, props));
      expect(html).toContain('CERRADA');

      const tree = VacancyCard(props);
      const postularBtn = findElement(
        tree,
        (item) => item.type === Button && item.props.children === 'Postularme'
      );
      expect(postularBtn).not.toBeNull();
      postularBtn?.props.onClick?.();
      expect(onPostular).toHaveBeenCalledWith(7);
    });
  });

  describe('Navbar', () => {
    it('muestra botones de autenticación cuando no hay sesión', () => {
      useAuthMock.mockReturnValue({ user: null, logout: vi.fn() });
      const html = renderToStaticMarkup(el(Navbar, null));
      expect(html).toContain('Iniciar Sesión');
      expect(html).toContain('Crear Cuenta');
      expect(html).not.toContain('Mis Proyectos');
      expect(html).not.toContain('/admin');
    });

    it('muestra enlaces de estudiante y ejecuta logout', async () => {
      const logoutMock = vi.fn().mockResolvedValue(undefined);
      useAuthMock.mockReturnValue({
        user: {
          id: 'u1',
          email: 'estudiante@iteso.mx',
          full_name: 'Andrea Morales',
          career_id: 1,
          semester: 5,
          role: 'student',
          show_project_history: true,
        },
        logout: logoutMock,
      });

      const html = renderToStaticMarkup(el(Navbar, null));
      expect(html).toContain('Mis Proyectos');
      expect(html).toContain('+ Proponer');
      expect(html).not.toContain('/admin');

      const tree = Navbar();
      const logoutBtn = findElement(
        tree,
        (item) => item.type === 'button' && item.props.title === 'Cerrar sesión'
      );
      expect(logoutBtn).not.toBeNull();
      await logoutBtn?.props.onClick?.();
      expect(logoutMock).toHaveBeenCalledOnce();
      expect(pushMock).toHaveBeenCalledWith('/login');
    });

    it('muestra enlace Admin cuando el rol es admin', () => {
      useAuthMock.mockReturnValue({
        user: {
          id: 'u2',
          email: 'admin@iteso.mx',
          full_name: 'Coord RACOODE',
          career_id: 1,
          semester: 8,
          role: 'admin',
          show_project_history: true,
        },
        logout: vi.fn(),
      });

      const html = renderToStaticMarkup(el(Navbar, null));
      expect(html).toContain('/admin');
      expect(html).toContain('Admin');
    });
  });
});