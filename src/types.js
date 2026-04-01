// src/types.js
export const ActionTypes = Object.freeze({
  INIT: '@@mini-redux/INIT',
  REPLACE: '@@mini-redux/REPLACE',
});

export function createAction(type, payloadCreator) {
  const actionCreator = (...args) => ({
    type,
    payload: payloadCreator ? payloadCreator(...args) : args[0],
  });
  actionCreator.type = type;
  actionCreator.toString = () => type;
  actionCreator.match = (action) => action.type === type;
  return actionCreator;
}
