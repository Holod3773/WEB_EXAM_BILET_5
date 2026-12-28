Веб-приложение для управления базой автомобилей на Node.js (Express), Vite, Tailwind CSS v4 и Firebase (Authentication + Cloud Firestore).

## Функциональность
- Регистрация и авторизация по Email/Password (Firebase Auth).
- При регистрации в коллекции `users` создаётся документ с ролью `user`.
- Роль `admin` назначается вручную в консоли Firebase.
- Панель администратора (доступна только роли `admin`): таблица автомобилей, форма добавления, inline-редактирование по кнопке `√`, удаление и выход.
- Сущность «Автомобиль»: Марка (`brand`), Модель (`model`), Год выпуска (`year`), Цена (`price`).
- Сервер Express раздаёт собранные файлы из `public/`.
- Настроены `Dockerfile` (многоэтапная сборка) и `.dockerignore`.

## Запуск локально
   npm install
   npm run build
   npm start