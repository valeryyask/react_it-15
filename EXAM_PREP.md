# Полная шпаргалка к экзамену СТРWП — проект «Агентство недвижимости»

Проект: `/home/lera/Desktop/5_term/react_it-15/frontend`  
Стек: **React 19.2.8**, **Vite 8.2.2**, **React Router 7**, **Redux Toolkit 2.13** + **react-redux 9.3**, **Material UI (MUI 9)** + **Emotion**, **Formik 2.4.9**, **Axios**, **Express 5** (mock-сервер в `server/index.js`).

> **Что честно НЕ используется напрямую в проекте** (на экзамене говори именно так — это показывает понимание архитектуры):
> - **`prop-types`** — в React 19 встроенная поддержка для функциональных компонентов удалена; используются значения по умолчанию и нормализация данных.
> - **`Yup` / `Zod`** — правила приходят динамически из `/validation-rules.json`, поэтому вместо статической схемы используется функция `validate` в Formik + `normalizeRules`.
> - **Классические CSS-препроцессоры (`SCSS` / `LESS`)** — используются CSS-in-JS (**Emotion** внутри Material UI) и нативные CSS-переменные в `src/index.css`.
> - **Классовый `state`** — используется только в `ErrorBoundary.jsx`, так как в React нет хука для перехвата ошибок рендера.
> - **`@tanstack/react-table`** — пакет остался в `package.json` от старой версии `AgentsTable`, но в текущем коде обе таблицы реализованы на **Material UI**.
>
> **Что ЕСТЬ в проекте (важно подчеркнуть):**
> - **Axios** (`src/services/apiClient.js`) — загрузка правил валидации и списка риелторов.
> - **Собственный `React.Context` + `useContext`** (`src/context/ThemeContext.jsx`) — переключение светлой/тёмной темы MUI с сохранением в `localStorage`.
> - **Полный CRUD + модальные окна + многоуровневая валидация + 2 представления (Таблица / Карточки)**.

---

## 1. Команды запуска проекта

```bash
cd /home/lera/Desktop/5_term/react_it-15/frontend
npm run dev
```

Открыть в браузере адрес от Vite (обычно `http://localhost:5173`).

**Аккаунты для входа:**
- `admin` / `admin123`
- `user` / `user123`
- `test@mail.ru` / `123456`
- или создать новый через страницу **Регистрация**.

**Другие команды (из той же папки):**
```bash
npm install     # если переносила проект без node_modules
npm run build   # сборка production-версии в dist/
npm run lint    # проверка линтером (oxlint)
npm run server  # опциональный mock-сервер Express на http://localhost:3001
```

*(Фронтенд работает и без `npm run server`: объекты и аккаунты хранятся в сервисах в памяти, правила валидации грузятся из `public/validation-rules.json`, а риелторы подтягиваются с `jsonplaceholder.typicode.com`.)*

---

## 2. Карта проекта

```text
frontend/
├── public/validation-rules.json        # Константы валидации (грузятся по HTTP через Axios)
├── server/index.js                     # Express mock-бэкенд (/api/properties: GET/POST/PUT/DELETE)
└── src/
    ├── main.jsx                        # Точка входа: Provider, ThemeModeProvider, BrowserRouter, global errors
    ├── App.jsx                         # Роутинг, ProtectedRoute, ErrorBoundary
    ├── index.css                       # Базовая раскладка и CSS-переменные (:root и [data-theme="dark"])
    ├── context/
    │   └── ThemeContext.jsx            # Собственный React Context для светлой/тёмной темы MUI
    ├── models/                         # Property.js, Account.js
    ├── services/                       # apiClient.js (Axios), validationService.js, PropertyService.js, AccountService.js
    ├── store/
    │   ├── store.js                    # configureStore (auth, properties, agents)
    │   ├── slices/                     # authSlice.js, propertiesSlice.js, agentsSlice.js
    │   └── selectors/                  # authSelectors.js, propertiesSelectors.js, agentsSelectors.js, index.js
    ├── utils/                          # delay.js, propertyValidator.js, agentValidator.js
    ├── pages/                          # HomePage.jsx, AgentsPage.jsx, LoginPage.jsx, RegisterPage.jsx
    └── components/
        ├── Nav.jsx                     # AppBar, ссылки, роль, кнопка переключения темы, выход
        ├── StatsBar.jsx                # Сводка в карточках Paper
        ├── PropertyTable.jsx           # Собственная таблица-обёртка над MUI Table (недвижимость)
        ├── PropertyCard.jsx            # Карточка объекта недвижимости (MUI Card)
        ├── PropertyForm.jsx            # Форма объекта (Formik + HTML5 + MUI TextField)
        ├── PropertyModal.jsx           # Модальное окно объекта (MUI Dialog)
        ├── AgentsTable.jsx             # Собственная таблица-обёртка над MUI Table (риелторы)
        ├── AgentCard.jsx               # Карточка риелтора (MUI Card)
        ├── AgentForm.jsx               # Форма риелтора (Formik + HTML5 + MUI TextField)
        ├── AgentModal.jsx              # Модальное окно риелтора (MUI Dialog)
        ├── ValidationDialog.jsx        # Диалоговое окно списка ошибок (zIndex: 1500)
        ├── ErrorBoundary.jsx           # Классовая граница ошибок React
        ├── ErrorMessage.jsx            # Красный Alert с текстом ошибки
        ├── AsyncContent.jsx            # Обёртка: спиннер / контент / ошибка + Повторить
        ├── LoadingOverlay.jsx          # Глобальный спиннер при входе/регистрации
        └── LoadingBlock.jsx, LoadingButton.jsx, DeleteButton.jsx, DeletePropertyButton.jsx, DeleteAgentButton.jsx, Spinner.jsx
```

---

## 3. Ответы на все 26 теоретических вопросов из экзамена

### 1. React: концепция, состав
- **React** — JS-библиотека для построения UI по **компонентному** и **декларативному** принципу.
- **Идеи:**
  1. **Декларативность** — описываем, *как* должен выглядеть интерфейс при текущем состоянии.
  2. **Компонентность** — UI делится на независимые переиспользуемые блоки.
  3. **Virtual DOM и reconciliation (diffing)** — сравнение нового и старого виртуального дерева в памяти и обновление только изменившихся узлов реального DOM.
  4. **Однонаправленный поток данных** — сверху вниз через `props`, изменения — через события/коллбэки или Redux.
- **Состав:** `react` (ядро, хуки, `Component`, `createContext`), `react-dom` (`createRoot` для рендера в браузер), плюс экосистема (`react-router-dom`, `@reduxjs/toolkit`, `react-redux`, `@mui/material`, `formik`, `axios`).
- **В проекте:** `react` и `react-dom/client` подключены в `src/main.jsx`.

### 2. React: элементы и компоненты
- **Элемент** — неизменяемый JS-объект описания UI (`<PropertyCard item={x} />`).
- **Компонент** — функция или класс, который принимает `props` и возвращает элементы (`function PropertyCard(...)`).
- **В проекте:** в `HomePage.jsx` вызов `properties.map((item) => <PropertyCard key={item.id} ... />)` создаёт массив элементов из компонента `PropertyCard`. Уникальный `key` нужен React для корректного обновления списка при удалении/сортировке.

### 3. React: API
- **`react`:** `Component`, `Fragment` (`<>...</>`), `StrictMode`, `createContext`, `createElement`, хуки (`useState`, `useEffect`, `useRef`, `useMemo`, `useContext`, `useCallback`, `useId`, `useReducer`), `memo`, `lazy`, `Suspense`.
- **`react-dom/client`:** `createRoot(el).render(<App />)`.
- **В проекте:** `StrictMode`, `createRoot` (`main.jsx`), `Component` (`ErrorBoundary.jsx`), `createContext` (`ThemeContext.jsx`), `Fragment` (`App.jsx`, `AsyncContent.jsx`), хуки `useState`, `useEffect`, `useRef`, `useMemo`, `useContext`.

### 4. React: JSX
- Синтаксическое расширение JS, позволяющее писать разметку в коде. Vite компилирует JSX в JS-вызовы.
- **Правила:** один корень (или `<>...</>`), закрытые теги, camelCase-атрибуты (`className`, `htmlFor`, `onClick`), JS-выражения в `{...}`, условный рендер (`&&` / `?:`), списки через `.map()` с `key`.
- **В проекте:** переключение `view === "table" ? <PropertyTable ... /> : <div className="cards-grid">...</div>` в `HomePage.jsx` и `AgentsPage.jsx`, форматирование цен `` `$${Number(item.price).toLocaleString()}` ``.

### 5. React: обработка событий
- Имена в camelCase (`onClick`, `onChange`, `onSubmit`, `onBlur`), передаются как **функции**.
- React использует кроссбраузерную обёртку **SyntheticEvent** (`event.preventDefault()`, `event.target.value`).
- **В проекте:** `event.preventDefault()` в формах (`LoginPage`, `RegisterPage`, `PropertyForm`, `AgentForm`); каррированные обработчики фильтров в таблицах:
  ```jsx
  const handleFilterChange = (field) => (event) => {
    setFilters((prev) => ({ ...prev, [field]: event.target.value }));
    setPage(0);
  };
  ```

### 6. React: функциональные компоненты, props
- Обычная JS-функция, получает объект **`props`** (только для чтения / read-only) и возвращает JSX.
- Для передачи событий «вверх» родитель передаёт коллбэки (`onEdit`, `onDelete`, `onClose`).
- **В проекте:** почти все компоненты функциональные — `Nav`, `StatsBar`, `PropertyCard`, `AgentCard`, `ValidationDialog`, `AsyncContent` (использует специальный проп `children`). Есть значения по умолчанию (`errors = []`, `deletingIds = []`).

### 7. React: классовые компоненты, state
- ES6-класс, наследующий `React.Component`, с методом `render()`.
- Состояние в `this.state`, обновляется только через `this.setState(...)`, пропсы в `this.props`.
- **В проекте:** единственный класс — **`ErrorBoundary.jsx`** (потому что для перехвата ошибок рендера нужны `static getDerivedStateFromError` и `componentDidCatch`, аналогов которым среди хуков нет).

### 8. React: изменение состояния и перерисовка компонента
- Компонент перерисовывается, когда меняются его `state`, `props`, значение `Context` или выбранная часть Redux store (`useSelector`).
- Обновление **иммутабельно** и **асинхронно (batching)** — вместо `arr.push(x)` нужно создавать новый массив `[...prev, x]` или `.filter(...)`.
- Для опоры на предыдущее значение используют функциональную форму: `setMode((prev) => prev === "light" ? "dark" : "light")`.
- *(Внутри Redux Toolkit писать `state.items.push(...)` можно, потому что под капотом работает **Immer**.)*

### 9. React: жизненный цикл компонента
1. **Mounting (монтирование):** класс `componentDidMount` / хук `useEffect(() => { ... }, [])`.
   - *В проекте:* загрузка правил валидации с `/validation-rules.json` в `HomePage` и `AgentsPage`.
2. **Updating (обновление):** класс `componentDidUpdate` / хук `useEffect(() => { ... }, [dep])`.
   - *В проекте:* `if (status === "idle") dispatch(fetchProperties())`, а также в `ThemeContext.jsx` обновление `document.documentElement.dataset.theme` и `localStorage` при смене `mode`.
3. **Unmounting (размонтирование):** класс `componentWillUnmount` / функция очистки (cleanup) из `useEffect`.
   - *В проекте:* флаг `cancelled = true` при уходе со страницы до завершения запроса и `dispatch(clearPropertiesError())`.

### 10. React: проверка типов props
- Раньше использовалась библиотека `prop-types` (`Component.propTypes = ...`).
- В **React 19** встроенная поддержка `propTypes` для функциональных компонентов **удалена**; современный стандарт — TypeScript (или runtime-схемы).
- **В проекте:** `prop-types` не установлен; используются значения по умолчанию в параметрах компонентов и runtime-нормализация внешних данных (`normalizeRules` в `validationService.js`).

### 11. React: контекст (Context API)
- Позволяет передавать данные по дереву компонентов **без prop drilling**.
- API: `createContext(defaultValue)` → `<MyContext.Provider value={...}>` → `useContext(MyContext)`.
- **В проекте:**
  - **Собственный контекст:** `src/context/ThemeContext.jsx` (`ThemeModeContext`, провайдер `ThemeModeProvider`, хук `useThemeMode`) — хранит `mode` (`"light"` / `"dark"`) и `toggleMode`.
  - **Контекст библиотек под капотом:** `react-redux` (`Provider`), MUI (`ThemeProvider`), `react-router-dom` (`BrowserRouter`), `formik`.

### 12. React: Router (`react-router-dom`)
- Клиентская маршрутизация для SPA без перезагрузки страницы (на базе HTML5 History API).
- Компоненты/хуки: `BrowserRouter`, `Routes`, `Route`, `Navigate`, `Link`, `NavLink` (сам добавляет класс `active`), `useNavigate`, `useLocation`.
- **В проекте:**
  - `/` → `HomePage` (защищён)
  - `/agents` → `AgentsPage` (защищён)
  - `/login` → `LoginPage`
  - `/register` → `RegisterPage`
  - `*` → `<Navigate to="/" replace />`

### 13. React: Private routes (защищённые маршруты)
- Компонент-обёртка, который проверяет авторизацию. Если не вошёл — редирект на `/login` с сохранением исходного адреса в `state`.
- **В проекте (`App.jsx`):**
  ```jsx
  function ProtectedRoute({ children }) {
    const user = useSelector(selectCurrentUser);
    const isAuthenticated = useSelector(selectIsAuthenticated);
    const location = useLocation();

    if (!isAuthenticated || !user) {
      return <Navigate to="/login" state={{ from: location.pathname }} replace />;
    }
    return children;
  }
  ```
  В `LoginPage.jsx` после входа: `navigate(location.state?.from ?? "/", { replace: true })`.

### 14. React: обработка ошибок
Три уровня — **все реализованы в проекте:**
1. **Ошибки рендера React** → классовый `ErrorBoundary.jsx` (`getDerivedStateFromError` + `componentDidCatch`) оборачивает `<Routes>`.
2. **Асинхронные операции и события** → `try / catch` + `.unwrap()` в `HomePage.jsx` и `AgentsPage.jsx` → показ `ValidationDialog` и `ErrorMessage` (`Alert`).
3. **Глобальные непойманные ошибки** → `window.addEventListener("error", ...)` и `window.addEventListener("unhandledrejection", ...)` в `main.jsx`.

### 15. Redux: концепция, компоненты
- Предсказуемый контейнер глобального состояния с **единым источником истины** (`Single Source of Truth`).
- 3 принципа: единый `store`, состояние read-only (менять только через `action`), изменения только чистыми функциями-редьюсерами.
- Поток: `UI → dispatch(action) → middleware → reducer → store → useSelector → перерисовка UI`.
- **В проекте:** Redux Toolkit (`configureStore` в `src/store/store.js`), ветки `auth`, `properties`, `agents`.

### 16. Redux: API, actions
- API: `store.getState()`, `store.dispatch(action)`, `store.subscribe(listener)`.
- Action: объект `{ type, payload }`.
- Синхронные action creators (в `slice.actions`): `logout`, `clearAuthError`, `clearPropertiesError`, `clearAgentsError`.
- Асинхронные `createAsyncThunk` (автоматически создают `pending` / `fulfilled` / `rejected`):
  - `authSlice`: `loginUser`, `registerUser`.
  - `propertiesSlice`: `fetchProperties`, `addProperty`, `editProperty`, `deleteProperty`, `deleteMultipleProperties`.
  - `agentsSlice`: `fetchAgents`, `addAgent`, `editAgent`, `deleteAgent`, `deleteMultipleAgents`.

### 17. Redux: middleware
- Промежуточный слой между `dispatch(action)` и редьюсером (`store => next => action => ...`).
- Используется для асинхронности, логирования, аналитики, перехвата ошибок.
- **В проекте:** `configureStore` автоматически подключает **`redux-thunk`** (благодаря ему работают все `createAsyncThunk`) и dev-проверки иммутабельности/сериализуемости.

### 18. Асинхронные операции с UI
- Жизненный цикл состояния запроса: `idle → loading → succeeded / failed`.
- **В проекте:**
  - Глобальный спиннер: `LoadingOverlay.jsx` (при `state.auth.status === "loading"`).
  - Локальный спиннер таблицы: `AsyncContent.jsx` (спиннер / контент / ошибка + кнопка «Повторить загрузку»).
  - Спиннеры на кнопках: `CircularProgress` на «Удалить» (для конкретной строки через `deletingIds`), «Сохранить» (`isSaving`), «Войти»/«Зарегистрироваться».
  - Защита от дублей: `condition: (_, { getState }) => getState().properties.status !== "loading"` в `fetchProperties` и `fetchAgents`.
  - Уведомления: MUI `Snackbar` + `Alert` при успехе, `ValidationDialog` при ошибке.

### 19. Redux: редьюсеры
- Чистая функция `(state, action) => newState`. Без сетевых запросов и случайных данных.
- В RTK `createSlice`:
  - `reducers` — синхронные;
  - `extraReducers(builder)` — обработка `pending` / `fulfilled` / `rejected` от `createAsyncThunk`.
  - Встроенный **Immer** превращает `state.items.push(...)` в иммутабельное обновление.
- Важно: экземпляры класса `Property` преобразуются в простые объекты (`{ ...item }`) для сериализуемости, а **пароль пользователя не сохраняется** в `authSlice`.

### 20. `react-redux`
- `<Provider store={store}>` — даёт доступ к стору всему приложению (`main.jsx`).
- `useSelector(selector)` — подписка на часть состояния (компонент перерисовывается, только если изменилось выбранное значение).
- `useDispatch()` — возвращает функцию `dispatch`.
- **Мемоизированные селекторы `createSelector`** в `src/store/selectors/`:
  - `selectPropertiesStats` — число объектов, общая площадь, стоимость портфеля, число премиум-объектов (≥ `$200 000`).
  - `selectIsPropertyDeleting` — селектор с параметром `(state, id)`.
  - `selectAgentsStats` — число риелторов и уникальных городов.

### 21. React Hooks (в билете «React Hocks»)
- **2 правила:** вызывать только на верхнем уровне (не в `if`/циклах) и только из React-компонентов или своих хуков (`use...`).
- **В проекте:**
  - `useState` — `view`, `isModalOpen`, `editingItem`, `filters`, `page`, `rowsPerPage`, `orderBy`, `order`, `selectedIds`, `visibleColumns`, `snackbar`, `dialog`, `mode`.
  - `useEffect` — загрузка данных/правил, синхронизация темы с `localStorage` и `data-theme`, очистка ошибок при размонтировании.
  - `useRef` — `formRef` в `PropertyForm` и `AgentForm` для вызова HTML5 `checkValidity()`.
  - `useMemo` — фильтрация, сортировка, пагинация и итоги в таблицах; пересборка MUI-темы в `ThemeContext`.
  - `useContext` — внутри кастомного хука `useThemeMode()`.
  - Хуки библиотек: `useDispatch`, `useSelector`, `useNavigate`, `useLocation`, `useFormik`.

### 22. Схемы для проверки и конвертации данных
- Обычно используют **Yup**, **Zod**, **Joi**, **Ajv** (JSON Schema) для декларативной проверки типов и приведения значений (`trim`, `number`).
- **В проекте:** сторонние `yup`/`zod` не ставились — вместо них:
  1. JSON-конфигурация `public/validation-rules.json`.
  2. Нормализация и проверка типов ответа в `normalizeRules(raw)` (`validationService.js`) с безопасным откатом к `DEFAULT_VALIDATION_RULES`.
  3. Конвертация значений формы перед отправкой (`trim()`, `Number(values.area)`, `Number(values.price)`).
  4. Преобразование данных от внешнего API `jsonplaceholder` в формат `{ id, name, agency, city, phone, email }`.

### 23. Валидация полей формы
*(Подробный разбор см. ниже в разделе 5.)*
- 4 уровня: HTML5-атрибуты + Constraint Validation API, Formik (`useFormik`), бизнес-правила (в т. ч. межполевые) и серверная проверка (`server/index.js` + `rejectWithValue` в thunk'ах).
- Константы правил подгружаются HTTP-запросом через Axios из `/validation-rules.json`.

### 24. Реализация диалоговых окон
*(Подробный разбор см. ниже в разделе 6.)*
- 3 способа: HTML5 `<dialog>`, системные `alert/confirm/prompt` (плохая практика), UI-библиотеки (MUI `<Dialog>` с порталами, ARIA, закрытием по `Esc` и клику по фону).
- В проекте 3 MUI `<Dialog>`: `PropertyModal`, `AgentModal`, `ValidationDialog` (`zIndex: 1500`). Для уведомлений об успехе — `Snackbar` + `Alert`.

### 25. Библиотека Axios
*(Подробный разбор см. ниже в разделе 8.)*
- Промис-based HTTP-клиент: сам парсит JSON (`response.data`), сам бросает ошибку на `4xx/5xx`, поддерживает `timeout`, `baseURL`, `interceptors` и отмену через `signal`.
- В проекте вынесен в `src/services/apiClient.js`, используется в `validationService.js` и `agentsSlice.js`.

### 26. Препроцессоры CSS
- **Sass/SCSS, LESS, Stylus** — добавляют переменные, вложенность, миксины, модули и компилируются в обычный CSS.
- **В проекте:** классических препроцессоров нет — используются:
  1. **CSS-in-JS через Emotion** (`@emotion/react`, `@emotion/styled`, движок стилей MUI, проп `sx`).
  2. **Обычный CSS с нативными переменными** (`:root` и `:root[data-theme="dark"]`) и `@media`-запросами в `src/index.css`.

---

## 4. Подробно: Material UI (MUI) в проекте

**Пакеты:** `@mui/material` v9, `@mui/icons-material` v9, `@emotion/react`, `@emotion/styled`.

**Подключение (`src/context/ThemeContext.jsx` + `src/main.jsx`):**
- `createTheme({ palette: { mode, primary, background }, shape, typography }, ruRU)` — задаёт цвета, скругления, шрифты и русскую локаль (`ruRU` из `@mui/material/locale` переводит подписи пагинации и др.).
- `<ThemeProvider theme={theme}>` — передаёт тему всему дереву через Context.
- `<CssBaseline />` — сбрасывает базовые стили браузера и применяет фон из `palette.background.default`.

**Стилизация:**
- `sx={{ p: 2, mb: 1 }}` — проп Emotion (`1 = 8px`, т. е. `p: 2` → `padding: 16px`).
- `src/index.css` — раскладка (`.stats`, `.toolbar`, `.cards-grid`, `.form-row-2`) и розовая подсветка ошибок (`.mui-field-error .MuiOutlinedInput-root`).

**Где какие компоненты MUI используются:**
- `Nav.jsx`: `AppBar`, `Toolbar`, `IconButton`, `Tooltip`, `Chip`, `Button`, `Stack`.
- `StatsBar.jsx`: `Paper`, `Typography`.
- `PropertyTable.jsx` / `AgentsTable.jsx`: `TableContainer`, `Paper`, `Table`, `TableHead`, `TableBody`, `TableRow`, `TableCell`, `TableSortLabel`, `TablePagination`, `Checkbox`, `Menu`, `MenuItem`, `TextField`, `Chip`, `CircularProgress`.
- `PropertyCard.jsx` / `AgentCard.jsx`: `Card`, `CardContent`, `CardActions`, `Chip`, `Divider`, `Button`.
- `PropertyModal.jsx` / `AgentModal.jsx` / `ValidationDialog.jsx`: `Dialog`, `DialogTitle`, `DialogContent`, `DialogActions`, `IconButton`.
- `HomePage.jsx` / `AgentsPage.jsx`: `Snackbar`, `Alert`, `Button`, `Stack`.
- `ErrorMessage.jsx` / `ErrorBoundary.jsx` / `LoginPage.jsx` / `RegisterPage.jsx`: `Alert`, `Paper`, `TextField`, `Button`, `CircularProgress`.

---

## 5. Подробно: Валидация, как возвращается и где подсвечивается ошибка

### 4 слоя валидации
1. **Константы с сервиса:** `public/validation-rules.json` грузится через `loadValidationRules()` (`validationService.js`, Axios `GET`), проходит через `normalizeRules(raw)` с безопасным откатом к `DEFAULT_VALIDATION_RULES` при сбое.
2. **HTML5-валидация:** атрибуты `required`, `type="number" / "email" / "tel"` прямо на `TextField`, а `minLength`, `maxLength`, `min`, `max`, `step`, `pattern` — через **`slotProps={{ htmlInput: { ... } }}`** (прокидываются на реальный `<input>`). Для поля `type` используется `slotProps={{ select: { native: true } }}`, чтобы в DOM был настоящий `<select required>`.
   - **Зачем `noValidate` на `<form>`?** Чтобы отключить маленький браузерный пузырь на первом поле и показать **единый `ValidationDialog` + подсветить сразу все поля**. При этом HTML5 API **реально вызывается вручную** через `formRef` (`useRef`) → `element.checkValidity()` и флаги `element.validity` (`valueMissing`, `tooShort`, `tooLong`, `rangeUnderflow`, `rangeOverflow`, `badInput`, `typeMismatch`, `patternMismatch`) в `collectPropertyHtml5Errors` / `collectAgentHtml5Errors`.
3. **Formik (`useFormik`):** держит `values`, `touched`, `errors`, проверяет на ввод (`validateOnChange`), потерю фокуса (`validateOnBlur`) и отправку; `enableReinitialize: true` обновляет форму при смене `initialValues`.
4. **Бизнес-правила:**
   - **Недвижимость (`propertyValidator.js`):**
     - `title`: `3–100` симв., есть буква, без запрещённых слов (`тест`, `test`, `демо`, `demo`).
     - `type`: только из списка `rules.propertyTypes`.
     - `location`: `5–120` симв., есть буква, **уникальность пары «Название + Локация»** (кроме редактируемой записи `item.id !== editId`).
     - `area`: `10–5000 м²`.
     - `price`: `$10 000 – $5 000 000` + **межполевое правило: цена за м²** (`price / area`) в диапазоне `$500 – $20 000/м²`.
     - `description`: до `500` симв. + **межполевое правило**: если `price >= 200000` (премиум), обязательно и минимум `10` символов.
   - **Риелторы (`agentValidator.js`):** длины полей, телефон `7–15` цифр (`replace(/\D/g, "")`), формат и **уникальность email** (кроме `editId`).

### Что происходит пошагово при нажатии «Добавить» / «Сохранить»
```js
const html5Errors = collectPropertyHtml5Errors(formRef.current, rules);
const formikErrors = await formik.validateForm();
const mergedErrors = { ...html5Errors, ...formikErrors }; // бизнес-правила приоритетнее

formik.setTouched(touchedAll, false); // помечаем ВСЕ поля тронутыми

if (Object.keys(mergedErrors).length > 0) {
  formik.setErrors(mergedErrors);
  onValidationError?.(formatValidationErrors(mergedErrors, PROPERTY_FIELD_LABELS));
  return; // не отправляем, модалка остаётся открытой!
}

await formik.submitForm();
```

### Как возвращается ошибка (4 места)
1. **Валидатор формы:** возвращает объект `{ title: "текст", price: "текст" }` (пустой `{}` = ошибок нет); `formatValidationErrors` преобразует его в массив `[{ field, label, message }]` для `ValidationDialog`.
2. **Redux thunks:** `return rejectWithValue("текст")` → попадает в `state.operationError` / `state.error`. В компоненте `.unwrap()` превращает `rejected` в исключение `throw`, которое ловит `try / catch`.
3. **Сетевые запросы (Axios):** при `4xx/5xx` Axios сам бросает ошибку с `error.response.status`; при обрыве сети `error.response` отсутствует. В `validationService.js` при сбое возвращается fallback `{ rules: DEFAULT_VALIDATION_RULES, source: "default" }`.
4. **Ошибки рендера:** `ErrorBoundary.getDerivedStateFromError(error)` возвращает `{ error }` в state.

### Как и где подсвечивается ошибка (4 места)
1. **На поле формы:** при `showError(field) = Boolean(formik.touched[field] && formik.errors[field])`:
   - MUI `error={true}` → красная рамка и label;
   - MUI `helperText={formik.errors[field]}` → текст ошибки под полем;
   - `className="mui-field-error"` → розоватый фон (`background-color: var(--danger-bg)` в `index.css`).
2. **В `ValidationDialog.jsx`:** список всех ошибок поверх модалки формы (`sx={{ zIndex: 1500 }}`).
3. **В `ErrorMessage.jsx`:** красный MUI `<Alert severity="error">` над таблицами и в формах входа/регистрации.
4. **В `ErrorBoundary.jsx`:** экран ошибки с иконкой `ErrorOutlined` и кнопкой «Перезагрузить страницу».

---

## 6. Подробно: Модальные окна

В проекте **3 модальных окна** на MUI `<Dialog>`:
- `PropertyModal.jsx` — добавление и изменение объекта недвижимости.
- `AgentModal.jsx` — добавление и изменение риелтора.
- `ValidationDialog.jsx` — вывод ошибок валидации или сохранения/удаления.

**Состояние на странице (`HomePage.jsx` / `AgentsPage.jsx`):**
- `isModalOpen` (`true`/`false`) — открыто ли окно формы.
- `editingItem` (`null` = добавление, объект = редактирование) — по нему определяется заголовок, текст кнопки и начальные значения.
- `dialog` (`{ open, title, errors }`) — окно ошибок.

**Почему `{open && <PropertyForm key={initialItem ? "edit-" + initialItem.id : "add"} />}`:**
- Когда окно закрыто, форма размонтирована — при следующем открытии она всегда чистая, без старых значений и старых ошибок.
- `key` заставляет React полностью пересоздать форму при переключении между редактированием разных записей.

**Почему `ValidationDialog` не закрывает форму:**
- Это отдельный `<Dialog>` рядом с `PropertyModal` с более высоким `sx={{ zIndex: 1500 }}` (у обычного MUI Dialog `z-index` = `1300`).
- При ошибке валидации или сервера `isModalOpen` остаётся `true`, поэтому введённые данные не теряются.
- При успехе в `handleSave` вызываются `handleCloseModal()` и зелёный `Snackbar`.

---

## 7. Подробно: Собственные компоненты таблиц (`PropertyTable.jsx` и `AgentsTable.jsx`)

Это **не голый HTML `<table>`** и **не готовый DataGrid**, а **свои компоненты-обёртки поверх кирпичиков Material UI** (`TableContainer`, `Table`, `TableHead`, `TableBody`, `TableRow`, `TableCell`, `TableSortLabel`, `TablePagination`, `Checkbox`, `Menu`). Вся логика написана вручную через `useState` и `useMemo`.

**Конвейер обработки данных:**
```text
properties (из Redux) → filteredData → sortedData → paginatedData (рендер)
```

1. **Фильтрация (`filteredData`):**
   - `PropertyTable`: 5 условий (`title` и `location` через `.toLowerCase().includes(...)`, `type` точное совпадение, `minPrice`/`maxPrice`).
   - `AgentsTable`: `name`, `agency`, `city`.
   - При смене фильтра всегда делается `setPage(0)`, чтобы не остаться на пустой странице.
2. **Сортировка (`sortedData`):**
   - Копия массива `[...filteredData].sort(...)` (чтобы не мутировать исходник!).
   - Числа (`id`, `area`, `price`) вычитаются; даты (`createdAt`) сравниваются через `new Date(...)`; строки — через `.localeCompare(..., "ru")` (корректная кириллица).
   - Направление `dir = order === "asc" ? 1 : -1`; клик по новой колонке ставит `"asc"` и `setPage(0)`.
3. **Пагинация (`paginatedData`):** `sortedData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)`; варианты `[5, 10, 20, 50]`.
4. **Выбор колонок:** `visibleColumns` + `<Menu anchorEl={columnsAnchor}>` с `<Checkbox>`; **последнюю оставшуюся колонку скрыть нельзя** (`if (prev.length === 1) return prev`).
5. **Множественный выбор и массовое удаление:**
   - `validSelectedIds` отсекает уже удалённые `id`.
   - Чекбокс в шапке работает для **текущей страницы** (`checked={allOnPageSelected}`, `indeterminate={someOnPageSelected}`).
   - `handleSelectAll` использует `new Set(...)`, чтобы не было дубликатов и не терялся выбор с других страниц.
   - `selectedTotalPrice` считает сумму выбранных объектов; при выборе ≥ 1 строки появляется кнопка «Удалить выбранные».
6. **Итоги:** считаются по **`filteredData`** (всем найденным записям, а не только текущей странице): объекты, общая площадь, сумма (у риелторов — число уникальных городов через `Set`).
7. **Кнопки действий:** «Изменить» открывает модалку с данными строки; «Удалить» проверяет `deletingIds.includes(item.id)` — спиннер `CircularProgress` крутится только на удаляемой строке.

**Как можно улучшить (если спросит препод):** вынести общую логику в универсальный компонент `DataTable` или хук `useTableState`, чтобы не дублировать код между `PropertyTable` и `AgentsTable`.

---

## 8. Подробно: Axios (`apiClient.js`)

**Чем отличается от `fetch`:**
- Сам парсит JSON → готовые данные в `response.data`.
- Сам бросает ошибку при HTTP-статусах `4xx`/`5xx` (в `catch` доступен `error.response.status`).
- Удобно настраивать `timeout`, `baseURL`, заголовки и `interceptors`.

**Где используется в проекте (сырых `fetch(` в `src/` больше нет):**
1. **`src/services/apiClient.js`:** `export const apiClient = axios.create({ timeout: 10000 });`
2. **`src/services/validationService.js`:** `apiClient.get(VALIDATION_RULES_URL, { headers: { "Cache-Control": "no-cache" } })` → берёт `response.data`.
3. **`src/store/slices/agentsSlice.js`:** `apiClient.get(AGENTS_URL, { signal })` → берёт `response.data`; в `catch` различает ошибку ответа сервера (`error.response`) и ошибку сети/таймаута.

---

## 9. Подробно: Переключение светлой и тёмной темы MUI (`ThemeContext.jsx`)

1. **`createContext({ mode: "light", toggleMode: () => {} })`** — общий контекст темы.
2. **`ThemeModeProvider`:**
   - при старте читает `localStorage.getItem("theme-mode")` (`"dark"` или `"light"`);
   - в `useEffect([mode])` сохраняет выбор в `localStorage` и ставит `document.documentElement.dataset.theme = mode` (`<html data-theme="dark">`);
   - `toggleMode()` меняет `"light" ↔ "dark"`;
   - в `useMemo([mode])` пересобирает `createTheme({ palette: { mode, primary, background }, ... }, ruRU)` — при смене `mode` MUI автоматически перекрашивает **все** свои компоненты;
   - оборачивает приложение в `<ThemeModeContext.Provider>` → `<ThemeProvider theme={theme}>` → `<CssBaseline />`.
3. **Подключён в `src/main.jsx`** вокруг `<BrowserRouter><App /></BrowserRouter>`, поэтому работает на всех страницах.
4. **Кнопка в `Nav.jsx`:** вызывает `useThemeMode()` (внутри `useContext`) и рисует иконку луны (`DarkModeOutlinedIcon`) или солнца (`LightModeOutlinedIcon`).
5. **Собственный CSS (`src/index.css`):** переменные `:root` (светлая) и `:root[data-theme="dark"]` (тёмная) синхронизируют фон `#root`, ссылки, `.mui-field-error` и `.overlay`.

---

## 10. Практические задания (примеры из билета — Todo)

**Задача 1:** добавить удаление задачи с визуальным интерфейсом.  
**Задача 2:** добавить сортировку задач по названию в алфавитном порядке по нажатию на кнопку.

```jsx
import { useState } from "react";

export default function TodoApp() {
  const [todos, setTodos] = useState([
    { id: 1, title: "Сдать экзамен" },
    { id: 2, title: "Выучить React" },
    { id: 3, title: "Повторить Redux" },
  ]);
  const [text, setText] = useState("");
  const [sortAsc, setSortAsc] = useState(true);

  const handleAdd = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    setTodos((prev) => [...prev, { id: Date.now(), title: trimmed }]);
    setText("");
  };

  // Удаление — иммутабельно через filter
  const handleDelete = (id) => {
    setTodos((prev) => prev.filter((item) => item.id !== id));
  };

  // Сортировка по алфавиту — обязательно через копию [...prev]
  const handleSort = () => {
    setTodos((prev) =>
      [...prev].sort((a, b) =>
        sortAsc
          ? a.title.localeCompare(b.title, "ru")
          : b.title.localeCompare(a.title, "ru"),
      ),
    );
    setSortAsc((prev) => !prev);
  };

  return (
    <div>
      <h2>Список задач</h2>
      <form onSubmit={handleAdd}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Новая задача"
        />
        <button type="submit">Добавить</button>
        <button type="button" onClick={handleSort}>
          Сортировать ({sortAsc ? "А→Я" : "Я→А"})
        </button>
      </form>

      <ul>
        {todos.map((todo) => (
          <li key={todo.id}>
            <span>{todo.title}</span>{" "}
            <button type="button" onClick={() => handleDelete(todo.id)}>
              Удалить
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

**Что обязательно сказать:** `filter` возвращает новый массив; `[...prev].sort(...)` не мутирует state; `localeCompare(..., "ru")` правильно сортирует кириллицу; `key={todo.id}` (не индекс); `type="button"` на кнопках удаления и сортировки, чтобы не отправляли форму.

---

## 11. Короткая шпаргалка по каверзным вопросам

- **«Почему `useState` не обновляется сразу?»** — Обновление асинхронное и группируется (batching). Используйте `setX(prev => ...)`.
- **«Почему в `propertiesSlice` можно писать `state.items.push(...)`, а в `useState` нельзя?»** — В RTK встроен **Immer**.
- **«Почему `noValidate` на форме, если есть HTML5-валидация?»** — Чтобы отключить стандартные пузыри браузера и показать единый `ValidationDialog`, при этом HTML5 `element.checkValidity()` и `element.validity` явно вызываются в валидаторе.
- **«Почему `ErrorBoundary` — единственный класс?»** — Для `getDerivedStateFromError` / `componentDidCatch` нет хуков.
- **«Разница между `Link` и `<a>`?»** — `<a>` перезагружает страницу (сбрасывает Redux store), `<Link>` меняет URL без перезагрузки.
- **«Зачем `.unwrap()` у thunk'а?»** — Чтобы `rejected` превратился в `throw` и его поймал `try / catch`.
- **«Чем Axios лучше `fetch`?»** — Сам парсит JSON (`response.data`), сам кидает ошибку на `4xx/5xx`, поддерживает `timeout`, `baseURL` и `interceptors`.
- **«Как у тебя работает тёмная тема?»** — Через собственный `ThemeContext` (`useContext` + `localStorage` + `createTheme({ palette: { mode } })` + `data-theme` на `<html>`).
