// src/store.js
import { ActionTypes } from './types.js';

export function createStore(reducer, preloadedState, enhancer) {
  if (typeof preloadedState === 'function') {
    enhancer = preloadedState;
    preloadedState = undefined;
  }

  if (enhancer) return enhancer(createStore)(reducer, preloadedState);

  let currentReducer = reducer;
  let currentState = preloadedState;
  let listeners = new Set();
  let isDispatching = false;

  function getState() {
    if (isDispatching) throw new Error('Não leia o state durante um dispatch');
    return currentState;
  }

  function subscribe(listener) {
    if (typeof listener !== 'function') throw new Error('Listener deve ser função');
    listeners.add(listener);
    return () => listeners.delete(listener); // retorna unsubscribe
  }

  function dispatch(action) {
    if (!action || typeof action.type === 'undefined') {
      throw new Error('Actions devem ter propriedade "type"');
    }
    if (isDispatching) throw new Error('Reducers não podem fazer dispatch');

    isDispatching = true;
    try {
      const prevState = currentState;
      currentState = currentReducer(currentState, action);

      if (currentState !== prevState) {
        // Snapshot dos listeners para evitar bugs com subscribe/unsubscribe durante notificação
        for (const listener of [...listeners]) {
          listener();
        }
      }
    } finally {
      isDispatching = false;
    }

    return action;
  }

  function replaceReducer(nextReducer) {
    currentReducer = nextReducer;
    dispatch({ type: ActionTypes.REPLACE });
  }

  // Inicializa o state
  dispatch({ type: ActionTypes.INIT });

  return { getState, subscribe, dispatch, replaceReducer };
}
