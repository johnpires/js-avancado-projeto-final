// src/middleware.js

// compose(f, g, h)(x) = f(g(h(x)))
export function compose(...fns) {
  if (fns.length === 0) return (arg) => arg;
  if (fns.length === 1) return fns[0];
  return fns.reduce((acc, fn) => (...args) => acc(fn(...args)));
}

// applyMiddleware: enhancer que compõe middlewares
export function applyMiddleware(...middlewares) {
  return (createStore) => (reducer, preloadedState) => {
    const store = createStore(reducer, preloadedState);

    let dispatch = () => {
      throw new Error('Dispatch durante construção do middleware não é permitido');
    };

    const middlewareAPI = {
      getState: store.getState,
      dispatch: (...args) => dispatch(...args), // referência atualizada depois
    };

    const chain = middlewares.map(mw => mw(middlewareAPI));
    dispatch = compose(...chain)(store.dispatch);

    return { ...store, dispatch };
  };
}

// Logger middleware
export const logger = (store) => (next) => (action) => {
  const prevState = store.getState();
  console.group(`Action: ${action.type}`);
  console.log('prev state:', prevState);
  console.log('action:', action);

  const result = next(action); // passa para o próximo middleware

  console.log('next state:', store.getState());
  console.groupEnd();
  return result;
};

// Thunk middleware: suporte a actions assíncronas
export const thunk = ({ getState, dispatch }) => (next) => (action) => {
  if (typeof action === 'function') {
    // action é uma função (thunk) — executa com dispatch/getState
    return action(dispatch, getState);
  }
  return next(action); // action normal — passa adiante
};

// Thunk com args extras (ex: injeção de dependências)
export function createThunkMiddleware(extraArgument) {
  return ({ getState, dispatch }) => (next) => (action) => {
    if (typeof action === 'function') {
      return action(dispatch, getState, extraArgument);
    }
    return next(action);
  };
}

// Error middleware: captura erros em middlewares/reducers
export const errorMiddleware = (store) => (next) => (action) => {
  try {
    return next(action);
  } catch (err) {
    console.error('Erro durante dispatch:', err);
    store.dispatch({ type: '@@error', error: err.message, originalAction: action });
    throw err; // re-throw para o caller saber
  }
};
