import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useReducedMotion } from './useReducedMotion';
import { detectWebGLSupport } from '../utils/webgl';

interface VisualPrefsValue {
  osReducedMotion: boolean;
  userReducedEffects: boolean;
  reducedEffects: boolean;
  webglSupported: boolean;
  canUseWebGL: boolean;
  tabVisible: boolean;
  toggleReducedEffects: () => void;
}

const VisualPrefsContext = createContext<VisualPrefsValue | null>(null);
const STORAGE_KEY = 'bde_reduce_effects';

export function VisualPrefsProvider({ children }: { children: ReactNode }) {
  const osReducedMotion = useReducedMotion();
  const [webglSupported] = useState<boolean>(() => detectWebGLSupport());
  const [userReducedEffects, setUserReducedEffects] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [tabVisible, setTabVisible] = useState<boolean>(() =>
    typeof document === 'undefined' ? true : document.visibilityState !== 'hidden'
  );

  useEffect(() => {
    const onVisibilityChange = () => {
      setTabVisible(document.visibilityState !== 'hidden');
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  const toggleReducedEffects = useCallback(() => {
    setUserReducedEffects((prev) => {
      const next = !prev;
      try {
        window.sessionStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const reducedEffects = osReducedMotion || userReducedEffects;
  const canUseWebGL = webglSupported && !reducedEffects;

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset.reducedEffects = reducedEffects ? 'true' : 'false';
  }, [reducedEffects]);

  const value = useMemo<VisualPrefsValue>(
    () => ({
      osReducedMotion,
      userReducedEffects,
      reducedEffects,
      webglSupported,
      canUseWebGL,
      tabVisible,
      toggleReducedEffects,
    }),
    [
      osReducedMotion,
      userReducedEffects,
      reducedEffects,
      webglSupported,
      canUseWebGL,
      tabVisible,
      toggleReducedEffects,
    ]
  );

  return <VisualPrefsContext.Provider value={value}>{children}</VisualPrefsContext.Provider>;
}

export function useVisualPrefs(): VisualPrefsValue {
  const ctx = useContext(VisualPrefsContext);
  if (!ctx) throw new Error('useVisualPrefs must be used inside VisualPrefsProvider');
  return ctx;
}
