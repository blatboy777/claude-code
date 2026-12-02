// Наборы задач тренажёра для уроков-ремонтов (R01–R10). База та же, что в итоговом тесте.
// Задача: q — условие, start — готовый код для исправления (необязательно), cols — подсказка про колонки,
// mode/ref/check/tests/ordered — как в sql-test-data.js.
(function () {
window.PRACTICE = [
{ id: 'R01', title: 'Скелет запроса и кавычки', tasks: [
  { q: 'Выведите все колонки всех клиентов.', mode: 'select', ref: 'SELECT * FROM customers' },
  { q: 'Выведите имена и города всех клиентов.', cols: 'name, city', mode: 'select', ref: 'SELECT name, city FROM customers' },
  { q: 'Выведите название и цену товаров дороже 10000.', cols: 'name, price', mode: 'select', ref: 'SELECT name, price FROM products WHERE price > 10000' },
  { q: 'Запрос написан с ошибкой. Исправьте: нужны товары дешевле 2000.', start: 'SELECT name, price WHERE price < 2000 FROM products;', cols: 'name, price', mode: 'select', ref: 'SELECT name, price FROM products WHERE price < 2000' },
  { q: 'Исправьте ошибку: нужны клиенты из Сочи.', start: 'SELECT name FROM customers WHERE city = Сочи;', cols: 'name', mode: 'select', ref: "SELECT name FROM customers WHERE city = 'Сочи'" },
  { q: 'Запрос возвращает 0 строк, хотя мебель в базе есть. Исправьте.', start: "SELECT name FROM products WHERE category = 'мебель';", cols: 'name', mode: 'select', ref: "SELECT name FROM products WHERE category = 'Мебель'" },
  { q: 'Выведите номер и дату заказов со статусом new.', cols: 'id, order_date', mode: 'select', ref: "SELECT id, order_date FROM orders WHERE status = 'new'" },
  { q: 'Выведите категорию и остаток товара «Лампа».', cols: 'category, stock', mode: 'select', ref: "SELECT category, stock FROM products WHERE name = 'Лампа'" }
] },

{ id: 'R02', title: 'ORDER BY, LIMIT, DISTINCT, BETWEEN, IN, LIKE', tasks: [
  { q: 'Выведите товары от самого дешёвого к самому дорогому.', cols: 'name, price', mode: 'select', ordered: true, ref: 'SELECT name, price FROM products ORDER BY price' },
  { q: 'Выведите два самых дорогих товара.', cols: 'name, price', mode: 'select', ordered: true, ref: 'SELECT name, price FROM products ORDER BY price DESC LIMIT 2' },
  { q: 'Выведите три самых новых заказа (по дате).', cols: 'id, order_date', mode: 'select', ordered: true, ref: 'SELECT id, order_date FROM orders ORDER BY order_date DESC LIMIT 3' },
  { q: 'Выведите список статусов заказов без повторов.', cols: 'status', mode: 'select', ref: 'SELECT DISTINCT status FROM orders' },
  { q: 'Выведите список городов клиентов без повторов, по алфавиту.', cols: 'city', mode: 'select', ordered: true, ref: 'SELECT DISTINCT city FROM customers ORDER BY city' },
  { q: 'Выведите товары с ценой от 1000 до 4000 включительно (используйте BETWEEN).', cols: 'name, price', mode: 'select', ref: 'SELECT name, price FROM products WHERE price BETWEEN 1000 AND 4000' },
  { q: 'Выведите клиентов из Казани или Сочи (используйте IN).', cols: 'name', mode: 'select', ref: "SELECT name FROM customers WHERE city IN ('Казань', 'Сочи')" },
  { q: 'Выведите товары, название которых начинается на «С».', cols: 'name', mode: 'select', ref: "SELECT name FROM products WHERE name LIKE 'С%'" },
  { q: 'Выведите клиентов, имя которых заканчивается на «а».', cols: 'name', mode: 'select', ref: "SELECT name FROM customers WHERE name LIKE '%а'" }
] },

{ id: 'R03', title: 'AND, OR и NULL', tasks: [
  { q: 'Выведите товары категории «Электроника» дороже 3000.', cols: 'name', mode: 'select', ref: "SELECT name FROM products WHERE category = 'Электроника' AND price > 3000" },
  { q: 'Выведите товары, у которых остаток меньше 5 (включая нулевой).', cols: 'name, stock', mode: 'select', ref: 'SELECT name, stock FROM products WHERE stock < 5' },
  { q: 'Запрос возвращает лишнее. Нужны клиенты из Москвы или Казани, у которых указан email. Исправьте.', start: "SELECT name FROM customers\nWHERE city = 'Москва' OR city = 'Казань' AND email IS NOT NULL;", cols: 'name', mode: 'select', ref: "SELECT name FROM customers WHERE (city = 'Москва' OR city = 'Казань') AND email IS NOT NULL" },
  { q: 'Выведите клиентов, у которых не указан email.', cols: 'name', mode: 'select', ref: 'SELECT name FROM customers WHERE email IS NULL' },
  { q: 'Выведите товары, у которых категория указана и цена меньше 2000.', cols: 'name', mode: 'select', ref: 'SELECT name FROM products WHERE category IS NOT NULL AND price < 2000' },
  { q: 'Выведите все заказы, кроме отменённых (status = \'cancelled\').', cols: 'id, status', mode: 'select', ref: "SELECT id, status FROM orders WHERE status <> 'cancelled'" },
  { q: 'Выведите товары НЕ из категории «Мебель», включая товары без категории. Подсказка: сравнение с NULL через <> не даёт «истину».', cols: 'name', mode: 'select', ref: "SELECT name FROM products WHERE category <> 'Мебель' OR category IS NULL" },
  { q: 'Одним числом: у скольких клиентов указан email? Используйте COUNT(email).', cols: 'количество', mode: 'select', ref: 'SELECT COUNT(email) FROM customers' }
] },

{ id: 'R04', title: 'INSERT, UPDATE, DELETE', tasks: [
  { q: 'Добавьте клиента «Жанна» из Омска с email zhanna@mail.ru.', mode: 'state', ref: "INSERT INTO customers (name, city, email) VALUES ('Жанна', 'Омск', 'zhanna@mail.ru')", check: 'SELECT name, city, email FROM customers' },
  { q: 'Добавьте клиента «Зоя» из Москвы без email (укажите только имя и город).', mode: 'state', ref: "INSERT INTO customers (name, city) VALUES ('Зоя', 'Москва')", check: 'SELECT name, city, email FROM customers' },
  { q: 'Глеб переехал: измените его город на «Краснодар».', mode: 'state', ref: "UPDATE customers SET city = 'Краснодар' WHERE name = 'Глеб'", check: 'SELECT id, city FROM customers' },
  { q: 'Увеличьте остаток всех товаров категории «Электроника» на 10 штук.', mode: 'state', ref: "UPDATE products SET stock = stock + 10 WHERE category = 'Электроника'", check: 'SELECT id, stock FROM products' },
  { q: 'Снизьте цену товара «Монитор» на 15%.', mode: 'state', ref: "UPDATE products SET price = price * 0.85 WHERE name = 'Монитор'", check: 'SELECT id, price FROM products' },
  { q: 'Отметьте заказ №5 как доставленный (status = \'delivered\').', mode: 'state', ref: "UPDATE orders SET status = 'delivered' WHERE id = 5", check: 'SELECT id, status FROM orders' },
  { q: 'Удалите товары, которых нет в наличии (stock = 0).', mode: 'state', ref: 'DELETE FROM products WHERE stock = 0', check: 'SELECT id FROM products' },
  { q: 'Этот запрос обнулит цены ВСЕХ товаров. Исправьте его, чтобы обнулилась только цена «Подставки».', start: 'UPDATE products SET price = 0;', mode: 'state', ref: "UPDATE products SET price = 0 WHERE name = 'Подставка'", check: 'SELECT id, price FROM products' }
] },

{ id: 'R05', title: 'Агрегатные функции и GROUP BY', tasks: [
  { q: 'Сколько всего товаров в таблице? Одно число.', cols: 'количество', mode: 'select', ref: 'SELECT COUNT(*) FROM products' },
  { q: 'Какая средняя цена всех товаров?', cols: 'средняя цена', mode: 'select', ref: 'SELECT AVG(price) FROM products' },
  { q: 'Выведите самую высокую и самую низкую цену (две колонки).', cols: 'максимум, минимум', mode: 'select', ref: 'SELECT MAX(price), MIN(price) FROM products' },
  { q: 'Сколько всего штук товаров на складе (сумма остатков)?', cols: 'сумма', mode: 'select', ref: 'SELECT SUM(stock) FROM products' },
  { q: 'Сколько клиентов в каждом городе?', cols: 'city, количество', mode: 'select', ref: 'SELECT city, COUNT(*) FROM customers GROUP BY city' },
  { q: 'Сколько товаров в каждой категории? Товары без категории — отдельной строкой (NULL).', cols: 'category, количество', mode: 'select', ref: 'SELECT category, COUNT(*) FROM products GROUP BY category' },
  { q: 'Максимальная цена в каждой категории (только товары с указанной категорией).', cols: 'category, максимум', mode: 'select', ref: 'SELECT category, MAX(price) FROM products WHERE category IS NOT NULL GROUP BY category' },
  { q: 'Сколько заказов у каждого клиента? Выведите customer_id и количество.', cols: 'customer_id, количество', mode: 'select', ref: 'SELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id' },
  { q: 'Нужна средняя цена в каждой категории, но запрос написан неверно. Исправьте.', start: 'SELECT category, price FROM products\nGROUP BY category;', cols: 'category, средняя цена', mode: 'select', ref: 'SELECT category, AVG(price) FROM products GROUP BY category' }
] },

{ id: 'R06', title: 'HAVING: фильтр по группам', tasks: [
  { q: 'Выведите города, где живёт больше одного клиента, и количество клиентов.', cols: 'city, количество', mode: 'select', ref: 'SELECT city, COUNT(*) FROM customers GROUP BY city HAVING COUNT(*) > 1' },
  { q: 'Выведите customer_id клиентов, у которых больше одного заказа, и количество заказов.', cols: 'customer_id, количество', mode: 'select', ref: 'SELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id HAVING COUNT(*) > 1' },
  { q: 'Выведите категории со средней ценой выше 5000 и эту среднюю цену.', cols: 'category, средняя цена', mode: 'select', ref: 'SELECT category, AVG(price) FROM products GROUP BY category HAVING AVG(price) > 5000' },
  { q: 'Запрос выдаёт ошибку. Исправьте: нужны категории, где 3 товара и больше.', start: 'SELECT category, COUNT(*) FROM products\nWHERE COUNT(*) >= 3\nGROUP BY category;', cols: 'category, количество', mode: 'select', ref: 'SELECT category, COUNT(*) FROM products GROUP BY category HAVING COUNT(*) >= 3' },
  { q: 'WHERE и HAVING вместе: среди товаров дороже 2000 найдите категории, где таких товаров хотя бы 2.', cols: 'category, количество', mode: 'select', ref: 'SELECT category, COUNT(*) FROM products WHERE price > 2000 GROUP BY category HAVING COUNT(*) >= 2' },
  { q: 'Выведите категории, где суммарный остаток на складе больше 20, и этот остаток.', cols: 'category, сумма', mode: 'select', ref: 'SELECT category, SUM(stock) FROM products GROUP BY category HAVING SUM(stock) > 20' },
  { q: 'По таблице order_items: какие товары (product_id) продали в сумме больше 2 штук? Выведите product_id и сколько штук.', cols: 'product_id, штук', mode: 'select', ref: 'SELECT product_id, SUM(qty) FROM order_items GROUP BY product_id HAVING SUM(qty) > 2' }
] },

{ id: 'R07', title: 'JOIN: соединяем две таблицы', tasks: [
  { q: 'Выведите номер каждого заказа и имя клиента, который его сделал.', cols: 'id заказа, name', mode: 'select', ref: 'SELECT orders.id, customers.name FROM orders JOIN customers ON customers.id = orders.customer_id' },
  { q: 'В запросе не хватает условия соединения — без него каждый заказ склеится с каждым клиентом. Допишите.', start: 'SELECT orders.id, customers.name\nFROM orders\nJOIN customers;', cols: 'id заказа, name', mode: 'select', ref: 'SELECT orders.id, customers.name FROM orders JOIN customers ON customers.id = orders.customer_id' },
  { q: 'С псевдонимами таблиц (customers c, orders o): имя клиента и статус каждого его заказа.', cols: 'name, status', mode: 'select', ref: 'SELECT c.name, o.status FROM customers c JOIN orders o ON o.customer_id = c.id' },
  { q: 'Выведите заказы клиентов из Москвы: номер заказа, имя клиента и дату.', cols: 'id заказа, name, order_date', mode: 'select', ref: "SELECT o.id, c.name, o.order_date FROM orders o JOIN customers c ON c.id = o.customer_id WHERE c.city = 'Москва'" },
  { q: 'Выведите позиции заказов с названием товара: номер заказа, название товара, количество.', cols: 'order_id, name, qty', mode: 'select', ref: 'SELECT oi.order_id, p.name, oi.qty FROM order_items oi JOIN products p ON p.id = oi.product_id' },
  { q: 'Какие товары входят в заказ №4? Выведите названия.', cols: 'name', mode: 'select', ref: 'SELECT p.name FROM order_items oi JOIN products p ON p.id = oi.product_id WHERE oi.order_id = 4' },
  { q: 'JOIN + GROUP BY: сколько заказов у каждого клиента — с именем, а не с id.', cols: 'name, количество', mode: 'select', ref: 'SELECT c.name, COUNT(*) FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY c.id, c.name' }
] },

{ id: 'R08', title: 'LEFT JOIN и три таблицы', tasks: [
  { q: 'Выведите всех клиентов и номера их заказов — включая клиентов без заказов (у них номер будет NULL).', cols: 'name, id заказа', mode: 'select', ref: 'SELECT c.name, o.id FROM customers c LEFT JOIN orders o ON o.customer_id = c.id' },
  { q: 'Выведите клиентов, у которых нет ни одного заказа (через LEFT JOIN).', cols: 'name', mode: 'select', ref: 'SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL' },
  { q: 'Сколько заказов у каждого клиента, включая тех, у кого их 0? Подсказка: COUNT(*) посчитает и пустую строку, а COUNT(o.id) — нет.', cols: 'name, количество', mode: 'select', ref: 'SELECT c.name, COUNT(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id, c.name' },
  { q: 'Выведите товары, которые ни разу не покупали (через LEFT JOIN с order_items).', cols: 'name', mode: 'select', ref: 'SELECT p.name FROM products p LEFT JOIN order_items oi ON oi.product_id = p.id WHERE oi.order_id IS NULL' },
  { q: 'Три таблицы: имя клиента и название каждого купленного им товара (повторы допустимы).', cols: 'name клиента, name товара', mode: 'select', ref: 'SELECT c.name, p.name FROM customers c JOIN orders o ON o.customer_id = c.id JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id' },
  { q: 'Сумма каждого заказа с именем клиента: имя, номер заказа, сумма (qty × price).', cols: 'name, id заказа, сумма', mode: 'select', ref: 'SELECT c.name, o.id, SUM(oi.qty * oi.price) FROM orders o JOIN customers c ON c.id = o.customer_id JOIN order_items oi ON oi.order_id = o.id GROUP BY o.id, c.name' },
  { q: 'Выручка по категориям товаров: категория и сумма qty × price по всем позициям заказов.', cols: 'category, сумма', mode: 'select', ref: 'SELECT p.category, SUM(oi.qty * oi.price) FROM order_items oi JOIN products p ON p.id = oi.product_id GROUP BY p.category' }
] },

{ id: 'R09', title: 'Подзапросы и CASE', tasks: [
  { q: 'Выведите товары дороже средней цены всех товаров.', cols: 'name', mode: 'select', ref: 'SELECT name FROM products WHERE price > (SELECT AVG(price) FROM products)' },
  { q: 'Выведите самый дорогой товар через подзапрос с MAX (не через LIMIT).', cols: 'name, price', mode: 'select', ref: 'SELECT name, price FROM products WHERE price = (SELECT MAX(price) FROM products)' },
  { q: 'Выведите клиентов, у которых есть хотя бы один заказ (через IN и подзапрос).', cols: 'name', mode: 'select', ref: 'SELECT name FROM customers WHERE id IN (SELECT customer_id FROM orders)' },
  { q: 'Выведите клиентов без заказов (через NOT IN и подзапрос).', cols: 'name', mode: 'select', ref: 'SELECT name FROM customers WHERE id NOT IN (SELECT customer_id FROM orders)' },
  { q: 'Выведите названия товаров из заказа №7 (через IN и подзапрос к order_items).', cols: 'name', mode: 'select', ref: 'SELECT name FROM products WHERE id IN (SELECT product_id FROM order_items WHERE order_id = 7)' },
  { q: 'EXISTS: выведите клиентов, у которых есть заказ со статусом new.', cols: 'name', mode: 'select', ref: "SELECT name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.status = 'new')" },
  { q: "CASE: для каждого товара название и метку 'нет в наличии', если остаток 0, иначе 'в наличии'.", cols: 'name, метка', mode: 'select', ref: "SELECT name, CASE WHEN stock = 0 THEN 'нет в наличии' ELSE 'в наличии' END FROM products" },
  { q: "CASE с тремя вариантами: 'дешёвый' (меньше 2000), 'средний' (от 2000 до 9999), 'дорогой' (от 10000).", cols: 'name, метка', mode: 'select', ref: "SELECT name, CASE WHEN price < 2000 THEN 'дешёвый' WHEN price < 10000 THEN 'средний' ELSE 'дорогой' END FROM products" }
] },

{ id: 'R10', title: 'CREATE TABLE, ограничения, индексы, VIEW', tasks: [
  { q: 'Создайте таблицу categories: id — целое, первичный ключ; name — текст, обязательный и уникальный.', mode: 'tests',
    ref: 'CREATE TABLE categories (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE)',
    tests: [
      { sql: "INSERT INTO categories VALUES (1, 'Книги')", ok: true, d: 'обычная категория добавляется' },
      { sql: 'INSERT INTO categories VALUES (2, NULL)', ok: false, d: 'пустое имя должно быть запрещено (NOT NULL)' },
      { sql: "INSERT INTO categories VALUES (3, 'Книги')", ok: false, d: 'повтор имени должен быть запрещён (UNIQUE)' },
      { sql: "INSERT INTO categories VALUES (1, 'Игры')", ok: false, d: 'повтор id должен быть запрещён (PRIMARY KEY)' }
    ] },
  { q: "Создайте таблицу suppliers: id — первичный ключ; name — обязательный текст; rating — целое от 1 до 10; city — текст, по умолчанию 'Москва'.", mode: 'tests',
    ref: "CREATE TABLE suppliers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, rating INTEGER CHECK (rating BETWEEN 1 AND 10), city TEXT DEFAULT 'Москва')",
    tests: [
      { sql: "INSERT INTO suppliers (id, name, rating) VALUES (1, 'Ромашка', 5)", ok: true, d: 'обычный поставщик добавляется' },
      { sql: "INSERT INTO suppliers (id, name, rating) VALUES (2, 'Лютик', 11)", ok: false, d: 'рейтинг 11 должен быть запрещён (CHECK)' },
      { sql: "INSERT INTO suppliers (id, name, rating) VALUES (3, 'Лютик', 0)", ok: false, d: 'рейтинг 0 должен быть запрещён (CHECK)' },
      { sql: 'INSERT INTO suppliers (id, name, rating) VALUES (4, NULL, 5)', ok: false, d: 'пустое имя должно быть запрещено (NOT NULL)' },
      { sql: "SELECT 1 FROM suppliers WHERE id = 1 AND city = 'Москва'", rows: 1, d: "город по умолчанию — 'Москва' (DEFAULT)" }
    ] },
  { q: 'Создайте таблицу payments: id — первичный ключ; order_id — обязательный, внешний ключ на orders(id); amount — DECIMAL(10,2), обязательная и больше нуля.', mode: 'tests',
    ref: 'CREATE TABLE payments (id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id), amount DECIMAL(10,2) NOT NULL CHECK (amount > 0))',
    tests: [
      { sql: 'INSERT INTO payments VALUES (1, 1, 100.50)', ok: true, d: 'обычный платёж добавляется' },
      { sql: 'INSERT INTO payments VALUES (2, 999, 100)', ok: false, d: 'платёж по несуществующему заказу должен быть запрещён (FOREIGN KEY)' },
      { sql: 'INSERT INTO payments VALUES (3, 1, -5)', ok: false, d: 'отрицательная сумма должна быть запрещена (CHECK)' },
      { sql: 'INSERT INTO payments VALUES (4, 1, NULL)', ok: false, d: 'пустая сумма должна быть запрещена (NOT NULL)' },
      { sql: 'INSERT INTO payments VALUES (5, NULL, 50)', ok: false, d: 'платёж без заказа должен быть запрещён (NOT NULL)' }
    ] },
  { q: 'Добавьте в таблицу products колонку weight (вес, дробное число).', mode: 'state',
    ref: 'ALTER TABLE products ADD COLUMN weight REAL', check: "SELECT COUNT(*) FROM pragma_table_info('products') WHERE name = 'weight'" },
  { q: 'Создайте индекс для быстрого поиска заказов по дате (колонка order_date). Имя индекса — любое.', mode: 'state',
    ref: 'CREATE INDEX idx_orders_date ON orders (order_date)', check: "SELECT COUNT(*) FROM sqlite_master WHERE type = 'index' AND tbl_name = 'orders' AND sql LIKE '%order_date%'" },
  { q: 'Создайте представление expensive_products: название и цена товаров от 10000.', mode: 'state',
    ref: 'CREATE VIEW expensive_products AS SELECT name, price FROM products WHERE price >= 10000', check: 'SELECT * FROM expensive_products' },
  { q: 'Создайте представление customer_orders: имя клиента и количество его заказов (только клиенты, у которых есть заказы).', mode: 'state',
    ref: 'CREATE VIEW customer_orders AS SELECT c.name, COUNT(*) AS cnt FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY c.id, c.name', check: 'SELECT * FROM customer_orders' }
] }
];
})();
