import { act, renderHook } from '@testing-library/react';
import { navigate } from './navigate';
import { useRoute } from './useRoute';

const goTo = (path: string) => window.history.replaceState(null, '', path);

describe('enrutamiento (contracts/ui-register.md § Rutas)', () => {
  beforeEach(() => goTo('/'));

  it.each([['/login'], ['/registro']])('US3/AC1: useRoute devuelve %s según la URL', (path) => {
    goTo(path);
    const { result } = renderHook(() => useRoute());
    expect(result.current).toBe(path);
  });

  it('US3/AC2: navigate añade una entrada al historial y actualiza la ruta', () => {
    goTo('/login');
    const before = window.history.length;
    const { result } = renderHook(() => useRoute());

    act(() => navigate('/registro'));

    expect(window.location.pathname).toBe('/registro');
    expect(window.history.length).toBe(before + 1);
    expect(result.current).toBe('/registro');
  });

  it('navigate con replace no añade entrada al historial', () => {
    goTo('/login');
    const before = window.history.length;
    const { result } = renderHook(() => useRoute());

    act(() => navigate('/registro', { replace: true }));

    expect(window.history.length).toBe(before);
    expect(result.current).toBe('/registro');
  });

  it.each([['/'], ['/no-existe'], ['/registro/extra']])(
    'Edge: la ruta %s se reemplaza por /login sin añadir historial',
    (path) => {
      goTo(path);
      const before = window.history.length;

      const { result } = renderHook(() => useRoute());

      expect(result.current).toBe('/login');
      expect(window.location.pathname).toBe('/login');
      expect(window.history.length).toBe(before);
    },
  );

  it('Edge: popstate (atrás/adelante) actualiza la ruta', () => {
    goTo('/login');
    const { result } = renderHook(() => useRoute());

    act(() => {
      goTo('/registro');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });

    expect(result.current).toBe('/registro');
  });
});
