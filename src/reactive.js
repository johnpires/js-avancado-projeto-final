// src/reactive.js
export function connect(store, mapStateToProps) {
  let cachedProps = null;
  let cachedState = null;

  return function(updateFn) {
    const notify = () => {
      const state = store.getState();
      if (state === cachedState) return; // state não mudou

      const props = mapStateToProps(state);

      // Shallow comparison — só atualiza se props mudaram
      if (cachedProps && Object.keys(props).every(k => props[k] === cachedProps[k])) {
        cachedState = state;
        return;
      }

      cachedState = state;
      cachedProps = props;
      updateFn(props);
    };

    notify(); // chamada inicial
    return store.subscribe(notify); // retorna unsubscribe
  };
}

// Exemplo: binding para elementos DOM
export function bindCounter(store, element) {
  const mapState = state => ({ count: state.counter.value });
  const connectToStore = connect(store, mapState);

  const unsubscribe = connectToStore(({ count }) => {
    element.textContent = count;
    element.dataset.positive = count >= 0;
  });

  return unsubscribe; // chamar para limpar
}
