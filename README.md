# Mini Redux - State Manager Personalizado | Projeto Final JavaScript Avançado

Uma implementação completa de um State Manager similar ao Redux, construída do zero utilizando padrões de design avançados, metaprogramação, programação funcional e performance em JavaScript, como projeto capstone do curso JavaScript Avançado.

## O que você vai aprender

Este projeto consolida todos os conceitos avançados de JavaScript:

- **Padrões de Design**: Observer, Strategy, Factory, Command
- **Programação Funcional**: compose, currying, imutabilidade, higher-order functions
- **Closures**: encapsulamento de estado privado
- **Metaprogramação**: Symbols, Reflect, Proxies (preparação para extensões)
- **Imutabilidade**: garantia de state puro
- **Memoização**: otimização de performance
- **Type safety**: criation de tipos seguros com helpers
- **Time-travel debugging**: viagem no tempo através do histórico
- **Middleware pipeline**: composição de funções para extensibilidade

## Arquitetura

```
mini-redux/
  src/
    types.js           # Criadores de actions tipadas
    reducer.js         # Reducers puros e helpers de imutabilidade
    store.js           # Core da store com subscribers
    middleware.js      # Pipeline de middleware e composição
    selectors.js       # Seletores memoizados
    reactive.js        # Bindings reativos para UI
    devtools.js        # Time-travel debugging
  tests/
    store.test.js      # Testes unitários e integração
    middleware.test.js # Testes de middleware
    selectors.test.js  # Testes de memoização
  index.js             # API pública
  package.json
```

## Conceitos avançados implementados

### 1. Core Store (Observer Pattern)

```javascript
const store = createStore(reducer, preloadedState, enhancer);
store.dispatch(action);
store.subscribe(listener);
const state = store.getState();
```

**Padrões:**
- Observer: notificação automática de subscribers
- Command: actions encapsuladas como comandos
- Singleton: única fonte da verdade

### 2. Reducers Puros com Imutabilidade

```javascript
export const immutable = {
  set(obj, path, value),      // atualiza caminho profundo
  updateArray(arr, idx, fn),  // atualiza array imutavelmente
  removeFromArray(arr, pred), // remove com predicado
};

export function combineReducers(reducers);
```

**Padrões:**
- Imutability: nunca modifica estado diretamente
- Composition: múltiplos reducers em um
- Optimization: retorna referência original quando nada muda

### 3. Middleware Pipeline

```javascript
export function compose(...fns);           // composição funcional
export function applyMiddleware(...mws);   // pipeline de middlewares

// Signature: store => next => action => result
const logger = (store) => (next) => (action) => { ... };
const thunk = ({ getState, dispatch }) => (next) => (action) => { ... };
```

**Padrões:**
- Higher-Order Functions: currying de middlewares
- Function Composition: encadeamento de responsabilidades
- Decorator: adiciona comportamento sem modificar

### 4. Seletores Memoizados

```javascript
const selectTodos = state => state.todos.list;
const selectFilter = state => state.todos.filter;

const selectFiltered = createSelector(
  selectTodos,
  selectFilter,
  (todos, filter) => todos.filter(...)
);

// Memoização automática — não recalcula se inputs não mudaram
```

**Padrões:**
- Memoization: cache baseado em igualdade referencial
- Reselect: composição de seletores
- Performance: evita render/computação desnecessária

### 5. Reactive Bindings

```javascript
const connectToStore = connect(store, mapStateToProps);
const unsubscribe = connectToStore(updateFn);
```

**Padrões:**
- Adapter: adapta store para UI
- Subscription: binding automático a mudanças

### 6. Time-Travel Debugging

```javascript
store.devtools.getHistory();      // histórico completo
store.devtools.jumpToAction(idx); // volta para ação N
store.devtools.undo();            // desfaz último
store.devtools.redo();            // refaz
store.devtools.exportState();     // exporta histórico
```

**Padrões:**
- Memento: captura estados anteriores
- Command History: armazena e replaya commands
- Temporal Logic: navegação no tempo de execução

## Como usar

### Pré-requisitos

- Node.js 14+ (para ES modules)

### Instalação

```bash
npm install
# Sem dependências de produção — só devDependencies para testes!
```

### Exemplo básico

```javascript
import { createStore, combineReducers, applyMiddleware } from './index.js';
import { thunk, logger } from './index.js';
import { counterReducer } from './index.js';

// Criar store
const store = createStore(
  counterReducer,
  applyMiddleware(logger, thunk)
);

// Dispatch de action
store.dispatch({ type: 'counter/increment', payload: 5 });

// Obter state
console.log(store.getState()); // { value: 5, history: [0] }

// Subscribe a mudanças
const unsubscribe = store.subscribe(() => {
  console.log('Estado mudou:', store.getState());
});

// Cleanup
unsubscribe();
```

### Exemplo com multiple reducers

```javascript
import { createStore, combineReducers } from './index.js';

const rootReducer = combineReducers({
  counter: counterReducer,
  todos: todosReducer,
  ui: uiReducer,
});

const store = createStore(rootReducer);

// Actions afetam apenas seu slice
store.dispatch({ type: 'counter/increment' });
```

### Exemplo com middleware

```javascript
import { createStore, applyMiddleware } from './index.js';
import { logger, thunk, errorMiddleware } from './index.js';

const store = createStore(
  reducer,
  applyMiddleware(errorMiddleware, thunk, logger) // ordem importa!
);

// Thunk assíncrono
const fetchUsers = () => async (dispatch) => {
  dispatch({ type: 'users/pending' });
  try {
    const users = await fetch('/api/users').then(r => r.json());
    dispatch({ type: 'users/success', payload: users });
  } catch (err) {
    dispatch({ type: 'users/error', payload: err.message });
  }
};

store.dispatch(fetchUsers());
```

### Exemplo com DevTools

```javascript
import { createStore, composeEnhancers, applyMiddleware, devtoolsEnhancer } from './index.js';

const store = createStore(
  reducer,
  composeEnhancers(
    applyMiddleware(thunk, logger),
    devtoolsEnhancer
  )
);

store.dispatch({ type: 'counter/increment' });
store.dispatch({ type: 'counter/increment', payload: 5 });
store.dispatch({ type: 'counter/increment', payload: 3 });

console.log('Current:', store.getState().counter.value); // 9

store.devtools.undo();
console.log('After undo:', store.getState().counter.value); // 6

store.devtools.undo();
console.log('After undo:', store.getState().counter.value); // 1

store.devtools.redo();
console.log('After redo:', store.getState().counter.value); // 6
```

### Exemplo com Seletores

```javascript
import { createSelector } from './index.js';

const selectTodos = state => state.todos;
const selectFilter = state => state.filter;

const selectFilteredTodos = createSelector(
  selectTodos,
  selectFilter,
  (todos, filter) => {
    console.log('Filtrando...');
    return todos.filter(t => filter === 'done' ? t.done : !t.done);
  }
);

// Primeira chamada — calcula
const result1 = selectFilteredTodos(state);
console.log(result1); // [...]
console.log(selectFilteredTodos.recomputations()); // 1

// Segunda chamada com mesmo state — retorna cache
const result2 = selectFilteredTodos(state);
console.log(result2); // (mesma referência que result1)
console.log(selectFilteredTodos.recomputations()); // 1 (não incrementou)

// Terceira chamada com state diferente — recalcula
const result3 = selectFilteredTodos(newState);
console.log(selectFilteredTodos.recomputations()); // 2
```

## API Pública

| Função | Descrição |
|--------|-----------|
| `createStore(reducer, preloadedState?, enhancer?)` | Cria a store |
| `combineReducers(reducers)` | Compõe múltiplos reducers |
| `applyMiddleware(...mws)` | Aplica pipeline de middlewares |
| `compose(...fns)` | Compõe funções |
| `createAction(type, payloadCreator?)` | Factory de actions |
| `createSelector(...selectors, resultFn)` | Seletor memoizado |
| `connect(store, mapStateToProps)` | Conecta store à UI |
| `devtoolsEnhancer` | Habilita time-travel |
| `composeEnhancers(...enhancers)` | Compõe enhancers |

## Middlewares inclusos

| Middleware | Uso |
|-----------|-----|
| `logger` | Loga actions e state transitions |
| `thunk` | Suporte a actions assíncronas |
| `errorMiddleware` | Captura e trata erros |
| `createThunkMiddleware(extra)` | Thunk com injeção de dependências |

## Conceitos-chave aplicados

| Conceito | Aplicação |
|----------|-----------|
| Closures | Encapsulamento de estado em middlewares e reducers |
| Higher-Order Functions | `compose`, middleware pattern `store => next => action => ...` |
| Immutability | `combineReducers` retorna ref. original se nada mudou |
| Memoization | `createSelector` cachea resultados |
| Function Composition | Middleware pipeline, enhancer composition |
| Functional Programming | Reducers puros, composição, sem side-effects |
| Observer Pattern | `subscribe`/`unsubscribe` para listeners |
| Currying | Middleware signatures com múltiplas funções |
| First-class Functions | Actions podem ser funções (thunks) |
| Type Safety | `createAction` com type inference |
| Error Handling | Try/catch em dispatch, middleware de erro |
| Performance | Referência identity, shallow comparison, memoization |

## Testes

```bash
# Instalar jest
npm install --save-dev jest

# Rodar testes
npm test

# Com coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

## Padrões de Design utilizados

1. **Observer Pattern**: Sistema de listeners
2. **Strategy Pattern**: Pluggable reducers e middleware
3. **Factory Pattern**: `createAction`, `createSelector`, closures
4. **Command Pattern**: Actions como comandos
5. **Decorator Pattern**: Middleware como decorators
6. **Singleton Pattern**: Uma única store
7. **Adapter Pattern**: `connect` adapta store para UI
8. **Memento Pattern**: DevTools com histórico
9. **Composition Pattern**: `combineReducers`, `composeEnhancers`
10. **Proxy/Reflection Pattern**: (extensível com Proxies futuros)

## Performance

- **Store**: O(1) dispatch e getState
- **Reducers**: O(n) onde n = número de keys em combineReducers
- **Selectors**: O(1) com memoization após primeira computação
- **Middleware**: O(m) onde m = número de middlewares
- **DevTools**: O(h) onde h = histórico de actions

## Extensões possíveis

- Persistência com localStorage/AsyncStorage
- DevTools Browser Extension integration
- Time-travel com replay de actions
- Middleware assíncrono com cancellation tokens
- Immer.js para imutabilidade automática
- RTK Query para data fetching
- Saga pattern para side effects complexos
- Observable/Rx.js integration
- Plugin system para enhancers customizados

## Recursos

- [Redux Official](https://redux.js.org/)
- [Redux Architecture](https://redux.js.org/understanding/thinking-in-redux)
- [Functional Programming Concepts](https://eloquentjavascript.net/05_higher_order.html)
- [JavaScript Design Patterns](https://refactoring.guru/design-patterns/javascript)

## Conclusão

Este projeto demonstra como construir uma biblioteca de state management professional do zero, integrando todos os padrões e conceitos avançados de JavaScript. O código (~500 linhas) é comparable em funcionalidade ao Redux core, mas educacional — ideal para aprender como frameworks modernos funcionam internamente. Pode ser usado como base para explorar Redux plugins, criar seu próprio state manager, ou contribuir a bibliotecas open-source.

## Autor

Projeto desenvolvido como parte do curso JavaScript Avançado da DestinoDev.

## Licença

Este projeto é fornecido como material educacional.
