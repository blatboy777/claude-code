-- Учебная база «Магазин» для PostgreSQL — та же, что во вкладке «Тренажёр».
-- Как загрузить: в DBeaver откройте этот файл, выберите базу shop и нажмите «Выполнить скрипт» (Option+X).
-- Скрипт можно запускать повторно: он сначала удаляет старые таблицы.

DROP VIEW IF EXISTS v_new_orders;
DROP TABLE IF EXISTS order_items, orders, products, customers, employees, archived_orders, contacts CASCADE;

CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT, email TEXT);

CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT, price DECIMAL(10,2) NOT NULL, stock INTEGER NOT NULL DEFAULT 0);

CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id), order_date DATE NOT NULL, status TEXT NOT NULL);

CREATE TABLE order_items (order_id INTEGER REFERENCES orders(id), product_id INTEGER REFERENCES products(id), qty INTEGER NOT NULL, price DECIMAL(10,2) NOT NULL);

CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT NOT NULL, manager_id INTEGER REFERENCES employees(id), dept TEXT, salary INTEGER, hired DATE);

CREATE TABLE archived_orders (id INTEGER, customer_id INTEGER, order_date DATE, status TEXT);

CREATE TABLE contacts (name TEXT, email TEXT);

INSERT INTO customers VALUES (1, 'Анна', 'Москва', 'anna@mail.ru'),
(2, 'Борис', 'Казань', NULL),
(3, 'Вера', 'Москва', 'vera@mail.ru'),
(4, 'Глеб', 'Сочи', 'gleb@mail.ru'),
(5, 'Дина', 'Казань', 'dina@mail.ru'),
(6, 'Егор', 'Москва', NULL),
(7, 'Жанна', 'Омск', 'zhanna@yandex.ru'),
(8, 'Захар', 'Сочи', 'zahar@mail.ru'),
(9, 'Ирина', 'Пермь', NULL),
(10, 'Кирилл', 'Омск', 'kirill@yandex.ru'),
(11, 'Лиля', 'Казань', 'lilya@mail.ru'),
(12, 'Марат', 'Пермь', 'marat@yandex.ru');

INSERT INTO products VALUES (1, 'Ноутбук', 'Электроника', 65000, 5),
(2, 'Мышь', 'Электроника', 1200, 40),
(3, 'Клавиатура', 'Электроника', 3500, 0),
(4, 'Стол', 'Мебель', 15000, 3),
(5, 'Стул', 'Мебель', 4500, 12),
(6, 'Лампа', 'Освещение', 2300, 8),
(7, 'Монитор', 'Электроника', 21000, 7),
(8, 'Полка', 'Мебель', 3000, 10),
(9, 'Подставка', NULL, 900, 15),
(10, 'Наушники', 'Электроника', 5600, 22),
(11, 'Шкаф', 'Мебель', 27000, 2),
(12, 'Торшер', 'Освещение', 6400, 4),
(13, 'Кресло', 'Мебель', 18500, 6),
(14, 'Колонка', 'Электроника', 7800, 9),
(15, 'Люстра', 'Освещение', 12300, 1),
(16, 'Коврик', NULL, 450, 30),
(17, 'Диван', 'Мебель', 54000, 11),
(18, 'Планшет', 'Электроника', 32000, 13),
(19, 'Ночник', 'Освещение', 1500, 25),
(20, 'Тумба', 'Мебель', 6900, 14);

INSERT INTO orders VALUES (1, 1, '2026-09-03', 'delivered'),
(2, 1, '2026-10-15', 'delivered'),
(3, 2, '2026-10-20', 'cancelled'),
(4, 3, '2026-11-02', 'delivered'),
(5, 5, '2026-11-10', 'new'),
(6, 3, '2026-11-18', 'new'),
(7, 1, '2026-11-25', 'new'),
(8, 7, '2026-08-14', 'delivered'),
(9, 8, '2026-09-21', 'delivered'),
(10, 10, '2026-10-05', 'cancelled'),
(11, 11, '2026-10-30', 'delivered'),
(12, 7, '2026-11-07', 'delivered'),
(13, 12, '2026-11-21', 'new'),
(14, 5, '2026-09-12', 'delivered'),
(15, 8, '2026-11-28', 'new'),
(16, 11, '2026-12-01', 'new');

INSERT INTO order_items VALUES (1, 1, 1, 65000),
(1, 2, 1, 1200),
(2, 5, 4, 4500),
(3, 7, 1, 21000),
(4, 2, 2, 1200),
(4, 6, 1, 2300),
(5, 4, 1, 15000),
(5, 5, 2, 4500),
(6, 1, 1, 64000),
(7, 2, 3, 1200),
(7, 8, 2, 3000),
(8, 10, 1, 5600),
(8, 16, 2, 450),
(9, 13, 1, 18500),
(10, 18, 1, 32000),
(11, 12, 1, 6400),
(11, 19, 3, 1500),
(12, 14, 2, 7800),
(13, 17, 1, 54000),
(14, 11, 1, 27000),
(14, 9, 2, 900),
(15, 20, 1, 6900),
(15, 6, 2, 2300),
(16, 10, 1, 5500);

INSERT INTO employees VALUES (1, 'Ольга', NULL, 'Руководство', 250000, '2019-03-01'),
(2, 'Павел', 1, 'Продажи', 140000, '2020-06-15'),
(3, 'Роман', 1, 'Склад', 120000, '2020-09-01'),
(4, 'Светлана', 2, 'Продажи', 90000, '2021-02-10'),
(5, 'Тимур', 2, 'Продажи', 85000, '2022-04-18'),
(6, 'Ульяна', 3, 'Склад', 70000, '2021-11-23'),
(7, 'Фёдор', 3, 'Склад', 65000, '2023-01-09'),
(8, 'Харитон', 2, 'Продажи', 95000, '2023-07-30'),
(9, 'Цветана', 1, 'Бухгалтерия', 110000, '2020-12-07'),
(10, 'Шамиль', 9, 'Бухгалтерия', 75000, '2024-05-20');

CREATE INDEX idx_products_name ON products (name);

CREATE VIEW v_new_orders AS SELECT id, customer_id, order_date FROM orders WHERE status = 'new';

