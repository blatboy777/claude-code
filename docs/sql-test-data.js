// Итоговый тест по SQL (этап 0). Типы вопросов:
//   mc    — выбрать один вариант: opts, c (индекс правильного)
//   value — вписать ответ (число/строку): answers (допустимые варианты), verify (запрос, которым ответ проверяется в тестах)
//   fill  — дописать код: code с пропусками [[ответ|вариант]]
//   write — написать SQL; mode: select (сравнить результат с ref), state (выполнить, затем сравнить check с эталоном),
//           tests (выполнить, затем прогнать проверки tests: ok=true — должно пройти, ok=false — должно упасть)
//   open  — ответ своими словами, без автоматической оценки
(function () {
window.SQL_TEST = {
  schema: [
    "CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT, email TEXT);",
    "CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT, price NUMERIC NOT NULL, stock INTEGER);",
    "CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id), order_date TEXT, status TEXT);",
    "CREATE TABLE order_items (order_id INTEGER REFERENCES orders(id), product_id INTEGER REFERENCES products(id), qty INTEGER, price NUMERIC);",
    "INSERT INTO customers VALUES (1,'Анна','Москва','anna@mail.ru'),(2,'Борис','Казань',NULL),(3,'Вера','Москва','vera@mail.ru'),(4,'Глеб','Сочи','gleb@mail.ru'),(5,'Дина','Казань','dina@mail.ru'),(6,'Егор','Москва',NULL);",
    "INSERT INTO products VALUES (1,'Ноутбук','Электроника',65000,5),(2,'Мышь','Электроника',1200,40),(3,'Клавиатура','Электроника',3500,0),(4,'Стол','Мебель',15000,3),(5,'Стул','Мебель',4500,12),(6,'Лампа','Освещение',2300,8),(7,'Монитор','Электроника',21000,7),(8,'Полка','Мебель',3000,10),(9,'Подставка',NULL,900,15);",
    "INSERT INTO orders VALUES (1,1,'2026-09-03','delivered'),(2,1,'2026-10-15','delivered'),(3,2,'2026-10-20','cancelled'),(4,3,'2026-11-02','delivered'),(5,5,'2026-11-10','new'),(6,3,'2026-11-18','new'),(7,1,'2026-11-25','new');",
    "INSERT INTO order_items VALUES (1,1,1,65000),(1,2,1,1200),(2,5,4,4500),(3,7,1,21000),(4,2,2,1200),(4,6,1,2300),(5,4,1,15000),(5,5,2,4500),(6,1,1,64000),(7,2,3,1200),(7,8,2,3000);"
  ].join('\n'),

  topics: {
    select: 'SELECT и фильтрация',
    dml: 'Изменение данных (INSERT, UPDATE, DELETE)',
    agg: 'Агрегатные функции и GROUP BY',
    join: 'JOIN',
    sub: 'Подзапросы, UNION, CASE',
    ddl: 'Таблицы, ограничения, индексы',
    view: 'Представления и даты',
    sec: 'SQL-инъекции и параметры',
    types: 'Типы данных'
  },

  questions: [
    // ---------- SELECT ----------
    { id: 's1', topic: 'select', type: 'mc', q: 'Какой запрос выберет имена клиентов из Москвы?',
      opts: ["SELECT name FROM customers WHERE city = 'Москва'", "SELECT name WHERE city = 'Москва' FROM customers", "SELECT name FROM customers IF city = 'Москва'", "SELECT customers.name = 'Москва'"], c: 0 },
    { id: 's2', topic: 'select', type: 'fill', q: 'Допишите запрос: список городов клиентов без повторов, по алфавиту.',
      code: 'SELECT [[DISTINCT]] city\nFROM customers\n[[ORDER BY]] city;' },
    { id: 's3', topic: 'select', type: 'write', mode: 'select', q: 'Выведите название и цену товаров категории «Электроника», которые дешевле 5000.',
      cols: 'name, price', ref: "SELECT name, price FROM products WHERE category = 'Электроника' AND price < 5000" },
    { id: 's4', topic: 'select', type: 'value', q: 'Сколько строк вернёт запрос?\nSELECT * FROM customers WHERE email IS NULL;',
      answers: ['2'], verify: 'SELECT COUNT(*) FROM customers WHERE email IS NULL' },
    { id: 's5', topic: 'select', type: 'mc', q: "Какие товары найдёт WHERE name LIKE '%ол%'?",
      opts: ['Только «Стол»', '«Стол» и «Полка»', 'Ничего: LIKE ищет только с начала строки', '«Стол» и «Стул»'], c: 1 },
    { id: 's6', topic: 'select', type: 'write', mode: 'select', ordered: true, q: 'Выведите название и цену товаров с ценой от 2000 до 5000 включительно. Самые дорогие — первыми.',
      cols: 'name, price', ref: 'SELECT name, price FROM products WHERE price BETWEEN 2000 AND 5000 ORDER BY price DESC' },
    { id: 's7', topic: 'select', type: 'write', mode: 'select', q: 'Выведите названия товаров, у которых не указана категория.',
      cols: 'name', ref: 'SELECT name FROM products WHERE category IS NULL' },
    { id: 's8', topic: 'select', type: 'fill', q: 'Допишите запрос: три самых дорогих товара.',
      code: 'SELECT name, price\nFROM products\nORDER BY price [[DESC]]\n[[LIMIT]] 3;' },
    { id: 's9', topic: 'select', type: 'mc', q: "Нужны клиенты из Москвы или Казани, у которых указан email. Запрос возвращает лишнее:\nSELECT name FROM customers\nWHERE city = 'Москва' OR city = 'Казань' AND email IS NOT NULL;\nВ чём ошибка?",
      opts: ['AND выполняется раньше OR — нужны скобки вокруг условий про город', 'Нельзя использовать OR и AND в одном запросе', 'IS NOT NULL так не пишется', 'Ошибки нет'], c: 0 },

    // ---------- DML ----------
    { id: 'd1', topic: 'dml', type: 'write', mode: 'state', q: 'Добавьте товар «Коврик» в категорию «Электроника»: цена 800, остаток 25.',
      ref: "INSERT INTO products (name, category, price, stock) VALUES ('Коврик', 'Электроника', 800, 25)",
      check: "SELECT name, category, price, stock FROM products ORDER BY id" },
    { id: 'd2', topic: 'dml', type: 'write', mode: 'state', q: 'Поднимите цену всех товаров категории «Мебель» на 10%.',
      ref: "UPDATE products SET price = price * 1.1 WHERE category = 'Мебель'",
      check: 'SELECT id, price FROM products ORDER BY id' },
    { id: 'd3', topic: 'dml', type: 'mc', q: 'Что сделает запрос UPDATE products SET stock = 0; ?',
      opts: ['Ничего: без WHERE запрос не выполнится', 'Обнулит остаток у первого товара', 'Обнулит остаток у всех товаров', 'Удалит колонку stock'], c: 2 },
    { id: 'd4', topic: 'dml', type: 'write', mode: 'state', q: "Удалите все отменённые заказы (status = 'cancelled').",
      ref: "DELETE FROM orders WHERE status = 'cancelled'", check: 'SELECT id FROM orders ORDER BY id' },

    // ---------- Агрегаты ----------
    { id: 'a1', topic: 'agg', type: 'write', mode: 'select', q: 'Для каждой категории (только где категория указана) выведите: категорию, количество товаров и среднюю цену.',
      cols: 'category, количество, средняя цена', ref: 'SELECT category, COUNT(*), AVG(price) FROM products WHERE category IS NOT NULL GROUP BY category' },
    { id: 'a2', topic: 'agg', type: 'write', mode: 'select', q: 'Выведите категории, в которых больше двух товаров, и количество товаров в них.',
      cols: 'category, количество', ref: 'SELECT category, COUNT(*) FROM products GROUP BY category HAVING COUNT(*) > 2' },
    { id: 'a3', topic: 'agg', type: 'mc', q: 'Почему этот запрос выдаёт ошибку?\nSELECT category, COUNT(*) FROM products\nWHERE COUNT(*) > 2\nGROUP BY category;',
      opts: ['COUNT нельзя использовать вместе с GROUP BY', 'Условие на агрегатную функцию нужно писать в HAVING, а не в WHERE', 'GROUP BY должен стоять перед WHERE', 'Нужно писать COUNT(category)'], c: 1 },
    { id: 'a4', topic: 'agg', type: 'value', q: 'Что вернёт запрос? (всего в таблице 9 товаров, у одного категория NULL)\nSELECT COUNT(category) FROM products;',
      answers: ['8'], verify: 'SELECT COUNT(category) FROM products' },
    { id: 'a5', topic: 'agg', type: 'write', mode: 'select', q: 'Сколько заказов в каждом статусе? Выведите статус и количество.',
      cols: 'status, количество', ref: 'SELECT status, COUNT(*) FROM orders GROUP BY status' },

    // ---------- JOIN ----------
    { id: 'j1', topic: 'join', type: 'write', mode: 'select', q: 'Для каждого заказа выведите: номер заказа, имя клиента и дату заказа.',
      cols: 'id заказа, name, order_date', ref: 'SELECT o.id, c.name, o.order_date FROM orders o JOIN customers c ON c.id = o.customer_id' },
    { id: 'j2', topic: 'join', type: 'write', mode: 'select', q: 'Выведите имена клиентов, у которых нет ни одного заказа.',
      cols: 'name', ref: 'SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL' },
    { id: 'j3', topic: 'join', type: 'value', q: 'Сколько строк вернёт запрос? (6 клиентов, 7 заказов, у двух клиентов заказов нет)\nSELECT * FROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id;',
      answers: ['9'], verify: 'SELECT COUNT(*) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id' },
    { id: 'j4', topic: 'join', type: 'write', mode: 'select', q: 'Посчитайте, на какую сумму каждый клиент купил по доставленным заказам (status = \'delivered\'). Сумма = qty × price из order_items. Выведите имя и сумму.',
      cols: 'name, сумма', ref: "SELECT c.name, SUM(oi.qty * oi.price) FROM customers c JOIN orders o ON o.customer_id = c.id JOIN order_items oi ON oi.order_id = o.id WHERE o.status = 'delivered' GROUP BY c.id, c.name" },
    { id: 'j5', topic: 'join', type: 'fill', q: 'Допишите запрос: название товара и количество из каждой позиции заказа.',
      code: 'SELECT p.name, oi.qty\nFROM order_items oi\n[[JOIN|INNER JOIN]] products p [[ON]] p.id = oi.product_id;' },

    // ---------- Подзапросы ----------
    { id: 'q1', topic: 'sub', type: 'write', mode: 'select', q: 'Выведите название и цену товаров, которые дороже средней цены всех товаров.',
      cols: 'name, price', ref: 'SELECT name, price FROM products WHERE price > (SELECT AVG(price) FROM products)' },
    { id: 'q2', topic: 'sub', type: 'write', mode: 'select', q: 'Выведите названия товаров, которые ни разу не заказывали.',
      cols: 'name', ref: 'SELECT name FROM products WHERE id NOT IN (SELECT product_id FROM order_items)' },
    { id: 'q3', topic: 'sub', type: 'mc', q: 'Чем UNION отличается от UNION ALL?',
      opts: ['UNION ALL убирает дубликаты, UNION — нет', 'UNION убирает дубликаты, UNION ALL оставляет все строки', 'UNION работает только с двумя таблицами', 'Ничем'], c: 1 },
    { id: 'q4', topic: 'sub', type: 'write', mode: 'select', q: "Для каждого товара выведите название и метку: 'дорогой', если цена от 10000 и выше, иначе 'доступный'.",
      cols: 'name, метка', ref: "SELECT name, CASE WHEN price >= 10000 THEN 'дорогой' ELSE 'доступный' END FROM products" },

    // ---------- DDL ----------
    { id: 'c1', topic: 'ddl', type: 'write', mode: 'tests', q: 'Создайте таблицу reviews (отзывы):\n• id — целое число, первичный ключ;\n• product_id — целое, обязательное, внешний ключ на products(id);\n• rating — целое, обязательное, только от 1 до 5;\n• comment — текст;\n• created — дата, по умолчанию текущая дата.',
      hint: 'В этом тесте работает SQLite: текущая дата — CURRENT_DATE.',
      ref: 'CREATE TABLE reviews (\n  id INTEGER PRIMARY KEY,\n  product_id INTEGER NOT NULL REFERENCES products(id),\n  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),\n  comment TEXT,\n  created DATE DEFAULT CURRENT_DATE\n);',
      tests: [
        { sql: "INSERT INTO reviews (id, product_id, rating, comment) VALUES (1, 1, 5, 'Отлично')", ok: true, d: 'обычный отзыв добавляется' },
        { sql: "INSERT INTO reviews (id, product_id, rating) VALUES (2, 1, 6)", ok: false, d: 'оценка 6 должна быть запрещена (CHECK)' },
        { sql: "INSERT INTO reviews (id, product_id, rating) VALUES (3, 1, 0)", ok: false, d: 'оценка 0 должна быть запрещена (CHECK)' },
        { sql: "INSERT INTO reviews (id, product_id, rating) VALUES (4, NULL, 4)", ok: false, d: 'product_id без значения должен быть запрещён (NOT NULL)' },
        { sql: "INSERT INTO reviews (id, product_id, rating) VALUES (5, 999, 4)", ok: false, d: 'несуществующий товар должен быть запрещён (FOREIGN KEY)' },
        { sql: "INSERT INTO reviews (id, product_id, rating) VALUES (1, 2, 4)", ok: false, d: 'повторный id должен быть запрещён (PRIMARY KEY)' },
        { sql: "SELECT 1 FROM reviews WHERE id = 1 AND created IS NOT NULL", rows: 1, d: 'created заполняется автоматически (DEFAULT)' }
      ] },
    { id: 'c2', topic: 'ddl', type: 'mc', q: 'Чем PRIMARY KEY отличается от UNIQUE?',
      opts: ['Ничем, это синонимы', 'PRIMARY KEY в таблице один и не допускает NULL; UNIQUE может быть несколько', 'UNIQUE не допускает NULL, а PRIMARY KEY допускает', 'PRIMARY KEY работает только с числами'], c: 1 },
    { id: 'c3', topic: 'ddl', type: 'fill', q: 'Допишите запрос: добавить в таблицу клиентов колонку phone.',
      code: '[[ALTER TABLE]] customers\n[[ADD|ADD COLUMN]] phone VARCHAR(20);' },
    { id: 'c4', topic: 'ddl', type: 'fill', q: 'Допишите запрос: индекс, ускоряющий поиск заказов по клиенту.',
      code: '[[CREATE INDEX]] idx_orders_customer\n[[ON]] orders (customer_id);' },
    { id: 'c5', topic: 'ddl', type: 'mc', q: "У колонки city стоит DEFAULT 'Москва' (без NOT NULL). Что запишется после\nINSERT INTO customers (name, city) VALUES ('Жанна', NULL); ?",
      opts: ["'Москва'", 'NULL', 'Ошибка', 'Пустая строка'], c: 1 },
    { id: 'c6', topic: 'ddl', type: 'mc', q: 'Как сделать автоматически растущий id в PostgreSQL?',
      opts: ['AUTO_INCREMENT', 'IDENTITY(1,1)', 'SERIAL или GENERATED ALWAYS AS IDENTITY', 'AUTONUMBER'], c: 2 },
    { id: 'c7', topic: 'ddl', type: 'mc', q: 'Зачем нужен индекс и чем он «платит» за пользу?',
      opts: ['Ускоряет поиск, но замедляет вставку и изменение данных и занимает место', 'Ускоряет всё и ничего не стоит', 'Запрещает дубликаты, больше ничего не делает', 'Нужен только для первичного ключа'], c: 0 },

    // ---------- Представления и даты ----------
    { id: 'v1', topic: 'view', type: 'write', mode: 'state', q: "Создайте представление new_orders, которое показывает id и дату заказов со статусом 'new'.",
      ref: "CREATE VIEW new_orders AS SELECT id, order_date FROM orders WHERE status = 'new'", check: 'SELECT * FROM new_orders' },
    { id: 'v2', topic: 'view', type: 'write', mode: 'select', q: 'Выведите id и дату всех заказов, сделанных в ноябре 2026 года. Даты хранятся как текст в формате YYYY-MM-DD.',
      cols: 'id, order_date', ref: "SELECT id, order_date FROM orders WHERE order_date >= '2026-11-01' AND order_date < '2026-12-01'" },
    { id: 'v3', topic: 'view', type: 'mc', q: 'В таблице orders изменили статус заказа. Что покажет представление, построенное на этой таблице?',
      opts: ['Старый статус: представление хранит копию данных', 'Новый статус: представление каждый раз выполняет свой запрос', 'Ошибку: представление нужно пересоздать'], c: 1 },

    // ---------- Безопасность ----------
    { id: 'x1', topic: 'sec', type: 'mc', q: 'Где на самом деле возникает уязвимость SQL-инъекции?',
      opts: ['В базе данных, если не включена защита', 'В коде программы, который склеивает текст запроса с вводом пользователя', 'В браузере пользователя', 'В сетевом подключении'], c: 1 },
    { id: 'x2', topic: 'sec', type: 'mc', q: "Код склеивает запрос: \"SELECT * FROM products WHERE name = '\" + ввод + \"'\". Пользователь вводит: ' OR '1'='1\nКакой запрос уйдёт в базу?",
      opts: ["SELECT * FROM products WHERE name = '' OR '1'='1'", "SELECT * FROM products WHERE name = '\\' OR \\'1\\'=\\'1'", "SELECT * FROM products WHERE name = ' OR 1=1", 'База не примет такой ввод'], c: 0 },
    { id: 'x3', topic: 'sec', type: 'mc', q: 'Какой вариант безопасен?',
      opts: ["\"SELECT * FROM users WHERE login = '\" + login + \"'\"", '"SELECT * FROM users WHERE login = $1", а login передаётся параметром', 'Оба безопасны, если login проверить на длину', 'Оба небезопасны'], c: 1 },
    { id: 'x4', topic: 'sec', type: 'open', q: 'Своими словами: почему параметры ($1) защищают от инъекции, а склейка строк — нет?' },

    // ---------- Типы ----------
    { id: 't1', topic: 'types', type: 'mc', q: 'Какой тип лучше подходит для цены товара?',
      opts: ['FLOAT', 'DECIMAL(10,2)', 'VARCHAR(10)', 'INT'], c: 1 },
    { id: 'a6', topic: 'agg', type: 'open', q: 'Своими словами: чем WHERE отличается от HAVING? Приведите пример, когда нужен именно HAVING.' }
  ]
};
})();
