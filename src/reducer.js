// src/reducer.js

// Immutable update helpers
export const immutable = {
  set(obj, path, value) {
    const keys = path.split('.');
    const clone = { ...obj };
    let current = clone;
    for (let i = 0; i < keys.length - 1; i++) {
      current[keys[i]] = { ...current[keys[i]] };
      current = current[keys[i]];
    }
    current[keys[keys.length - 1]] = value;
    return clone;
  },

  updateArray(arr, index, updater) {
    const clone = [...arr];
    clone[index] = typeof updater === 'function' ? updater(clone[index]) : updater;
    return clone;
  },

  removeFromArray(arr, predicate) {
    return arr.filter(typeof predicate === 'function' ? predicate : item => item !== predicate);
  },
};

// combineReducers: compõe múltiplos reducers em um
export function combineReducers(reducers) {
  const keys = Object.keys(reducers);

  return function rootReducer(state = {}, action) {
    let hasChanged = false;
    const nextState = {};

    for (const key of keys) {
      const reducer = reducers[key];
      const prevSlice = state[key];
      const nextSlice = reducer(prevSlice, action);
      nextState[key] = nextSlice;
      hasChanged = hasChanged || nextSlice !== prevSlice;
    }

    // Otimização: retorna referência original se nada mudou
    return hasChanged ? nextState : state;
  };
}

// Exemplo de reducer
export function counterReducer(state = { value: 0, history: [] }, action) {
  switch (action.type) {
    case 'counter/increment':
      return {
        value: state.value + (action.payload ?? 1),
        history: [...state.history, state.value],
      };
    case 'counter/decrement':
      return {
        value: state.value - (action.payload ?? 1),
        history: [...state.history, state.value],
      };
    case 'counter/reset':
      return { value: 0, history: [] };
    default:
      return state;
  }
}
