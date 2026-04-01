// index.js — API pública
export { createStore } from './src/store.js';
export { combineReducers, immutable, counterReducer } from './src/reducer.js';
export { createAction, ActionTypes } from './src/types.js';
export { applyMiddleware, compose } from './src/middleware.js';
export { logger, thunk, errorMiddleware, createThunkMiddleware } from './src/middleware.js';
export { createSelector } from './src/selectors.js';
export { connect, bindCounter } from './src/reactive.js';
export { devtoolsEnhancer, composeEnhancers } from './src/devtools.js';

// Exemplo de uso completo
/*
import { createStore, combineReducers, applyMiddleware, composeEnhancers,
         thunk, logger, devtoolsEnhancer, counterReducer } from './index.js';

const rootReducer = combineReducers({
  counter: counterReducer,
});

const store = createStore(
  rootReducer,
  composeEnhancers(
    applyMiddleware(thunk, logger),
    devtoolsEnhancer
  )
);

// Dispatch de action síncrona
store.dispatch({ type: 'counter/increment', payload: 3 });

// Time-travel
console.log('State agora:', store.getState());
store.devtools.undo();
console.log('State após undo:', store.getState());
store.devtools.redo();
console.log('State após redo:', store.getState());
*/
