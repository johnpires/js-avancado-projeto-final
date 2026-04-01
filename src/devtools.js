// src/devtools.js
export function devtoolsEnhancer(createStore) {
  return (reducer, preloadedState) => {
    const store = createStore(reducer, preloadedState);

    const history = [{
      action: { type: '@@INIT' },
      state: store.getState(),
      timestamp: Date.now(),
    }];

    let currentIndex = 0;
    let isTimeraveling = false;

    const enhancedDispatch = (action) => {
      if (isTimeraveling) return action;

      const result = store.dispatch(action);

      // Remove future history se estávamos no passado
      history.splice(currentIndex + 1);

      history.push({
        action,
        state: store.getState(),
        timestamp: Date.now(),
      });
      currentIndex = history.length - 1;

      return result;
    };

    const devtools = {
      getHistory: () => [...history],

      jumpToAction: (index) => {
        if (index < 0 || index >= history.length) throw new RangeError('Índice inválido');

        isTimeraveling = true;
        currentIndex = index;

        // Rebobina: re-aplica reducer até o ponto desejado
        let state = history[0].state; // estado inicial
        for (let i = 1; i <= index; i++) {
          state = reducer(state, history[i].action);
        }

        // Força subscribers a receberem o state histórico
        store.replaceReducer((_, action) => {
          if (action.type === '@@TIMETRAVEL') return history[index].state;
          return reducer(state, action);
        });
        store.dispatch({ type: '@@TIMETRAVEL' });
        store.replaceReducer(reducer);

        isTimeraveling = false;
      },

      undo: () => {
        if (currentIndex > 0) devtools.jumpToAction(currentIndex - 1);
      },

      redo: () => {
        if (currentIndex < history.length - 1) devtools.jumpToAction(currentIndex + 1);
      },

      exportState: () => JSON.stringify({
        history: history.map(h => ({ action: h.action, timestamp: h.timestamp })),
        currentIndex,
      }),
    };

    return { ...store, dispatch: enhancedDispatch, devtools };
  };
}

// Combinando enhancers: devtools + middleware
export function composeEnhancers(...enhancers) {
  return enhancers.reduce((acc, enhancer) =>
    (createStore) => enhancer(acc(createStore))
  );
}
