// src/selectors.js
export function createSelector(...inputSelectors) {
  const resultSelector = inputSelectors.pop();

  let lastInputs = null;
  let lastResult = undefined;
  let callCount = 0;

  const memoizedSelector = (state, ...rest) => {
    const inputs = inputSelectors.map(sel => sel(state, ...rest));

    if (lastInputs && inputs.every((inp, i) => inp === lastInputs[i])) {
      return lastResult; // cache hit — retorna resultado anterior
    }

    lastInputs = inputs;
    lastResult = resultSelector(...inputs);
    callCount++;
    return lastResult;
  };

  memoizedSelector.recomputations = () => callCount;
  memoizedSelector.resetRecomputations = () => { callCount = 0; };

  return memoizedSelector;
}
