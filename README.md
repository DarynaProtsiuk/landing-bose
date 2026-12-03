# BOSE — адаптивний лендінг (Vite + Pug + SCSS, BEM + `@layer`)

Лабораторна робота №10 (Варіант 3: макет **v2 Bose**, методологія **BEM + `@layer`**).
Адаптивна верстка _mobile first_ без жодного рядка власного JavaScript у фінальній збірці.

- **Макет Figma:** [BOSE New Version (`v2 Bose`)](https://www.figma.com/design/xIVUXIPZ3hdpEFilC0qbTL/BOSE-New-Version)
- **Демо (GitHub Pages):** `https://https://darynaprotsiuk.github.io/landing-bose/.github.io/landing-bose/`

## Команди запуску

| Команда           | Призначення                                                         |
| ----------------- | ------------------------------------------------------------------- |
| `npm install`     | встановлення залежностей та активація Git hooks (`husky`)           |
| `npm run dev`     | запуск dev-сервера Vite (`http://localhost:5173`)                   |
| `npm run images`  | генерація AVIF / WebP / JPEG у кількох ширинах із `images-source/`  |
| `npm run build`   | генерація зображень (`prebuild`) та продакшн-збірка в папку `dist/` |
| `npm run preview` | локальний перегляд зібраного проєкту з папки `dist/`                |
| `npm run lint`    | перевірка стилів (`stylelint`) та форматування коду (`prettier`)    |
| `npm run format`  | автоматичне форматування файлів проєкту за допомогою Prettier       |

## Декомпозиція сторінки на БЕМ-блоки

| БЕМ-блок        | Призначення та складові                                                                     |
| --------------- | ------------------------------------------------------------------------------------------- |
| `page`          | кореневий контейнер сторінки (`page__main`)                                                 |
| `grid`          | перевикористовувана модульна CSS Grid-сітка на `2 / 6 / 12` колонок (`grid--debug`)         |
| `skip-link`     | посилання швидкого переходу до основного вмісту при навігації з клавіатури                  |
| `icon`          | масштабовані SVG-іконки (`icon--logo`) з керуванням кольором через `currentColor`           |
| `header`        | верхня шапка сторінки (`header__inner`, `header__logo`, `header__phone`, `header__burger`)  |
| `menu`          | повноекранне меню-оверлей без JS через `:target` (`menu__top`, `menu__nav`, `menu__link`)   |
| `hero`          | перший екран із фоновим `<picture>`, звуковою хвилею та `h1` (`hero__media`, `hero__title`) |
| `section-title` | уніфікований заголовок секцій (`section-title--left` для лівого вирівнювання)               |
| `product-card`  | картка товару (`product-card__media`, `product-card__title`, `product-card__price`)         |
| `recommended`   | секція рекомендованих колонок (`recommended__title`, мікс `product-card recommended__item`) |
| `category`      | категорія товарів із парою фото (`category__photo--wide`, `category__photo--narrow`)        |
| `categories`    | секція категорій та кнопка переходу (`categories__list`, мікс `button categories__button`)  |
| `button`        | універсальна кнопка / посилання-кнопка зі станами `default`, `hover`, `:active`             |
| `benefits`      | секція переваг купівлі напряму (`benefits__title`, `benefits__list`, `benefits__text`)      |
| `field`         | поле вводу або `textarea` зі станами `hover`, `:focus-visible`, `:not(:placeholder-shown)`  |
| `form`          | форма зворотного зв’язку (`form__field`, `form__submit`)                                    |
| `contacts`      | секція контактів із формою та клікабельними `tel:` / `mailto:` (`contacts__info`)           |
| `banner`        | повноширинний нижній лайфстайл-банер (`banner__image`)                                      |

## Архітектура стилів (BEM + `@layer`)

```text
src/styles/
├── abstracts/   # _tokens.scss, _breakpoints.scss, _functions.scss, _mixins.scss (без виводу CSS)
├── reset/       # @layer reset — обнулення відступів, box-sizing, базові правила елементів
├── base/        # @layer base — :root (CSS custom properties з map-ів), body, :focus-visible
├── layout/      # @layer layout — .grid, .grid--debug, .page
├── components/  # @layer components — окремий partial на кожен БЕМ-блок
├── utilities/   # @layer utilities — .visually-hidden, .hidden
└── main.scss    # єдина точка входу з оголошенням порядку шарів
```

### Порядок каскаду

На початку `src/styles/main.scss` оголошено порядок пріоритету шарів:

```scss
@layer reset, base, layout, components, utilities;
```

У CSS Cascade Layers пріоритет визначається **порядком оголошення шарів**, а не специфічністю селекторів (для звичайних оголошень без `!important`). Наприклад, утиліта `.hidden` у шарі `@layer utilities` має специфічність `(0, 1, 0)`, але перемагає селектор `.header__phone-number` `(0, 2, 0)` у шарі `@layer components`, оскільки шар `utilities` оголошений пізніше за `components`. Усі стилі проєкту розміщені всередині відповідних `@layer`, позашарових правил немає.

## Модульна сітка

Сітка реалізована у блоці `.grid` (`src/styles/layout/_grid.scss`) на базі CSS Grid та CSS custom properties:

| Ширина фрейму | Колонки | Ширина колонки | Gutter | Margin (поля) | Контентна область |
| ------------- | ------- | -------------- | ------ | ------------- | ----------------- |
| `320px`       | `2`     | `130px`        | `20px` | `20px`        | `280px`           |
| `744px`       | `6`     | `80px`         | `24px` | `72px`        | `600px`           |
| `1260px`      | `12`    | `63px`         | `24px` | `120px`       | `1020px`          |

- **Recommended:** `1` картка на всю ширину на мобільному (`1 / -1`), по `4` центральні колонки зі зміщенням на `1` колонку на планшеті (`2 / 6`), та `3` картки по `4` колонки на десктопі (`span 4`).
- **Categories:** асиметричні пари фото `1 + 1` на мобільному, `4 + 2` / `2 + 4` на планшеті та `8 + 4` / `4 + 8` на десктопі.
- **Why buy direct & Contacts:** на мобільному блочні стовпці на всю ширину, на планшеті — поділ `3 + 3` колонки, на десктопі — `5` колонок для заголовка/форми та `5` колонок для тексту/контактів.

## Перевірки якості (додати скриншоти після публікації)

- **PerfectPixel:** накладання макета у ширинах `320px`, `744px`, `1260px` (відхилення `≤ 5px`).
- **W3C Markup Validation Service:** `0` помилок.
- **PageSpeed Insights (Mobile & Desktop):** Performance, Accessibility, Best Practices, SEO у зеленій зоні (`90–100`).
