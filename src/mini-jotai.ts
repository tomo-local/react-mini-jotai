import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
} from "react";

// --- atom ---

export type Atom<T> = {
  init: T;
};

export function atom<T>(initialValue: T): Atom<T> {
  return { init: initialValue };
}

// --- store ---

type Listener = () => void;

type AtomState<T> = {
  value: T;
  listeners: Set<Listener>;
};

export function createStore() {
  const atomStateMap = new WeakMap<object, AtomState<any>>();

  function getAtomState<T>(atom: Atom<T>): AtomState<T> {
    if (!atomStateMap.has(atom)) {
      atomStateMap.set(atom, { value: atom.init, listeners: new Set() });
    }
    return atomStateMap.get(atom)!;
  }

  return {
    get<T>(atom: Atom<T>): T {
      return getAtomState(atom).value;
    },
    set<T>(atom: Atom<T>, value: T): void {
      const state = getAtomState(atom);
      if (Object.is(state.value, value)) return;
      state.value = value;
      state.listeners.forEach((l) => l());
    },
    sub<T>(atom: Atom<T>, listener: Listener): () => void {
      const state = getAtomState(atom);
      state.listeners.add(listener);
      return () => state.listeners.delete(listener);
    },
  };
}

export type Store = ReturnType<typeof createStore>;

let defaultStore: Store | undefined;
export function getDefaultStore(): Store {
  if (!defaultStore) defaultStore = createStore();
  return defaultStore;
}

// --- useAtom ---

const StoreContext = createContext<Store | undefined>(undefined);

function useStore(): Store {
  return useContext(StoreContext) ?? getDefaultStore();
}

export function useAtom<T>(
  atom: Atom<T>,
): [T, (value: T | ((prev: T) => T)) => void] {
  const store = useStore();

  const [[value, prevStore, prevAtom], rerender] = useReducer(
    (prev: readonly [T, Store, typeof atom]) => {
      const nextValue = store.get(atom);
      if (
        Object.is(prev[0], nextValue) &&
        prev[1] === store &&
        prev[2] === atom
      ) {
        return prev;
      }
      return [nextValue, store, atom] as const;
    },
    undefined,
    () => [store.get(atom), store, atom] as const,
  );

  let currentValue = value;
  if (prevStore !== store || prevAtom !== atom) {
    rerender();
    currentValue = store.get(atom);
  }

  useEffect(() => {
    const unsub = store.sub(atom, rerender);
    rerender();
    return unsub;
  }, [store, atom]);

  const setValue = useCallback(
    (newValue: T | ((prev: T) => T)) => {
      const next =
        typeof newValue === "function"
          ? (newValue as (prev: T) => T)(store.get(atom))
          : newValue;
      store.set(atom, next);
    },
    [store, atom],
  );

  return [currentValue, setValue];
}
