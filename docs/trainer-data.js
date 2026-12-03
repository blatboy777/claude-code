// Тренажёр «Набивка руки»: расширенная учебная база, темы, генераторы задач и справочник синтаксиса.
// Генератор темы — функция (r) → { q, sql, hint, mode?, check?, ordered?, tests?, names? }.
//   q — условие, sql — эталонное решение, hint — подсказка 1-го уровня (какую команду использовать),
//   mode: 'select' (по умолчанию) | 'state' (сравниваются данные после запроса через check) | 'tests' (CREATE TABLE),
//   ordered — порядок строк важен, names — обязательные имена колонок (для задач на псевдонимы).
(function () {
'use strict';

// ---------------- База ----------------
var CUSTOMERS = [
  [1, 'Анна', 'Москва', 'anna@mail.ru'], [2, 'Борис', 'Казань', null], [3, 'Вера', 'Москва', 'vera@mail.ru'],
  [4, 'Глеб', 'Сочи', 'gleb@mail.ru'], [5, 'Дина', 'Казань', 'dina@mail.ru'], [6, 'Егор', 'Москва', null],
  [7, 'Жанна', 'Омск', 'zhanna@yandex.ru'], [8, 'Захар', 'Сочи', 'zahar@mail.ru'], [9, 'Ирина', 'Пермь', null],
  [10, 'Кирилл', 'Омск', 'kirill@yandex.ru'], [11, 'Лиля', 'Казань', 'lilya@mail.ru'], [12, 'Марат', 'Пермь', 'marat@yandex.ru']
];
var PRODUCTS = [
  [1, 'Ноутбук', 'Электроника', 65000, 5], [2, 'Мышь', 'Электроника', 1200, 40], [3, 'Клавиатура', 'Электроника', 3500, 0],
  [4, 'Стол', 'Мебель', 15000, 3], [5, 'Стул', 'Мебель', 4500, 12], [6, 'Лампа', 'Освещение', 2300, 8],
  [7, 'Монитор', 'Электроника', 21000, 7], [8, 'Полка', 'Мебель', 3000, 10], [9, 'Подставка', null, 900, 15],
  [10, 'Наушники', 'Электроника', 5600, 22], [11, 'Шкаф', 'Мебель', 27000, 2], [12, 'Торшер', 'Освещение', 6400, 4],
  [13, 'Кресло', 'Мебель', 18500, 6], [14, 'Колонка', 'Электроника', 7800, 9], [15, 'Люстра', 'Освещение', 12300, 1],
  [16, 'Коврик', null, 450, 30], [17, 'Диван', 'Мебель', 54000, 11], [18, 'Планшет', 'Электроника', 32000, 13],
  [19, 'Ночник', 'Освещение', 1500, 25], [20, 'Тумба', 'Мебель', 6900, 14]
];
var ORDERS = [
  [1, 1, '2026-09-03', 'delivered'], [2, 1, '2026-10-15', 'delivered'], [3, 2, '2026-10-20', 'cancelled'],
  [4, 3, '2026-11-02', 'delivered'], [5, 5, '2026-11-10', 'new'], [6, 3, '2026-11-18', 'new'],
  [7, 1, '2026-11-25', 'new'], [8, 7, '2026-08-14', 'delivered'], [9, 8, '2026-09-21', 'delivered'],
  [10, 10, '2026-10-05', 'cancelled'], [11, 11, '2026-10-30', 'delivered'], [12, 7, '2026-11-07', 'delivered'],
  [13, 12, '2026-11-21', 'new'], [14, 5, '2026-09-12', 'delivered'], [15, 8, '2026-11-28', 'new'], [16, 11, '2026-12-01', 'new']
];
var ITEMS = [
  [1, 1, 1, 65000], [1, 2, 1, 1200], [2, 5, 4, 4500], [3, 7, 1, 21000], [4, 2, 2, 1200], [4, 6, 1, 2300],
  [5, 4, 1, 15000], [5, 5, 2, 4500], [6, 1, 1, 64000], [7, 2, 3, 1200], [7, 8, 2, 3000], [8, 10, 1, 5600],
  [8, 16, 2, 450], [9, 13, 1, 18500], [10, 18, 1, 32000], [11, 12, 1, 6400], [11, 19, 3, 1500], [12, 14, 2, 7800],
  [13, 17, 1, 54000], [14, 11, 1, 27000], [14, 9, 2, 900], [15, 20, 1, 6900], [15, 6, 2, 2300], [16, 10, 1, 5500]
];
var EMPLOYEES = [
  [1, 'Ольга', null, 'Руководство', 250000, '2019-03-01'], [2, 'Павел', 1, 'Продажи', 140000, '2020-06-15'],
  [3, 'Роман', 1, 'Склад', 120000, '2020-09-01'], [4, 'Светлана', 2, 'Продажи', 90000, '2021-02-10'],
  [5, 'Тимур', 2, 'Продажи', 85000, '2022-04-18'], [6, 'Ульяна', 3, 'Склад', 70000, '2021-11-23'],
  [7, 'Фёдор', 3, 'Склад', 65000, '2023-01-09'], [8, 'Харитон', 2, 'Продажи', 95000, '2023-07-30'],
  [9, 'Цветана', 1, 'Бухгалтерия', 110000, '2020-12-07'], [10, 'Шамиль', 9, 'Бухгалтерия', 75000, '2024-05-20']
];
function lit(v) { return v === null ? 'NULL' : typeof v === 'number' ? String(v) : "'" + String(v).replace(/'/g, "''") + "'"; }
function inserts(t, rows) { return 'INSERT INTO ' + t + ' VALUES ' + rows.map(function (r) { return '(' + r.map(lit).join(', ') + ')'; }).join(',\n') + ';\n'; }
var SCHEMA =
  'CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT, email TEXT);\n' +
  'CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT, price DECIMAL(10,2) NOT NULL, stock INTEGER NOT NULL DEFAULT 0);\n' +
  'CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id), order_date TEXT NOT NULL, status TEXT NOT NULL);\n' +
  'CREATE TABLE order_items (order_id INTEGER REFERENCES orders(id), product_id INTEGER REFERENCES products(id), qty INTEGER NOT NULL, price DECIMAL(10,2) NOT NULL);\n' +
  'CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT NOT NULL, manager_id INTEGER REFERENCES employees(id), dept TEXT, salary INTEGER, hired TEXT);\n' +
  'CREATE TABLE archived_orders (id INTEGER, customer_id INTEGER, order_date TEXT, status TEXT);\n' +
  'CREATE TABLE contacts (name TEXT, email TEXT);\n' +
  inserts('customers', CUSTOMERS) + inserts('products', PRODUCTS) + inserts('orders', ORDERS) +
  inserts('order_items', ITEMS) + inserts('employees', EMPLOYEES) +
  'CREATE INDEX idx_products_name ON products (name);\n' +
  "CREATE VIEW v_new_orders AS SELECT id, customer_id, order_date FROM orders WHERE status = 'new';\n";

var TABLES_INFO = [
  ['customers', 'клиенты', 'id, name (имя), city (город), email'],
  ['products', 'товары', 'id, name (название), category (категория), price (цена), stock (остаток на складе)'],
  ['orders', 'заказы', 'id, customer_id (→ customers.id), order_date (дата), status: new / delivered / cancelled'],
  ['order_items', 'позиции заказов', 'order_id (→ orders.id), product_id (→ products.id), qty (штук), price (цена на момент покупки)'],
  ['employees', 'сотрудники', 'id, name, manager_id (→ employees.id, руководитель), dept (отдел), salary (зарплата), hired (дата найма)'],
  ['archived_orders', 'архив заказов (пустая)', 'id, customer_id, order_date, status'],
  ['contacts', 'контакты (пустая)', 'name, email']
];

// ---------------- Пулы значений ----------------
function col(rows, i) { return rows.map(function (r) { return r[i]; }); }
function uniq(a) { var s = {}, o = []; a.forEach(function (x) { if (x !== null && !s[x]) { s[x] = 1; o.push(x); } }); return o; }
var CITIES = uniq(col(CUSTOMERS, 2));
var CATS = uniq(col(PRODUCTS, 2));
var DEPTS = uniq(col(EMPLOYEES, 3));
var STATUSES = ['new', 'delivered', 'cancelled'];
var ST_RU = { 'new': 'новый', delivered: 'доставлен', cancelled: 'отменён' };
var PRICES = [1000, 1500, 2000, 3000, 4000, 5000, 7000, 10000, 15000, 20000, 30000];
var STOCKS = [3, 5, 8, 10, 12, 15, 20];
var SALARIES = [70000, 80000, 90000, 100000, 120000];
var MONTHS = [['2026-08', 'август'], ['2026-09', 'сентябрь'], ['2026-10', 'октябрь'], ['2026-11', 'ноябрь']];
var DATES = ['2026-09-01', '2026-09-15', '2026-10-01', '2026-10-15', '2026-11-01', '2026-11-15'];
var NEW_PEOPLE = [['Нина', 'nina'], ['Олег', 'oleg'], ['Полина', 'polina'], ['Руслан', 'ruslan'], ['София', 'sofia'], ['Тарас', 'taras'], ['Ульяна', 'ulyana'], ['Филипп', 'filipp']];
var NEW_PRODUCTS = [['Сканер', 'Электроника'], ['Комод', 'Мебель'], ['Бра', 'Освещение'], ['Роутер', 'Электроника'], ['Табурет', 'Мебель'], ['Гирлянда', 'Освещение']];
var DOMAINS = ['mail.ru', 'yandex.ru'];
var PCOLS = { name: 'название', category: 'категория', price: 'цена', stock: 'остаток' };

// ---------------- Шаблоны ----------------
function S(q, sql, hint, o) { var t = { q: q, sql: sql, hint: hint }; if (o) for (var k in o) t[k] = o[k]; return t; }
function St(q, sql, check, hint) { return { q: q, sql: sql, check: check, hint: hint, mode: 'state' }; }
function cmpWord(op) { return { '>': 'дороже', '<': 'дешевле', '>=': 'не дешевле', '<=': 'не дороже' }[op]; }

var TOPICS = [
// ===== Основы =====
{ id: 'select', title: 'SELECT', group: 'Основы', gens: [
  function (r) { var t = r.pick(['customers', 'products', 'orders', 'employees']); return S('Выведите все колонки таблицы ' + t + '.', 'SELECT * FROM ' + t, 'SELECT со звёздочкой * — значит «все колонки».'); },
  function (r) {
    var m = r.pick([['customers', ['name', 'city', 'email']], ['products', ['name', 'category', 'price', 'stock']], ['orders', ['id', 'order_date', 'status']], ['employees', ['name', 'dept', 'salary', 'hired']]]);
    var cs = r.sample(m[1], r.int(2, Math.min(3, m[1].length)));
    return S('Выведите колонки ' + cs.join(', ') + ' из таблицы ' + m[0] + '.', 'SELECT ' + cs.join(', ') + ' FROM ' + m[0], 'После SELECT перечислите колонки через запятую, после FROM — таблицу.');
  },
  function (r) { var m = r.pick([['customers', 'city'], ['products', 'name'], ['employees', 'name'], ['orders', 'order_date']]); return S('Выведите только колонку ' + m[1] + ' таблицы ' + m[0] + '.', 'SELECT ' + m[1] + ' FROM ' + m[0], 'SELECT одна_колонка FROM таблица.'); },
  function (r) { return S('Выведите название товара и стоимость всего его остатка на складе (цена × остаток).', 'SELECT name, price * stock FROM products', 'В SELECT можно считать: price * stock.'); },
  function (r) { var p = r.pick([10, 20, 25, 50]); return S('Выведите название товара и его цену со скидкой ' + p + '%.', 'SELECT name, price * ' + (1 - p / 100) + ' FROM products', 'Цена со скидкой ' + p + '% = price * ' + (1 - p / 100) + '.'); }
] },
{ id: 'distinct', title: 'SELECT DISTINCT', group: 'Основы', gens: [
  function (r) { var m = r.pick([['customers', 'city', 'города клиентов'], ['products', 'category', 'категории товаров'], ['orders', 'status', 'статусы заказов'], ['employees', 'dept', 'отделы сотрудников'], ['orders', 'customer_id', 'customer_id из заказов']]); return S('Выведите ' + m[2] + ' без повторов.', 'SELECT DISTINCT ' + m[1] + ' FROM ' + m[0], 'DISTINCT сразу после SELECT убирает повторы.'); },
  function (r) { var p = r.pick(PRICES.slice(2, 9)); return S('Какие разные категории есть у товаров дороже ' + p + '? Без повторов.', 'SELECT DISTINCT category FROM products WHERE price > ' + p, 'SELECT DISTINCT … FROM … WHERE price > ' + p + '.'); },
  function (r) { var m = r.pick([['customers', 'city', 'городов у клиентов'], ['products', 'category', 'категорий у товаров (NULL не считается)'], ['employees', 'dept', 'отделов у сотрудников']]); return S('Сколько разных ' + m[2] + '? Одно число.', 'SELECT COUNT(DISTINCT ' + m[1] + ') FROM ' + m[0], 'COUNT(DISTINCT колонка) — количество разных значений.'); },
  function (r) { var s = r.pick(STATUSES); return S("Какие клиенты (customer_id) делали заказы со статусом '" + s + "'? Без повторов.", "SELECT DISTINCT customer_id FROM orders WHERE status = '" + s + "'", 'DISTINCT + WHERE.'); }
] },
{ id: 'where', title: 'WHERE', group: 'Основы', gens: [
  function (r) { var op = r.pick(['>', '<', '>=', '<=']), p = r.pick(PRICES); return S('Выведите название и цену товаров ' + cmpWord(op) + ' ' + p + '.', 'SELECT name, price FROM products WHERE price ' + op + ' ' + p, 'WHERE price ' + op + ' число. Числа пишутся без кавычек.'); },
  function (r) { var c = r.pick(CITIES); return S('Выведите имена клиентов из города ' + c + '.', "SELECT name FROM customers WHERE city = '" + c + "'", "Текст — в одинарных кавычках: city = '" + c + "'."); },
  function (r) { var c = r.pick(CATS); return S('Выведите название и цену товаров категории «' + c + '».', "SELECT name, price FROM products WHERE category = '" + c + "'", "WHERE category = '…' — регистр букв важен."); },
  function (r) { var s = r.pick(STATUSES); return S("Выведите номер и дату заказов со статусом '" + s + "'.", "SELECT id, order_date FROM orders WHERE status = '" + s + "'", "WHERE status = '" + s + "'."); },
  function (r) { var d = r.pick(DEPTS); return S('Выведите имена и зарплаты сотрудников отдела «' + d + '».', "SELECT name, salary FROM employees WHERE dept = '" + d + "'", "WHERE dept = '…'."); },
  function (r) { var c = r.pick(CATS); return S('Выведите названия товаров, у которых категория не «' + c + '» (товары без категории не нужны).', "SELECT name FROM products WHERE category <> '" + c + "'", '«Не равно» — это <> (или !=).'); },
  function (r) { var n = r.int(1, 12); return S('Выведите имя и город клиента с id = ' + n + '.', 'SELECT name, city FROM customers WHERE id = ' + n, 'WHERE id = число.'); },
  function (r) { var n = r.pick(STOCKS); return S('Выведите товары (название, остаток), которых на складе меньше ' + n + ' штук.', 'SELECT name, stock FROM products WHERE stock < ' + n, 'WHERE stock < ' + n + '.'); }
] },
{ id: 'orderby', title: 'ORDER BY', group: 'Основы', gens: [
  function (r) { var d = r.pick([['', 'от дешёвых к дорогим'], [' DESC', 'от дорогих к дешёвым']]); return S('Выведите название и цену всех товаров ' + d[1] + '.', 'SELECT name, price FROM products ORDER BY price' + d[0], 'ORDER BY price' + (d[0] ? ' DESC — по убыванию.' : ' — по возрастанию (ASC по умолчанию).'), { ordered: true }); },
  function (r) { var d = r.pick([['', 'по алфавиту'], [' DESC', 'в обратном алфавитном порядке']]); return S('Выведите имена всех клиентов ' + d[1] + '.', 'SELECT name FROM customers ORDER BY name' + d[0], 'ORDER BY name' + d[0] + '.', { ordered: true }); },
  function (r) { var d = r.pick([['salary DESC', 'от самой высокой зарплаты к самой низкой', 'salary'], ['hired', 'от давно работающих к новичкам', 'hired']]); return S('Выведите имя и ' + d[2] + ' сотрудников ' + d[1] + '.', 'SELECT name, ' + d[2] + ' FROM employees ORDER BY ' + d[0], 'ORDER BY ' + d[0] + '.', { ordered: true }); },
  function (r) { return S('Выведите город и имя клиентов: сначала по городу (А→Я), внутри города — по имени (А→Я).', 'SELECT city, name FROM customers ORDER BY city, name', 'ORDER BY первая_колонка, вторая_колонка.', { ordered: true }); },
  function (r) { var c = r.pick(CATS), d = r.pick([['', 'от дешёвых к дорогим'], [' DESC', 'от дорогих к дешёвым']]); return S('Выведите название и цену товаров категории «' + c + '» ' + d[1] + '.', "SELECT name, price FROM products WHERE category = '" + c + "' ORDER BY price" + d[0], 'Сначала WHERE, потом ORDER BY.', { ordered: true }); },
  function (r) { return S('Выведите номер и дату всех заказов, от самых новых к самым старым.', 'SELECT id, order_date FROM orders ORDER BY order_date DESC', 'Даты в формате ГГГГ-ММ-ДД сортируются как обычный текст. DESC — по убыванию.', { ordered: true }); }
] },
{ id: 'andornot', title: 'AND, OR, NOT', group: 'Основы', gens: [
  function (r) { var c = r.pick(CATS), p = r.pick(PRICES.slice(0, 8)); return S('Выведите названия товаров категории «' + c + '» дороже ' + p + '.', "SELECT name FROM products WHERE category = '" + c + "' AND price > " + p, 'Два условия одновременно — AND.'); },
  function (r) { var cs = r.sample(CITIES, 2); return S('Выведите имена клиентов из городов ' + cs[0] + ' или ' + cs[1] + '.', "SELECT name FROM customers WHERE city = '" + cs[0] + "' OR city = '" + cs[1] + "'", 'Хотя бы одно из условий — OR.'); },
  function (r) { var c = r.pick(CITIES); return S('Выведите имена клиентов НЕ из города ' + c + ' (используйте NOT).', "SELECT name FROM customers WHERE NOT city = '" + c + "'", "WHERE NOT city = '…'."); },
  function (r) { var cs = r.sample(CATS, 2), p = r.pick([2000, 3000, 5000, 7000]); return S('Выведите товары (название, цена) категорий «' + cs[0] + '» или «' + cs[1] + '», которые дороже ' + p + '.', "SELECT name, price FROM products WHERE (category = '" + cs[0] + "' OR category = '" + cs[1] + "') AND price > " + p, 'AND выполняется раньше OR — нужны скобки вокруг OR.'); },
  function (r) { var d = r.pick(DEPTS.slice(1)), s = r.pick(SALARIES); return S('Выведите сотрудников отдела «' + d + '» с зарплатой больше ' + s + '.', "SELECT name FROM employees WHERE dept = '" + d + "' AND salary > " + s, 'dept = … AND salary > ….'); },
  function (r) { var p = r.pick([1000, 1500, 2000]), n = r.pick([3, 5]); return S('Выведите товары, которые дешевле ' + p + ' ИЛИ которых на складе меньше ' + n + ' штук.', 'SELECT name FROM products WHERE price < ' + p + ' OR stock < ' + n, 'price < … OR stock < ….'); }
] },
{ id: 'null', title: 'NULL: IS NULL / IS NOT NULL', group: 'Основы', gens: [
  function (r) { return S('Выведите имена клиентов, у которых не указан email.', 'SELECT name FROM customers WHERE email IS NULL', 'Сравнивать с NULL через = нельзя — только IS NULL.'); },
  function (r) { return S('Выведите имена и email клиентов, у которых email указан.', 'SELECT name, email FROM customers WHERE email IS NOT NULL', 'IS NOT NULL.'); },
  function (r) { return S('Выведите товары без категории.', 'SELECT name FROM products WHERE category IS NULL', 'category IS NULL.'); },
  function (r) { return S('Выведите имя сотрудника, у которого нет руководителя (manager_id пустой).', 'SELECT name FROM employees WHERE manager_id IS NULL', 'manager_id IS NULL.'); },
  function (r) { return S('Сколько клиентов без email? Одно число.', 'SELECT COUNT(*) FROM customers WHERE email IS NULL', 'COUNT(*) + WHERE email IS NULL.'); },
  function (r) { var c = r.pick(['Москва', 'Казань', 'Пермь']); return S('Выведите клиентов из города ' + c + ', у которых указан email.', "SELECT name FROM customers WHERE city = '" + c + "' AND email IS NOT NULL", 'city = … AND email IS NOT NULL.'); }
] },
{ id: 'limit', title: 'LIMIT (TOP)', group: 'Основы', gens: [
  function (r) { var n = r.int(1, 5); return S('Выведите ' + n + ' самых дорогих товара(ов): название и цену.', 'SELECT name, price FROM products ORDER BY price DESC LIMIT ' + n, 'ORDER BY price DESC, затем LIMIT ' + n + ' в самом конце.', { ordered: true }); },
  function (r) { var n = r.int(1, 5); return S('Выведите ' + n + ' самых дешёвых товара(ов): название и цену.', 'SELECT name, price FROM products ORDER BY price LIMIT ' + n, 'ORDER BY price + LIMIT.', { ordered: true }); },
  function (r) { var n = r.int(2, 5); return S('Выведите ' + n + ' самых новых заказа(ов): номер и дату.', 'SELECT id, order_date FROM orders ORDER BY order_date DESC LIMIT ' + n, 'ORDER BY order_date DESC LIMIT ' + n + '.', { ordered: true }); },
  function (r) { var n = r.int(1, 4); return S('Выведите ' + n + ' сотрудника(ов) с самой высокой зарплатой: имя и зарплату.', 'SELECT name, salary FROM employees ORDER BY salary DESC LIMIT ' + n, 'ORDER BY salary DESC LIMIT.', { ordered: true }); },
  function (r) { var n = r.int(2, 4); return S('Выведите первых ' + n + ' клиентов по алфавиту.', 'SELECT name FROM customers ORDER BY name LIMIT ' + n, 'ORDER BY name LIMIT ' + n + '.', { ordered: true }); },
  function (r) { var k = r.int(2, 4), n = r.int(2, 3); return S('Пропустите ' + k + ' самых дешёвых товара и выведите следующие ' + n + ' (название, цена) по возрастанию цены.', 'SELECT name, price FROM products ORDER BY price LIMIT ' + n + ' OFFSET ' + k, 'LIMIT ' + n + ' OFFSET ' + k + ' — «взять ' + n + ', пропустив ' + k + '».', { ordered: true }); }
] },
{ id: 'like', title: 'LIKE и шаблоны', group: 'Основы', gens: [
  function (r) { var t = r.pick([['products', 'товаров'], ['customers', 'клиентов']]), l = r.pick('АБВГДЖЗИКЛМНОПСТ'.split('')); return S('Выведите имена/названия ' + t[1] + ', которые начинаются на «' + l + '».', 'SELECT name FROM ' + t[0] + " WHERE name LIKE '" + l + "%'", "LIKE '" + l + "%' — % значит «любые символы дальше»."); },
  function (r) { var l = r.pick(['а', 'к', 'р', 'ь', 'л', 'с', 'ш', 'н']); return S('Выведите товары, название которых заканчивается на «' + l + '».', "SELECT name FROM products WHERE name LIKE '%" + l + "'", "LIKE '%" + l + "' — % стоит перед буквой."); },
  function (r) { var s = r.pick(['ол', 'ан', 'ер', 'ст', 'ка', 'ор', 'ан']); return S('Выведите товары, в названии которых встречается «' + s + '».', "SELECT name FROM products WHERE name LIKE '%" + s + "%'", "LIKE '%" + s + "%' — % с обеих сторон."); },
  function (r) { var d = r.pick(DOMAINS); return S('Выведите имена и email клиентов с почтой на ' + d + '.', "SELECT name, email FROM customers WHERE email LIKE '%@" + d + "'", "LIKE '%@" + d + "'."); },
  function (r) { var n = r.pick([4, 5, 6]); return S('Выведите имена клиентов, состоящие ровно из ' + n + ' букв (используйте _).', "SELECT name FROM customers WHERE name LIKE '" + new Array(n + 1).join('_') + "'", '_ — ровно один любой символ. Нужно ' + n + ' подчёркиваний.'); },
  function (r) { var l = r.pick(['К', 'П', 'С', 'Т', 'Л']); return S('Выведите товары, название которых НЕ начинается на «' + l + '».', "SELECT name FROM products WHERE name NOT LIKE '" + l + "%'", 'NOT LIKE.'); }
] },
{ id: 'in', title: 'IN', group: 'Основы', gens: [
  function (r) { var cs = r.sample(CITIES, r.int(2, 3)); return S('Выведите имена клиентов из городов: ' + cs.join(', ') + ' (используйте IN).', "SELECT name FROM customers WHERE city IN (" + cs.map(lit).join(', ') + ')', "city IN ('…', '…')."); },
  function (r) { var cs = r.sample(CATS, 2); return S('Выведите название и цену товаров категорий «' + cs[0] + '» и «' + cs[1] + '» (используйте IN).', "SELECT name, price FROM products WHERE category IN (" + cs.map(lit).join(', ') + ')', 'category IN (…).'); },
  function (r) { var cs = r.sample(CITIES, 2); return S('Выведите клиентов НЕ из городов ' + cs.join(' и ') + ' (используйте NOT IN).', "SELECT name FROM customers WHERE city NOT IN (" + cs.map(lit).join(', ') + ')', 'NOT IN (…).'); },
  function (r) { var ids = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20], 3).sort(function (a, b) { return a - b; }); return S('Выведите названия товаров с id ' + ids.join(', ') + '.', 'SELECT name FROM products WHERE id IN (' + ids.join(', ') + ')', 'id IN (…) — числа без кавычек.'); },
  function (r) { var ss = r.sample(STATUSES, 2); return S("Выведите номера заказов со статусом '" + ss[0] + "' или '" + ss[1] + "' (используйте IN).", "SELECT id FROM orders WHERE status IN (" + ss.map(lit).join(', ') + ')', 'status IN (…).'); }
] },
{ id: 'between', title: 'BETWEEN', group: 'Основы', gens: [
  function (r) { var a = r.pick(PRICES.slice(0, 6)), b = r.pick(PRICES.filter(function (x) { return x > a; })); return S('Выведите товары с ценой от ' + a + ' до ' + b + ' включительно: название и цену.', 'SELECT name, price FROM products WHERE price BETWEEN ' + a + ' AND ' + b, 'BETWEEN ' + a + ' AND ' + b + ' — обе границы включены.'); },
  function (r) { var a = r.pick([0, 2, 5, 8]), b = a + r.pick([5, 7, 10]); return S('Выведите товары с остатком от ' + a + ' до ' + b + ' штук включительно.', 'SELECT name, stock FROM products WHERE stock BETWEEN ' + a + ' AND ' + b, 'stock BETWEEN … AND ….'); },
  function (r) { var m = r.pick(MONTHS); return S('Выведите номер и дату заказов за ' + m[1] + ' 2026 года.', "SELECT id, order_date FROM orders WHERE order_date BETWEEN '" + m[0] + "-01' AND '" + m[0] + "-31'", "order_date BETWEEN '" + m[0] + "-01' AND '" + m[0] + "-31' — даты в кавычках."); },
  function (r) { var a = r.pick([60000, 70000, 80000]), b = a + r.pick([20000, 30000, 50000]); return S('Выведите сотрудников с зарплатой от ' + a + ' до ' + b + ': имя и зарплату.', 'SELECT name, salary FROM employees WHERE salary BETWEEN ' + a + ' AND ' + b, 'salary BETWEEN … AND ….'); },
  function (r) { var a = r.pick([2000, 3000]), b = r.pick([15000, 20000, 30000]); return S('Выведите товары с ценой НЕ в диапазоне от ' + a + ' до ' + b + '.', 'SELECT name, price FROM products WHERE price NOT BETWEEN ' + a + ' AND ' + b, 'NOT BETWEEN.'); }
] },
{ id: 'alias', title: 'Псевдонимы (AS)', group: 'Основы', gens: [
  function (r) { return S('Выведите название и цену товаров, но колонки назовите «товар» и «цена».', 'SELECT name AS товар, price AS цена FROM products', 'колонка AS новое_имя.', { names: ['товар', 'цена'] }); },
  function (r) { return S('Выведите имя и город клиентов под именами колонок «клиент» и «город».', 'SELECT name AS клиент, city AS город FROM customers', 'name AS клиент.', { names: ['клиент', 'город'] }); },
  function (r) { return S('Выведите название товара и стоимость остатка (price * stock) — вторую колонку назовите «стоимость».', 'SELECT name, price * stock AS стоимость FROM products', 'Выражению тоже можно дать имя: price * stock AS стоимость.', { names: ['name', 'стоимость'] }); },
  function (r) { return S('Сколько всего товаров? Колонку с ответом назовите «всего».', 'SELECT COUNT(*) AS всего FROM products', 'COUNT(*) AS всего.', { names: ['всего'] }); },
  function (r) { var c = r.pick(CITIES); return S('Используя псевдоним таблицы c (FROM customers c), выведите c.name клиентов из города ' + c + '.', "SELECT c.name FROM customers c WHERE c.city = '" + c + "'", 'FROM customers c — теперь можно писать c.name, c.city.'); }
] },
// ===== Изменение данных =====
{ id: 'insert', title: 'INSERT INTO', group: 'Изменение данных', gens: [
  function (r) { var p = r.pick(NEW_PEOPLE), c = r.pick(CITIES), d = r.pick(DOMAINS); return St('Добавьте клиента: имя ' + p[0] + ', город ' + c + ', email ' + p[1] + '@' + d + '.', "INSERT INTO customers (name, city, email) VALUES ('" + p[0] + "', '" + c + "', '" + p[1] + '@' + d + "')", 'SELECT name, city, email FROM customers', 'INSERT INTO customers (name, city, email) VALUES (…, …, …). id заполнится сам.'); },
  function (r) { var p = r.pick(NEW_PEOPLE), c = r.pick(CITIES); return St('Добавьте клиента ' + p[0] + ' из города ' + c + ' без email (укажите только имя и город).', "INSERT INTO customers (name, city) VALUES ('" + p[0] + "', '" + c + "')", 'SELECT name, city, email FROM customers', 'Перечислите только нужные колонки: (name, city).'); },
  function (r) { var p = r.pick(NEW_PRODUCTS), pr = r.int(5, 60) * 100, s = r.int(1, 30); return St('Добавьте товар «' + p[0] + '» категории «' + p[1] + '», цена ' + pr + ', остаток ' + s + '.', "INSERT INTO products (name, category, price, stock) VALUES ('" + p[0] + "', '" + p[1] + "', " + pr + ', ' + s + ')', 'SELECT name, category, price, stock FROM products', 'INSERT INTO products (name, category, price, stock) VALUES (…).'); },
  function (r) { var ps = r.sample(NEW_PEOPLE, 2), cs = [r.pick(CITIES), r.pick(CITIES)]; return St('Одним запросом добавьте двух клиентов без email: ' + ps[0][0] + ' (' + cs[0] + ') и ' + ps[1][0] + ' (' + cs[1] + ').', "INSERT INTO customers (name, city) VALUES ('" + ps[0][0] + "', '" + cs[0] + "'), ('" + ps[1][0] + "', '" + cs[1] + "')", 'SELECT name, city, email FROM customers', 'VALUES (…), (…) — несколько строк через запятую.'); },
  function (r) { var p = r.pick(NEW_PRODUCTS), pr = r.int(5, 60) * 100; return St('Добавьте товар «' + p[0] + '» категории «' + p[1] + '» с ценой ' + pr + '. Остаток не указывайте — подставится значение по умолчанию.', "INSERT INTO products (name, category, price) VALUES ('" + p[0] + "', '" + p[1] + "', " + pr + ')', 'SELECT name, category, price, stock FROM products', 'Не указанная колонка получит DEFAULT.'); }
] },
{ id: 'update', title: 'UPDATE', group: 'Изменение данных', gens: [
  function (r) { var c = r.pick(CUSTOMERS), city = r.pick(CITIES.filter(function (x) { return x !== c[2]; })); return St(c[1] + ' переехал(а) в город ' + city + '. Обновите город.', "UPDATE customers SET city = '" + city + "' WHERE name = '" + c[1] + "'", 'SELECT id, city FROM customers', "UPDATE customers SET city = '…' WHERE name = '…'. Не забудьте WHERE!"); },
  function (r) { var c = r.pick(CATS), p = r.pick([5, 10, 20]); return St('Поднимите цены всех товаров категории «' + c + '» на ' + p + '%.', 'UPDATE products SET price = price * ' + (1 + p / 100) + " WHERE category = '" + c + "'", 'SELECT id, price FROM products', 'SET price = price * ' + (1 + p / 100) + ' — справа можно использовать старое значение.'); },
  function (r) { var p = r.pick(PRODUCTS), n = r.int(0, 50); if (n === p[4]) n++; return St('Установите остаток товара «' + p[1] + '» равным ' + n + '.', 'UPDATE products SET stock = ' + n + " WHERE name = '" + p[1] + "'", 'SELECT id, stock FROM products', 'SET stock = … WHERE name = ….'); },
  function (r) { var c = r.pick(CUSTOMERS.filter(function (x) { return !x[3]; })), d = r.pick(DOMAINS), m = { 'Борис': 'boris', 'Егор': 'egor', 'Ирина': 'irina' }[c[1]]; return St('Клиент ' + c[1] + ' сообщил email: ' + m + '@' + d + '. Сохраните его.', "UPDATE customers SET email = '" + m + '@' + d + "' WHERE name = '" + c[1] + "'", 'SELECT id, email FROM customers', 'UPDATE customers SET email = … WHERE ….'); },
  function (r) { var o = r.pick(ORDERS.filter(function (x) { return x[3] === 'new'; })), s = r.pick(['delivered', 'cancelled']); return St('Заказ №' + o[0] + " теперь имеет статус '" + s + "'. Обновите.", "UPDATE orders SET status = '" + s + "' WHERE id = " + o[0], 'SELECT id, status FROM orders', 'WHERE id = ' + o[0] + '.'); },
  function (r) { var d = r.pick(DEPTS.slice(1)), n = r.pick([5000, 10000, 15000]); return St('Повысьте зарплату всем сотрудникам отдела «' + d + '» на ' + n + '.', 'UPDATE employees SET salary = salary + ' + n + " WHERE dept = '" + d + "'", 'SELECT id, salary FROM employees', 'SET salary = salary + ' + n + '.'); },
  function (r) { return St("Все новые заказы (status = 'new') отметьте как доставленные ('delivered').", "UPDATE orders SET status = 'delivered' WHERE status = 'new'", 'SELECT id, status FROM orders', "SET status = 'delivered' WHERE status = 'new'."); }
] },
{ id: 'delete', title: 'DELETE', group: 'Изменение данных', gens: [
  function (r) { return St("Удалите все отменённые заказы (status = 'cancelled').", "DELETE FROM orders WHERE status = 'cancelled'", 'SELECT id FROM orders', 'DELETE FROM orders WHERE ….'); },
  function (r) { var n = r.pick([2, 3, 5, 6]); return St('Удалите товары, которых на складе меньше ' + n + ' штук.', 'DELETE FROM products WHERE stock < ' + n, 'SELECT id FROM products', 'DELETE FROM products WHERE stock < ' + n + '.'); },
  function (r) { var c = r.pick(['Глеб', 'Егор', 'Ирина']); return St('Удалите клиента ' + c + '.', "DELETE FROM customers WHERE name = '" + c + "'", 'SELECT id FROM customers', "WHERE name = '" + c + "'."); },
  function (r) { var c = r.pick(CATS), p = r.pick([3000, 5000, 7000, 10000]); return St('Удалите товары категории «' + c + '» дешевле ' + p + '.', "DELETE FROM products WHERE category = '" + c + "' AND price < " + p, 'SELECT id FROM products', 'Два условия через AND.'); },
  function (r) { var y = r.pick(['2022-01-01', '2023-01-01']); return St('Удалите сотрудников, нанятых начиная с ' + y + ' (включительно).', "DELETE FROM employees WHERE hired >= '" + y + "'", 'SELECT id FROM employees', "WHERE hired >= '" + y + "'."); },
  function (r) { return St('Удалите все строки из таблицы order_items (таблица должна остаться).', 'DELETE FROM order_items', 'SELECT COUNT(*) FROM order_items', 'DELETE без WHERE удаляет все строки — здесь это и нужно.'); }
] },
// ===== Функции и группировка =====
{ id: 'minmax', title: 'MIN и MAX', group: 'Функции и группировка', gens: [
  function (r) { var f = r.pick([['MAX', 'самую высокую'], ['MIN', 'самую низкую']]); return S('Найдите ' + f[1] + ' цену среди всех товаров.', 'SELECT ' + f[0] + '(price) FROM products', f[0] + '(price).'); },
  function (r) { var f = r.pick([['MAX', 'самого дорогого'], ['MIN', 'самого дешёвого']]), c = r.pick(CATS); return S('Найдите цену ' + f[1] + ' товара категории «' + c + '».', 'SELECT ' + f[0] + "(price) FROM products WHERE category = '" + c + "'", f[0] + '(price) + WHERE.'); },
  function (r) { var f = r.pick([['MIN', 'самого первого'], ['MAX', 'самого последнего']]); return S('Найдите дату ' + f[1] + ' заказа.', 'SELECT ' + f[0] + '(order_date) FROM orders', f[0] + ' работает и с датами.'); },
  function (r) { var d = r.pick(DEPTS.slice(1)); return S('Найдите максимальную зарплату в отделе «' + d + '».', "SELECT MAX(salary) FROM employees WHERE dept = '" + d + "'", 'MAX(salary) WHERE dept = ….'); },
  function (r) { return S('Выведите самую низкую и самую высокую цену товаров (две колонки).', 'SELECT MIN(price), MAX(price) FROM products', 'SELECT MIN(…), MAX(…).'); }
] },
{ id: 'count', title: 'COUNT', group: 'Функции и группировка', gens: [
  function (r) { var c = r.pick(CATS); return S('Сколько товаров в категории «' + c + '»?', "SELECT COUNT(*) FROM products WHERE category = '" + c + "'", 'COUNT(*) + WHERE.'); },
  function (r) { var c = r.pick(CITIES); return S('Сколько клиентов из города ' + c + '?', "SELECT COUNT(*) FROM customers WHERE city = '" + c + "'", 'COUNT(*) + WHERE.'); },
  function (r) { var s = r.pick(STATUSES); return S("Сколько заказов со статусом '" + s + "'?", "SELECT COUNT(*) FROM orders WHERE status = '" + s + "'", 'COUNT(*).'); },
  function (r) { return S('У скольких клиентов указан email? Используйте COUNT(колонка).', 'SELECT COUNT(email) FROM customers', 'COUNT(email) не считает NULL.'); },
  function (r) { var p = r.pick(PRICES.slice(2)); return S('Сколько товаров дороже ' + p + '?', 'SELECT COUNT(*) FROM products WHERE price > ' + p, 'COUNT(*) WHERE price > ….'); },
  function (r) { var d = r.pick(DEPTS.slice(1)); return S('Сколько сотрудников в отделе «' + d + '»?', "SELECT COUNT(*) FROM employees WHERE dept = '" + d + "'", 'COUNT(*) WHERE dept = ….'); }
] },
{ id: 'sumavg', title: 'SUM и AVG', group: 'Функции и группировка', gens: [
  function (r) { var c = r.pick(CATS); return S('Сколько всего штук товаров категории «' + c + '» на складе?', "SELECT SUM(stock) FROM products WHERE category = '" + c + "'", 'SUM(stock).'); },
  function (r) { var c = r.pick(CATS); return S('Какая средняя цена товаров категории «' + c + '»?', "SELECT AVG(price) FROM products WHERE category = '" + c + "'", 'AVG(price).'); },
  function (r) { var d = r.pick(DEPTS); return S('Сколько в сумме получают сотрудники отдела «' + d + '»?', "SELECT SUM(salary) FROM employees WHERE dept = '" + d + "'", 'SUM(salary).'); },
  function (r) { return S('Какая средняя зарплата всех сотрудников?', 'SELECT AVG(salary) FROM employees', 'AVG(salary).'); },
  function (r) { var o = r.int(1, 16); return S('Какая сумма заказа №' + o + '? Посчитайте по order_items: сумма qty × price.', 'SELECT SUM(qty * price) FROM order_items WHERE order_id = ' + o, 'SUM(qty * price) WHERE order_id = ' + o + '.'); },
  function (r) { var p = r.pick([2, 5, 6, 10]); return S('Сколько штук товара с id = ' + p + ' продано всего (по order_items)?', 'SELECT SUM(qty) FROM order_items WHERE product_id = ' + p, 'SUM(qty) WHERE product_id = ' + p + '.'); }
] },
{ id: 'groupby', title: 'GROUP BY', group: 'Функции и группировка', gens: [
  function (r) { return S('Сколько клиентов в каждом городе? Город и количество.', 'SELECT city, COUNT(*) FROM customers GROUP BY city', '«В каждом» — GROUP BY city.'); },
  function (r) { var f = r.pick([['COUNT(*)', 'Сколько товаров'], ['AVG(price)', 'Какая средняя цена'], ['SUM(stock)', 'Какой суммарный остаток'], ['MAX(price)', 'Какая максимальная цена'], ['MIN(price)', 'Какая минимальная цена']]); return S(f[1] + ' в каждой категории? (товары без категории — отдельной строкой)', 'SELECT category, ' + f[0] + ' FROM products GROUP BY category', 'SELECT category, ' + f[0] + ' … GROUP BY category.'); },
  function (r) { return S('Сколько заказов в каждом статусе?', 'SELECT status, COUNT(*) FROM orders GROUP BY status', 'GROUP BY status.'); },
  function (r) { return S('Сколько заказов у каждого клиента? customer_id и количество.', 'SELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id', 'GROUP BY customer_id.'); },
  function (r) { var f = r.pick([['AVG(salary)', 'средняя зарплата'], ['MAX(salary)', 'максимальная зарплата'], ['COUNT(*)', 'количество сотрудников'], ['SUM(salary)', 'фонд зарплаты']]); return S('Для каждого отдела выведите ' + f[1] + '.', 'SELECT dept, ' + f[0] + ' FROM employees GROUP BY dept', 'GROUP BY dept.'); },
  function (r) { return S('Сколько штук каждого товара продано? product_id и сумма qty.', 'SELECT product_id, SUM(qty) FROM order_items GROUP BY product_id', 'GROUP BY product_id + SUM(qty).'); },
  function (r) { return S('Сумма каждого заказа: order_id и сумма qty × price.', 'SELECT order_id, SUM(qty * price) FROM order_items GROUP BY order_id', 'GROUP BY order_id + SUM(qty * price).'); },
  function (r) { var p = r.pick([2000, 3000, 5000]); return S('Среди товаров дороже ' + p + ': сколько их в каждой категории?', 'SELECT category, COUNT(*) FROM products WHERE price > ' + p + ' GROUP BY category', 'WHERE идёт до GROUP BY.'); }
] },
{ id: 'having', title: 'HAVING', group: 'Функции и группировка', gens: [
  function (r) { var n = r.pick([1, 2]); return S('Выведите города, где больше ' + n + ' клиент(ов), и количество клиентов.', 'SELECT city, COUNT(*) FROM customers GROUP BY city HAVING COUNT(*) > ' + n, 'Условие на группу — HAVING COUNT(*) > ' + n + '.'); },
  function (r) { var n = r.pick([3, 4, 5]); return S('Выведите категории, в которых не меньше ' + n + ' товаров, и количество.', 'SELECT category, COUNT(*) FROM products GROUP BY category HAVING COUNT(*) >= ' + n, 'HAVING COUNT(*) >= ' + n + '.'); },
  function (r) { var s = r.pick([80000, 90000, 100000]); return S('Выведите отделы со средней зарплатой больше ' + s + ' и эту среднюю.', 'SELECT dept, AVG(salary) FROM employees GROUP BY dept HAVING AVG(salary) > ' + s, 'HAVING AVG(salary) > ….'); },
  function (r) { return S('Выведите customer_id клиентов, у которых больше одного заказа, и число заказов.', 'SELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id HAVING COUNT(*) > 1', 'GROUP BY customer_id HAVING COUNT(*) > 1.'); },
  function (r) { var n = r.pick([30, 40, 50, 60]); return S('Выведите категории, где суммарный остаток больше ' + n + ', и этот остаток.', 'SELECT category, SUM(stock) FROM products GROUP BY category HAVING SUM(stock) > ' + n, 'HAVING SUM(stock) > ' + n + '.'); },
  function (r) { var p = r.pick([2000, 3000, 4000]), n = r.pick([2, 3]); return S('Среди товаров дороже ' + p + ' найдите категории, где таких товаров не меньше ' + n + '.', 'SELECT category, COUNT(*) FROM products WHERE price > ' + p + ' GROUP BY category HAVING COUNT(*) >= ' + n, 'WHERE для строк, HAVING для групп.'); },
  function (r) { var n = r.pick([20000, 30000, 50000]); return S('Выведите заказы (order_id) на сумму больше ' + n + ' (сумма qty × price) и эту сумму.', 'SELECT order_id, SUM(qty * price) FROM order_items GROUP BY order_id HAVING SUM(qty * price) > ' + n, 'HAVING SUM(qty * price) > ' + n + '.'); }
] },
{ id: 'case', title: 'CASE', group: 'Функции и группировка', gens: [
  function (r) { var p = r.pick([3000, 5000, 10000]); return S("Для каждого товара выведите название и метку: 'дорогой', если цена от " + p + ", иначе 'доступный'.", "SELECT name, CASE WHEN price >= " + p + " THEN 'дорогой' ELSE 'доступный' END FROM products", 'CASE WHEN условие THEN … ELSE … END.'); },
  function (r) { return S("Для каждого товара: название и 'нет', если остаток 0; 'мало', если меньше 5; иначе 'много'.", "SELECT name, CASE WHEN stock = 0 THEN 'нет' WHEN stock < 5 THEN 'мало' ELSE 'много' END FROM products", 'Несколько WHEN подряд — проверяются сверху вниз.'); },
  function (r) { return S("Выведите номер заказа и статус по-русски: new → 'новый', delivered → 'доставлен', cancelled → 'отменён'.", "SELECT id, CASE status WHEN 'new' THEN 'новый' WHEN 'delivered' THEN 'доставлен' ELSE 'отменён' END FROM orders", "CASE status WHEN 'new' THEN 'новый' … END."); },
  function (r) { var a = r.pick([80000, 90000]), b = r.pick([120000, 140000]); return S("Для сотрудников: имя и уровень — 'junior' (зарплата меньше " + a + "), 'middle' (меньше " + b + "), иначе 'senior'.", "SELECT name, CASE WHEN salary < " + a + " THEN 'junior' WHEN salary < " + b + " THEN 'middle' ELSE 'senior' END FROM employees", 'Три уровня — два WHEN и ELSE.'); },
  function (r) { return S("Выведите имя клиента и 'есть почта' или 'нет почты' в зависимости от email.", "SELECT name, CASE WHEN email IS NULL THEN 'нет почты' ELSE 'есть почта' END FROM customers", 'CASE WHEN email IS NULL THEN … ELSE … END.'); }
] },
{ id: 'nullfunc', title: 'IFNULL и COALESCE', group: 'Функции и группировка', gens: [
  function (r) { var t = r.pick(['нет почты', 'не указан', '—']); return S("Выведите имя и email клиентов, а вместо NULL — '" + t + "'.", "SELECT name, COALESCE(email, '" + t + "') FROM customers", "COALESCE(email, '" + t + "') — первое не-NULL значение."); },
  function (r) { var t = r.pick(['Без категории', 'Прочее']); return S("Выведите название и категорию товаров, а вместо пустой категории — '" + t + "'.", "SELECT name, COALESCE(category, '" + t + "') FROM products", 'COALESCE (или IFNULL в SQLite/MySQL).'); },
  function (r) { return S('Выведите имя сотрудника и manager_id, а вместо NULL — 0.', 'SELECT name, COALESCE(manager_id, 0) FROM employees', 'COALESCE(manager_id, 0).'); },
  function (r) { var t = r.pick(['Без категории', 'Прочее']); return S("Сколько товаров в каждой категории? Пустую категорию покажите как '" + t + "'.", "SELECT COALESCE(category, '" + t + "'), COUNT(*) FROM products GROUP BY category", 'COALESCE в SELECT + GROUP BY.'); }
] },
// ===== Несколько таблиц =====
{ id: 'join', title: 'INNER JOIN', group: 'Несколько таблиц', gens: [
  function (r) { return S('Выведите номер каждого заказа и имя клиента.', 'SELECT o.id, c.name FROM orders o JOIN customers c ON c.id = o.customer_id', 'JOIN customers ON customers.id = orders.customer_id.'); },
  function (r) { var c = r.pick(['Москва', 'Казань', 'Сочи', 'Омск', 'Пермь']); return S('Выведите номер и дату заказов клиентов из города ' + c + '.', "SELECT o.id, o.order_date FROM orders o JOIN customers c ON c.id = o.customer_id WHERE c.city = '" + c + "'", 'JOIN + WHERE c.city = ….'); },
  function (r) { var o = r.int(1, 16); return S('Какие товары входят в заказ №' + o + '? Название и количество.', 'SELECT p.name, oi.qty FROM order_items oi JOIN products p ON p.id = oi.product_id WHERE oi.order_id = ' + o, 'JOIN products ON products.id = order_items.product_id.'); },
  function (r) { var s = r.pick(STATUSES); return S("Выведите имена клиентов и даты их заказов со статусом '" + s + "'.", "SELECT c.name, o.order_date FROM orders o JOIN customers c ON c.id = o.customer_id WHERE o.status = '" + s + "'", 'JOIN + WHERE o.status = ….'); },
  function (r) { var c = r.pick(['Анна', 'Вера', 'Дина', 'Жанна', 'Захар', 'Лиля']); return S('Какие товары покупал(а) ' + c + '? Названия без повторов.', "SELECT DISTINCT p.name FROM customers c JOIN orders o ON o.customer_id = c.id JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id WHERE c.name = '" + c + "'", 'Цепочка: customers → orders → order_items → products, три JOIN.'); },
  function (r) { return S('Выведите название товара и номер заказа для каждой позиции заказов.', 'SELECT p.name, oi.order_id FROM order_items oi JOIN products p ON p.id = oi.product_id', 'order_items JOIN products.'); }
] },
{ id: 'leftjoin', title: 'LEFT и RIGHT JOIN', group: 'Несколько таблиц', gens: [
  function (r) { return S('Выведите всех клиентов и номера их заказов, включая клиентов без заказов.', 'SELECT c.name, o.id FROM customers c LEFT JOIN orders o ON o.customer_id = c.id', 'LEFT JOIN сохраняет все строки левой таблицы.'); },
  function (r) { return S('Выведите клиентов, у которых нет ни одного заказа (через LEFT JOIN).', 'SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL', 'LEFT JOIN + WHERE o.id IS NULL.'); },
  function (r) { return S('Выведите товары, которые ни разу не покупали (через LEFT JOIN).', 'SELECT p.name FROM products p LEFT JOIN order_items oi ON oi.product_id = p.id WHERE oi.order_id IS NULL', 'products LEFT JOIN order_items … IS NULL.'); },
  function (r) { return S('Сколько заказов у каждого клиента, включая тех, у кого 0? Имя и количество.', 'SELECT c.name, COUNT(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id, c.name', 'LEFT JOIN + COUNT(o.id), не COUNT(*).'); },
  function (r) { return S('Через RIGHT JOIN (начиная FROM orders o) выведите всех клиентов и номера их заказов, включая клиентов без заказов.', 'SELECT c.name, o.id FROM orders o RIGHT JOIN customers c ON o.customer_id = c.id', 'RIGHT JOIN сохраняет все строки ПРАВОЙ таблицы.'); },
  function (r) { return S('Сколько штук каждого товара продано, включая непроданные (0)? Название и количество.', 'SELECT p.name, COALESCE(SUM(oi.qty), 0) FROM products p LEFT JOIN order_items oi ON oi.product_id = p.id GROUP BY p.id, p.name', 'LEFT JOIN + SUM, а NULL превратить в 0 через COALESCE.'); }
] },
{ id: 'selfjoin', title: 'Self JOIN', group: 'Несколько таблиц', gens: [
  function (r) { return S('Выведите имя каждого сотрудника и имя его руководителя (сотрудник без руководителя не нужен).', 'SELECT e.name, m.name FROM employees e JOIN employees m ON m.id = e.manager_id', 'Таблица соединяется сама с собой: employees e JOIN employees m ON m.id = e.manager_id.'); },
  function (r) { var m = r.pick(['Ольга', 'Павел', 'Роман', 'Цветана']); return S('Выведите имена сотрудников, чей руководитель — ' + m + '.', "SELECT e.name FROM employees e JOIN employees m ON m.id = e.manager_id WHERE m.name = '" + m + "'", "Self JOIN + WHERE m.name = '" + m + "'."); },
  function (r) { return S('Выведите всех сотрудников и их руководителей, включая сотрудника без руководителя (NULL).', 'SELECT e.name, m.name FROM employees e LEFT JOIN employees m ON m.id = e.manager_id', 'LEFT JOIN самой с собой.'); },
  function (r) { return S('Выведите пары клиентов из одного города: имя, имя, город. Каждая пара — один раз (условие a.id < b.id).', 'SELECT a.name, b.name, a.city FROM customers a JOIN customers b ON a.city = b.city AND a.id < b.id', 'customers a JOIN customers b ON a.city = b.city AND a.id < b.id.'); },
  function (r) { return S('Сколько подчинённых у каждого руководителя? Имя руководителя и количество.', 'SELECT m.name, COUNT(*) FROM employees e JOIN employees m ON m.id = e.manager_id GROUP BY m.id, m.name', 'Self JOIN + GROUP BY руководителю.'); }
] },
{ id: 'union', title: 'UNION', group: 'Несколько таблиц', gens: [
  function (r) { return S('Выведите одним списком имена клиентов и имена сотрудников (без повторов).', 'SELECT name FROM customers UNION SELECT name FROM employees', 'SELECT … UNION SELECT … — число колонок должно совпадать.'); },
  function (r) { var a = r.pick([30000, 50000]), b = r.pick([1000, 1500]); return S('Через UNION выведите товары дороже ' + a + ' и товары дешевле ' + b + ' одним списком (название, цена).', 'SELECT name, price FROM products WHERE price > ' + a + ' UNION SELECT name, price FROM products WHERE price < ' + b, 'Два SELECT, между ними UNION.'); },
  function (r) { return S('Выведите одним списком категории товаров и отделы сотрудников (без повторов, без NULL).', 'SELECT category FROM products WHERE category IS NOT NULL UNION SELECT dept FROM employees', 'UNION сам убирает повторы.'); },
  function (r) { var cs = r.sample(CITIES, 2); return S('Через UNION ALL выведите имена клиентов из ' + cs[0] + ' и из ' + cs[1] + ' (два SELECT).', "SELECT name FROM customers WHERE city = '" + cs[0] + "' UNION ALL SELECT name FROM customers WHERE city = '" + cs[1] + "'", 'UNION ALL не убирает повторы.'); }
] },
{ id: 'exists', title: 'EXISTS', group: 'Несколько таблиц', gens: [
  function (r) { return S('Выведите клиентов, у которых есть хотя бы один заказ (через EXISTS).', 'SELECT name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)', 'WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id).'); },
  function (r) { var s = r.pick(STATUSES); return S("Выведите клиентов, у которых есть заказ со статусом '" + s + "' (через EXISTS).", "SELECT name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id AND o.status = '" + s + "')", 'В подзапросе два условия: связь с c.id и статус.'); },
  function (r) { return S('Выведите товары, которых нет ни в одном заказе (через NOT EXISTS).', 'SELECT name FROM products p WHERE NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.product_id = p.id)', 'NOT EXISTS (…).'); },
  function (r) { return S('Выведите сотрудников, у которых есть подчинённые (через EXISTS).', 'SELECT name FROM employees e WHERE EXISTS (SELECT 1 FROM employees s WHERE s.manager_id = e.id)', 'Подзапрос к той же таблице: s.manager_id = e.id.'); },
  function (r) { return S('Выведите клиентов без заказов (через NOT EXISTS).', 'SELECT name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)', 'NOT EXISTS.'); }
] },
{ id: 'subquery', title: 'Подзапросы, ANY и ALL', group: 'Несколько таблиц', gens: [
  function (r) { return S('Выведите товары дороже средней цены всех товаров.', 'SELECT name FROM products WHERE price > (SELECT AVG(price) FROM products)', 'price > (SELECT AVG(price) FROM products).'); },
  function (r) { var c = r.pick(CATS); return S('Выведите самый дорогой товар категории «' + c + '» через подзапрос с MAX.', "SELECT name FROM products WHERE category = '" + c + "' AND price = (SELECT MAX(price) FROM products WHERE category = '" + c + "')", 'price = (SELECT MAX(price) … WHERE category = …).'); },
  function (r) { return S('Выведите сотрудников с зарплатой выше средней.', 'SELECT name FROM employees WHERE salary > (SELECT AVG(salary) FROM employees)', 'salary > (SELECT AVG(salary) …).'); },
  function (r) { var s = r.pick(STATUSES); return S("Выведите имена клиентов, у которых есть заказы со статусом '" + s + "' (через IN и подзапрос).", "SELECT name FROM customers WHERE id IN (SELECT customer_id FROM orders WHERE status = '" + s + "')", 'id IN (SELECT customer_id FROM orders WHERE …).'); },
  function (r) { var c = r.pick(['Мебель', 'Освещение']); return S('Выведите товары дороже ВСЕХ товаров категории «' + c + '». (В PostgreSQL можно > ALL (…), здесь используйте MAX в подзапросе.)', "SELECT name FROM products WHERE price > (SELECT MAX(price) FROM products WHERE category = '" + c + "')", '«Больше всех» = больше максимума. > ALL(…) работает так же.'); },
  function (r) { var c = r.pick(['Освещение', 'Мебель']); return S('Выведите товары дороже ХОТЯ БЫ ОДНОГО товара категории «' + c + '», но сами не из этой категории. (> ANY = больше минимума)', "SELECT name FROM products WHERE price > (SELECT MIN(price) FROM products WHERE category = '" + c + "') AND (category <> '" + c + "' OR category IS NULL)", '«Больше хотя бы одного» = больше минимума: > (SELECT MIN(…)).'); },
  function (r) { var o = r.int(1, 16); return S('Выведите названия товаров из заказа №' + o + ' (через IN и подзапрос).', 'SELECT name FROM products WHERE id IN (SELECT product_id FROM order_items WHERE order_id = ' + o + ')', 'id IN (SELECT product_id FROM order_items WHERE order_id = …).'); }
] },
{ id: 'insertselect', title: 'INSERT INTO SELECT', group: 'Несколько таблиц', gens: [
  function (r) { var s = r.pick(['cancelled', 'delivered']); return St("Скопируйте все заказы со статусом '" + s + "' в пустую таблицу archived_orders (у неё те же 4 колонки).", "INSERT INTO archived_orders SELECT * FROM orders WHERE status = '" + s + "'", 'SELECT * FROM archived_orders', 'INSERT INTO archived_orders SELECT … FROM orders WHERE ….'); },
  function (r) { return St('Скопируйте имена и email всех клиентов, у которых email указан, в таблицу contacts (name, email).', 'INSERT INTO contacts (name, email) SELECT name, email FROM customers WHERE email IS NOT NULL', 'SELECT * FROM contacts', 'INSERT INTO contacts (name, email) SELECT name, email FROM customers WHERE ….'); },
  function (r) { var c = r.pick(CITIES); return St('Скопируйте имена и email клиентов из города ' + c + ' в таблицу contacts.', "INSERT INTO contacts (name, email) SELECT name, email FROM customers WHERE city = '" + c + "'", 'SELECT * FROM contacts', 'INSERT INTO … SELECT … WHERE city = ….'); },
  function (r) { var d = r.pick(['2026-10-01', '2026-11-01']); return St('Скопируйте в archived_orders заказы, оформленные до ' + d + '.', "INSERT INTO archived_orders SELECT * FROM orders WHERE order_date < '" + d + "'", 'SELECT * FROM archived_orders', "WHERE order_date < '" + d + "'."); }
] },
{ id: 'dates', title: 'Даты', group: 'Несколько таблиц', gens: [
  function (r) { var d = r.pick(DATES); return S('Выведите номер и дату заказов, оформленных после ' + d + '.', "SELECT id, order_date FROM orders WHERE order_date > '" + d + "'", "Дата в формате 'ГГГГ-ММ-ДД' в кавычках: order_date > '" + d + "'."); },
  function (r) { var m = r.pick(MONTHS); return S('Выведите заказы за ' + m[1] + ' 2026 (номер, дата).', "SELECT id, order_date FROM orders WHERE order_date >= '" + m[0] + "-01' AND order_date <= '" + m[0] + "-31'", "От '" + m[0] + "-01' до '" + m[0] + "-31' — через BETWEEN или >= и <=."); },
  function (r) { var y = r.pick(['2020', '2021', '2023']); return S('Выведите сотрудников, нанятых в ' + y + ' году.', "SELECT name FROM employees WHERE hired BETWEEN '" + y + "-01-01' AND '" + y + "-12-31'", "hired BETWEEN '" + y + "-01-01' AND '" + y + "-12-31'."); },
  function (r) { var y = r.pick(['2021', '2022', '2023']); return S('Выведите имя и дату найма сотрудников, нанятых раньше ' + y + ' года, от давних к новым.', "SELECT name, hired FROM employees WHERE hired < '" + y + "-01-01' ORDER BY hired", "hired < '" + y + "-01-01' ORDER BY hired.", { ordered: true }); },
  function (r) { var d = r.pick(DATES); return S('Сколько заказов оформлено начиная с ' + d + ' (включительно)?', "SELECT COUNT(*) FROM orders WHERE order_date >= '" + d + "'", "COUNT(*) WHERE order_date >= '" + d + "'."); }
] },
// ===== Структура базы =====
{ id: 'create', title: 'CREATE, ALTER, DROP TABLE', group: 'Структура базы', gens: [
  function (r) { var e = r.pick(ENTITIES); return T('Создайте таблицу ' + e.t + ' с колонками: ' + e.cols.map(function (c) { return c[0] + ' (' + c[2] + ')'; }).join(', ') + '.', e, [], 'CREATE TABLE ' + e.t + ' (колонка ТИП, колонка ТИП, …).'); },
  function (r) { var m = r.pick([['customers', 'phone', 'TEXT', 'телефон, текст'], ['products', 'weight', 'REAL', 'вес, дробное число'], ['employees', 'email', 'TEXT', 'email, текст'], ['orders', 'comment', 'TEXT', 'комментарий, текст']]); return St('Добавьте в таблицу ' + m[0] + ' колонку ' + m[1] + ' (' + m[3] + ').', 'ALTER TABLE ' + m[0] + ' ADD COLUMN ' + m[1] + ' ' + m[2], "SELECT name FROM pragma_table_info('" + m[0] + "')", 'ALTER TABLE таблица ADD COLUMN колонка ТИП.'); },
  function (r) { var m = r.pick([['customers', 'email', 'mail'], ['products', 'stock', 'quantity'], ['employees', 'dept', 'department']]); return St('Переименуйте колонку ' + m[1] + ' в таблице ' + m[0] + ' в ' + m[2] + '.', 'ALTER TABLE ' + m[0] + ' RENAME COLUMN ' + m[1] + ' TO ' + m[2], "SELECT name FROM pragma_table_info('" + m[0] + "')", 'ALTER TABLE … RENAME COLUMN старое TO новое.'); },
  function (r) { var m = r.pick([['customers', 'email'], ['employees', 'hired'], ['products', 'category']]); return St('Удалите колонку ' + m[1] + ' из таблицы ' + m[0] + '.', 'ALTER TABLE ' + m[0] + ' DROP COLUMN ' + m[1], "SELECT name FROM pragma_table_info('" + m[0] + "')", 'ALTER TABLE … DROP COLUMN ….'); },
  function (r) { var t = r.pick(['contacts', 'archived_orders']); return St('Удалите таблицу ' + t + ' целиком.', 'DROP TABLE ' + t, "SELECT name FROM sqlite_master WHERE type = 'table'", 'DROP TABLE ' + t + '.'); }
] },
{ id: 'constraints', title: 'Ограничения (constraints)', group: 'Структура базы', gens: [
  function (r) { var e = r.pick(ENTITIES); return T('Создайте таблицу ' + e.t + ': id — целое, первичный ключ; ' + e.cols[0][0] + ' — ' + e.cols[0][2] + ', обязательно (NOT NULL); ' + e.cols[1][0] + ' — ' + e.cols[1][2] + '.', e, ['pk', 'nn'], 'id INTEGER PRIMARY KEY, ' + e.cols[0][0] + ' ' + e.cols[0][1] + ' NOT NULL, ….'); },
  function (r) { var e = r.pick(ENTITIES); return T('Создайте таблицу ' + e.t + ': id — первичный ключ; ' + e.cols[0][0] + ' — ' + e.cols[0][2] + ', обязательно и без повторов; ' + e.cols[1][0] + ' — ' + e.cols[1][2] + '.', e, ['pk', 'nn', 'uq'], e.cols[0][0] + ' ' + e.cols[0][1] + ' NOT NULL UNIQUE.'); },
  function (r) { var e = r.pick(ENTITIES.filter(function (x) { return x.num; })); return T('Создайте таблицу ' + e.t + ': id — первичный ключ; ' + e.cols[0][0] + ' — ' + e.cols[0][2] + '; ' + e.num[0] + ' — целое от ' + e.num[1] + ' до ' + e.num[2] + ' (CHECK).', e, ['pk', 'ck'], 'CHECK (' + e.num[0] + ' BETWEEN ' + e.num[1] + ' AND ' + e.num[2] + ').'); },
  function (r) { var e = r.pick(ENTITIES.filter(function (x) { return x.def; })); return T('Создайте таблицу ' + e.t + ': id — первичный ключ; ' + e.cols[0][0] + ' — ' + e.cols[0][2] + '; ' + e.def[0] + ' — текст, по умолчанию \'' + e.def[1] + '\'.', e, ['pk', 'df'], e.def[0] + " TEXT DEFAULT '" + e.def[1] + "'."); },
  function (r) { var f = r.pick(FKS); return T(f.q, f, ['pk', 'fk'], f.hint); }
] },
{ id: 'index', title: 'CREATE INDEX', group: 'Структура базы', gens: [
  function (r) { var m = r.pick([['orders', 'order_date'], ['customers', 'city'], ['products', 'category'], ['employees', 'dept'], ['orders', 'customer_id']]); return St('Создайте индекс для быстрого поиска по колонке ' + m[1] + ' таблицы ' + m[0] + '. Имя индекса — любое.', 'CREATE INDEX idx_' + m[0] + '_' + m[1] + ' ON ' + m[0] + ' (' + m[1] + ')', "SELECT COUNT(*) FROM sqlite_master WHERE type = 'index' AND tbl_name = '" + m[0] + "' AND sql LIKE '%" + m[1] + "%' AND sql NOT LIKE '%UNIQUE%'", 'CREATE INDEX имя ON таблица (колонка).'); },
  function (r) { return St('Создайте уникальный индекс на колонку email таблицы customers.', 'CREATE UNIQUE INDEX idx_customers_email ON customers (email)', "SELECT COUNT(*) FROM sqlite_master WHERE type = 'index' AND tbl_name = 'customers' AND sql LIKE 'CREATE UNIQUE INDEX%email%'", 'CREATE UNIQUE INDEX …'); },
  function (r) { var m = r.pick([['orders', 'customer_id', 'order_date'], ['products', 'category', 'price'], ['employees', 'dept', 'salary']]); return St('Создайте составной индекс на колонки ' + m[1] + ' и ' + m[2] + ' таблицы ' + m[0] + ' (в таком порядке).', 'CREATE INDEX idx_' + m[0] + '_' + m[1] + '_' + m[2] + ' ON ' + m[0] + ' (' + m[1] + ', ' + m[2] + ')', "SELECT COUNT(*) FROM sqlite_master WHERE type = 'index' AND tbl_name = '" + m[0] + "' AND sql LIKE '%" + m[1] + "%," + "%" + m[2] + "%'", 'ON таблица (колонка1, колонка2).'); },
  function (r) { return St('В базе есть индекс idx_products_name. Удалите его.', 'DROP INDEX idx_products_name', "SELECT name FROM sqlite_master WHERE type = 'index'", 'DROP INDEX имя.'); }
] },
{ id: 'view', title: 'VIEW', group: 'Структура базы', gens: [
  function (r) { var p = r.pick([10000, 15000, 20000]); return St('Создайте представление expensive_products: название и цена товаров от ' + p + '.', 'CREATE VIEW expensive_products AS SELECT name, price FROM products WHERE price >= ' + p, 'SELECT * FROM expensive_products', 'CREATE VIEW имя AS SELECT ….'); },
  function (r) { var c = r.pick(CITIES); return St('Создайте представление city_clients: имена и email клиентов из города ' + c + '.', "CREATE VIEW city_clients AS SELECT name, email FROM customers WHERE city = '" + c + "'", 'SELECT * FROM city_clients', 'CREATE VIEW city_clients AS SELECT ….'); },
  function (r) { return St('Создайте представление category_stats: категория и количество товаров в ней.', 'CREATE VIEW category_stats AS SELECT category, COUNT(*) AS cnt FROM products GROUP BY category', 'SELECT * FROM category_stats', 'VIEW может содержать GROUP BY.'); },
  function (r) { return St('Создайте представление order_clients: номер заказа, дата и имя клиента.', 'CREATE VIEW order_clients AS SELECT o.id, o.order_date, c.name FROM orders o JOIN customers c ON c.id = o.customer_id', 'SELECT * FROM order_clients', 'VIEW может содержать JOIN.'); },
  function (r) { return St('В базе есть представление v_new_orders. Удалите его.', 'DROP VIEW v_new_orders', "SELECT name FROM sqlite_master WHERE type = 'view'", 'DROP VIEW имя.'); }
] },
// ===== Комбинированные запросы =====
{ id: 'combo', title: 'Комбо: несколько команд сразу', group: 'Комбинированные запросы', gens: [
  function (r) { return S('Сколько клиентов в каждом городе? Город и количество. Сортировка: больше клиентов — выше, при равенстве — по городу (А→Я).', 'SELECT city, COUNT(*) FROM customers GROUP BY city ORDER BY COUNT(*) DESC, city', 'Нужно: GROUP BY + ORDER BY по COUNT(*) DESC и второй ключ city.', { ordered: true, tie: [0] }); },
  function (r) { var x = r.pick([3000, 5000, 8000]); return S('Категории со средней ценой выше ' + x + ': категория и средняя цена, от большей средней к меньшей.', 'SELECT category, AVG(price) FROM products GROUP BY category HAVING AVG(price) > ' + x + ' ORDER BY AVG(price) DESC', 'Нужно: GROUP BY + HAVING + ORDER BY. Порядок частей: … GROUP BY … HAVING … ORDER BY.', { ordered: true, tie: [1] }); },
  function (r) { return S('Имя клиента и число его заказов (только клиенты с заказами). Больше заказов — выше, при равенстве — по имени.', 'SELECT c.name, COUNT(*) FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY c.id, c.name ORDER BY COUNT(*) DESC, c.name', 'Нужно: JOIN + GROUP BY + ORDER BY.', { ordered: true, tie: [0] }); },
  function (r) { var n = r.int(3, 5); return S('Топ-' + n + ' клиентов по сумме покупок (qty × price по всем заказам, кроме отменённых): имя и сумма, от большей к меньшей.', "SELECT c.name, SUM(oi.qty * oi.price) FROM customers c JOIN orders o ON o.customer_id = c.id JOIN order_items oi ON oi.order_id = o.id WHERE o.status <> 'cancelled' GROUP BY c.id, c.name ORDER BY SUM(oi.qty * oi.price) DESC LIMIT " + n, 'Нужно: два JOIN + WHERE + GROUP BY + ORDER BY … DESC + LIMIT.', { ordered: true, tie: [1] }); },
  function (r) { var c = r.pick(['Москва', 'Казань', 'Сочи', 'Омск', 'Пермь']); return S('Заказы клиентов из города ' + c + ': имя клиента, номер и дата заказа, от новых к старым.', "SELECT c.name, o.id, o.order_date FROM orders o JOIN customers c ON c.id = o.customer_id WHERE c.city = '" + c + "' ORDER BY o.order_date DESC", 'Нужно: JOIN + WHERE + ORDER BY.', { ordered: true, tie: [2] }); },
  function (r) { return S('Сколько штук каждого товара продано, включая непроданные (0): название и количество. Больше продаж — выше, при равенстве — по названию.', 'SELECT p.name, COALESCE(SUM(oi.qty), 0) FROM products p LEFT JOIN order_items oi ON oi.product_id = p.id GROUP BY p.id, p.name ORDER BY COALESCE(SUM(oi.qty), 0) DESC, p.name', 'Нужно: LEFT JOIN + GROUP BY + COALESCE + ORDER BY с двумя ключами.', { ordered: true, tie: [0] }); },
  function (r) { return S('Выручка по категориям (qty × price из order_items): категория и сумма, от большей к меньшей. Товары без категории — отдельной строкой.', 'SELECT p.category, SUM(oi.qty * oi.price) FROM order_items oi JOIN products p ON p.id = oi.product_id GROUP BY p.category ORDER BY SUM(oi.qty * oi.price) DESC', 'Нужно: JOIN + GROUP BY + SUM + ORDER BY.', { ordered: true, tie: [1] }); },
  function (r) { return S('Товары дороже средней цены всех товаров: название и цена, от дорогих к дешёвым.', 'SELECT name, price FROM products WHERE price > (SELECT AVG(price) FROM products) ORDER BY price DESC', 'Нужно: подзапрос в WHERE + ORDER BY.', { ordered: true, tie: [1] }); },
  function (r) { var a = r.pick([2000, 3000, 5000]); return S("Сколько товаров в каждом ценовом классе: 'дешёвый' (цена меньше " + a + "), иначе 'дорогой'? Класс и количество.", "SELECT CASE WHEN price < " + a + " THEN 'дешёвый' ELSE 'дорогой' END, COUNT(*) FROM products GROUP BY CASE WHEN price < " + a + " THEN 'дешёвый' ELSE 'дорогой' END", 'Нужно: CASE + GROUP BY. Группировать можно по тому же CASE (или по его псевдониму).'); },
  function (r) { var a = r.pick([2000, 3000]), b = r.pick([10000, 20000]); return S("Сколько товаров в каждом классе: 'дешёвый' (меньше " + a + "), 'средний' (меньше " + b + "), 'дорогой' (остальные)?", "SELECT CASE WHEN price < " + a + " THEN 'дешёвый' WHEN price < " + b + " THEN 'средний' ELSE 'дорогой' END AS cls, COUNT(*) FROM products GROUP BY cls", 'Нужно: CASE с тремя вариантами + GROUP BY.'); },
  function (r) { return S('Клиенты, у которых не меньше 2 доставленных заказов (delivered): имя и число таких заказов.', "SELECT c.name, COUNT(*) FROM customers c JOIN orders o ON o.customer_id = c.id WHERE o.status = 'delivered' GROUP BY c.id, c.name HAVING COUNT(*) >= 2", 'Нужно: JOIN + WHERE (статус) + GROUP BY + HAVING (количество).'); },
  function (r) { return S('Руководители и число их подчинённых. Больше подчинённых — выше, при равенстве — по имени.', 'SELECT m.name, COUNT(*) FROM employees e JOIN employees m ON m.id = e.manager_id GROUP BY m.id, m.name ORDER BY COUNT(*) DESC, m.name', 'Нужно: Self JOIN + GROUP BY + ORDER BY.', { ordered: true, tie: [0] }); },
  function (r) { var st = r.pick(STATUSES); return S("Из каких городов клиенты, у которых есть заказы со статусом '" + st + "'? Без повторов, по алфавиту.", "SELECT DISTINCT c.city FROM customers c JOIN orders o ON o.customer_id = c.id WHERE o.status = '" + st + "' ORDER BY c.city", 'Нужно: DISTINCT + JOIN + WHERE + ORDER BY.', { ordered: true, tie: [0] }); },
  function (r) { var n = r.int(1, 3); return S(n + ' категори' + (n === 1 ? 'я' : 'и') + ' с наибольшим суммарным остатком на складе (товары без категории не учитывать): категория и остаток.', 'SELECT category, SUM(stock) FROM products WHERE category IS NOT NULL GROUP BY category ORDER BY SUM(stock) DESC LIMIT ' + n, 'Нужно: WHERE + GROUP BY + ORDER BY … DESC + LIMIT.', { ordered: true, tie: [1] }); },
  function (r) { var m = r.pick(MONTHS.slice(1)); return S('Сколько заказов каждого статуса оформлено за ' + m[1] + ' 2026? Статус и количество.', "SELECT status, COUNT(*) FROM orders WHERE order_date BETWEEN '" + m[0] + "-01' AND '" + m[0] + "-31' GROUP BY status", 'Нужно: WHERE по дате + GROUP BY.'); },
  function (r) { return S('Какой отдел (кроме «Руководство») имеет самую высокую среднюю зарплату? Отдел и средняя зарплата.', "SELECT dept, AVG(salary) FROM employees WHERE dept <> 'Руководство' GROUP BY dept ORDER BY AVG(salary) DESC LIMIT 1", 'Нужно: WHERE + GROUP BY + ORDER BY … DESC + LIMIT 1.', { ordered: true, tie: [1] }); },
  function (r) { return S('Дата последнего заказа каждого клиента: имя и дата, от самых свежих к старым.', 'SELECT c.name, MAX(o.order_date) FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY c.id, c.name ORDER BY MAX(o.order_date) DESC', 'Нужно: JOIN + GROUP BY + MAX + ORDER BY.', { ordered: true, tie: [1] }); },
  function (r) { return S('Среди товаров, которые хоть раз заказывали, сколько их в каждой категории? Категория и количество.', 'SELECT category, COUNT(*) FROM products WHERE id IN (SELECT product_id FROM order_items) GROUP BY category', 'Нужно: подзапрос IN + GROUP BY.'); },
  function (r) { var x = r.pick([20000, 40000, 60000]); return S('Клиенты, потратившие больше ' + x + ' (qty × price по всем их заказам): имя и сумма, от большей к меньшей.', 'SELECT c.name, SUM(oi.qty * oi.price) FROM customers c JOIN orders o ON o.customer_id = c.id JOIN order_items oi ON oi.order_id = o.id GROUP BY c.id, c.name HAVING SUM(oi.qty * oi.price) > ' + x + ' ORDER BY SUM(oi.qty * oi.price) DESC', 'Нужно: два JOIN + GROUP BY + HAVING + ORDER BY.', { ordered: true, tie: [1] }); },
  function (r) { return S('Средний чек: средняя сумма одного заказа (сумма qty × price по заказу). Одно число.', 'SELECT AVG(total) FROM (SELECT SUM(qty * price) AS total FROM order_items GROUP BY order_id)', 'Нужно: подзапрос во FROM. Внутри — сумма каждого заказа (GROUP BY order_id), снаружи — AVG по этим суммам.'); },
  function (r) { return S('Отделы, где больше одного сотрудника: отдел, число сотрудников и максимальная зарплата. Больше сотрудников — выше, при равенстве — по отделу.', 'SELECT dept, COUNT(*), MAX(salary) FROM employees GROUP BY dept HAVING COUNT(*) > 1 ORDER BY COUNT(*) DESC, dept', 'Нужно: GROUP BY + два агрегата + HAVING + ORDER BY.', { ordered: true, tie: [0] }); },
  function (r) { return St('Поднимите на 10% цену товаров, которые ни разу не заказывали.', 'UPDATE products SET price = price * 1.1 WHERE id NOT IN (SELECT product_id FROM order_items)', 'SELECT id, price FROM products', 'Нужно: UPDATE + WHERE … NOT IN (подзапрос).'); },
  function (r) { return St('Удалите клиентов, у которых нет ни одного заказа.', 'DELETE FROM customers WHERE id NOT IN (SELECT customer_id FROM orders)', 'SELECT id FROM customers', 'Нужно: DELETE + WHERE … NOT IN (подзапрос).'); },
  function (r) { return St('Скопируйте в contacts имена и email клиентов, у которых есть доставленные заказы и указан email (каждого клиента один раз).', "INSERT INTO contacts (name, email) SELECT DISTINCT c.name, c.email FROM customers c JOIN orders o ON o.customer_id = c.id WHERE o.status = 'delivered' AND c.email IS NOT NULL", 'SELECT * FROM contacts', 'Нужно: INSERT INTO … SELECT DISTINCT + JOIN + WHERE.'); },
  function (r) { return St('Создайте представление customer_totals: имя клиента и сумма его покупок (qty × price), только клиенты с покупками.', 'CREATE VIEW customer_totals AS SELECT c.name, SUM(oi.qty * oi.price) AS total FROM customers c JOIN orders o ON o.customer_id = c.id JOIN order_items oi ON oi.order_id = o.id GROUP BY c.id, c.name', 'SELECT * FROM customer_totals', 'Нужно: CREATE VIEW … AS SELECT + два JOIN + GROUP BY.'); },
  function (r) { var c = r.pick(CATS); return S('Самый популярный товар категории «' + c + '» по числу проданных штук: название и количество (если несколько — все с максимумом).', "SELECT p.name, SUM(oi.qty) FROM products p JOIN order_items oi ON oi.product_id = p.id WHERE p.category = '" + c + "' GROUP BY p.id, p.name HAVING SUM(oi.qty) = (SELECT MAX(s) FROM (SELECT SUM(oi2.qty) AS s FROM order_items oi2 JOIN products p2 ON p2.id = oi2.product_id WHERE p2.category = '" + c + "' GROUP BY oi2.product_id))", 'Нужно: JOIN + WHERE + GROUP BY, а максимум проще всего взять через ORDER BY SUM(qty) DESC LIMIT 1 (если нет ничьей).'); }
] }
];

// ---------------- CREATE TABLE: сущности и автотесты ----------------
var ENTITIES = [
  { t: 'books', cols: [['title', 'TEXT', 'название, текст', "'Мастер и Маргарита'", "'Идиот'"], ['author', 'TEXT', 'автор, текст', "'Булгаков'", "'Достоевский'"], ['year', 'INTEGER', 'год, целое', '1967', '1869']], num: ['rating', 1, 5], def: ['language', 'русский'] },
  { t: 'cars', cols: [['model', 'TEXT', 'модель, текст', "'Веста'", "'Нива'"], ['brand', 'TEXT', 'марка, текст', "'Лада'", "'Лада'"], ['year', 'INTEGER', 'год выпуска, целое', '2020', '2018']], num: ['doors', 2, 5], def: ['color', 'белый'] },
  { t: 'movies', cols: [['title', 'TEXT', 'название, текст', "'Брат'", "'Сталкер'"], ['genre', 'TEXT', 'жанр, текст', "'драма'", "'фантастика'"], ['minutes', 'INTEGER', 'длительность в минутах, целое', '96', '161']], num: ['age_limit', 0, 18], def: ['country', 'Россия'] },
  { t: 'students', cols: [['login', 'TEXT', 'логин, текст', "'ivan'", "'olga'"], ['full_name', 'TEXT', 'ФИО, текст', "'Иван Петров'", "'Ольга Ким'"], ['age', 'INTEGER', 'возраст, целое', '19', '21']], num: ['course', 1, 6], def: ['status', 'учится'] },
  { t: 'tasks', cols: [['code', 'TEXT', 'код задачи, текст', "'T-1'", "'T-2'"], ['title', 'TEXT', 'заголовок, текст', "'Починить вход'", "'Добавить отчёт'"], ['points', 'INTEGER', 'сложность в очках, целое', '3', '5']], num: ['priority', 1, 3], def: ['state', 'новая'] }
];
var FKS = [
  { t: 'reviews', q: 'Создайте таблицу reviews: id — первичный ключ; product_id — обязательный внешний ключ на products(id); text — текст отзыва.', hint: 'product_id INTEGER NOT NULL REFERENCES products(id).',
    sql: 'CREATE TABLE reviews (id INTEGER PRIMARY KEY, product_id INTEGER NOT NULL REFERENCES products(id), text TEXT)',
    tests: [{ sql: "INSERT INTO reviews VALUES (1, 2, 'Отличная мышь')", ok: true, d: 'отзыв на существующий товар добавляется' }, { sql: "INSERT INTO reviews VALUES (2, 999, 'Кто я?')", ok: false, d: 'отзыв на несуществующий товар запрещён (FOREIGN KEY)' }, { sql: "INSERT INTO reviews VALUES (3, NULL, 'Без товара')", ok: false, d: 'отзыв без товара запрещён (NOT NULL)' }, { sql: "INSERT INTO reviews VALUES (1, 3, 'Повтор id')", ok: false, d: 'повтор id запрещён (PRIMARY KEY)' }] },
  { t: 'payments', q: 'Создайте таблицу payments: id — первичный ключ; order_id — обязательный внешний ключ на orders(id); amount — DECIMAL(10,2), обязательная.', hint: 'order_id INTEGER NOT NULL REFERENCES orders(id), amount DECIMAL(10,2) NOT NULL.',
    sql: 'CREATE TABLE payments (id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL REFERENCES orders(id), amount DECIMAL(10,2) NOT NULL)',
    tests: [{ sql: 'INSERT INTO payments VALUES (1, 1, 1500.50)', ok: true, d: 'обычный платёж добавляется' }, { sql: 'INSERT INTO payments VALUES (2, 999, 100)', ok: false, d: 'платёж по несуществующему заказу запрещён (FOREIGN KEY)' }, { sql: 'INSERT INTO payments VALUES (3, 1, NULL)', ok: false, d: 'пустая сумма запрещена (NOT NULL)' }, { sql: 'INSERT INTO payments VALUES (4, NULL, 50)', ok: false, d: 'платёж без заказа запрещён (NOT NULL)' }] },
  { t: 'tasks_log', q: 'Создайте таблицу tasks_log: id — первичный ключ; employee_id — обязательный внешний ключ на employees(id); done_at — текст (дата).', hint: 'employee_id INTEGER NOT NULL REFERENCES employees(id).',
    sql: 'CREATE TABLE tasks_log (id INTEGER PRIMARY KEY, employee_id INTEGER NOT NULL REFERENCES employees(id), done_at TEXT)',
    tests: [{ sql: "INSERT INTO tasks_log VALUES (1, 3, '2026-12-01')", ok: true, d: 'запись про существующего сотрудника добавляется' }, { sql: "INSERT INTO tasks_log VALUES (2, 77, '2026-12-01')", ok: false, d: 'несуществующий сотрудник запрещён (FOREIGN KEY)' }, { sql: "INSERT INTO tasks_log VALUES (3, NULL, '2026-12-01')", ok: false, d: 'запись без сотрудника запрещена (NOT NULL)' }] }
];
// Build a 'tests' task for an entity with the requested constraint kinds
function T(q, e, kinds, hint) {
  if (e.sql) return { q: q, sql: e.sql, tests: e.tests, hint: hint, mode: 'tests' };
  var has = function (k) { return kinds.indexOf(k) >= 0; };
  var c0 = e.cols[0], c1 = e.cols[1], parts = [], cols = [];
  if (has('pk')) parts.push('id INTEGER PRIMARY KEY');
  parts.push(c0[0] + ' ' + c0[1] + (has('nn') ? ' NOT NULL' : '') + (has('uq') ? ' UNIQUE' : ''));
  if (kinds.length === 0) e.cols.forEach(function (c, i) { if (i) parts.push(c[0] + ' ' + c[1]); });
  else if (has('nn') || has('uq')) parts.push(c1[0] + ' ' + c1[1]);
  if (has('ck')) parts.push(e.num[0] + ' INTEGER CHECK (' + e.num[0] + ' BETWEEN ' + e.num[1] + ' AND ' + e.num[2] + ')');
  if (has('df')) parts.push(e.def[0] + " TEXT DEFAULT '" + e.def[1] + "'");
  var sql = 'CREATE TABLE ' + e.t + ' (' + parts.join(', ') + ')';
  var tests = [];
  var colNames = parts.map(function (p) { return p.split(' ')[0]; });
  colNames.forEach(function (n) { tests.push({ sql: "SELECT 1 FROM pragma_table_info('" + e.t + "') WHERE name = '" + n + "'", rows: 1, d: 'есть колонка ' + n }); });
  var pk = has('pk') ? 'id, ' : '';
  var ins = function (id, v0, extra) { return 'INSERT INTO ' + e.t + ' (' + pk + c0[0] + (extra ? ', ' + extra[0] : '') + ') VALUES (' + (pk ? id + ', ' : '') + v0 + (extra ? ', ' + extra[1] : '') + ')'; };
  tests.push({ sql: ins(1, c0[3]), ok: true, d: 'обычная строка добавляется' });
  if (has('pk')) tests.push({ sql: ins(1, c0[4]), ok: false, d: 'повтор id запрещён (PRIMARY KEY)' });
  if (has('nn')) tests.push({ sql: ins(2, 'NULL'), ok: false, d: 'пустое ' + c0[0] + ' запрещено (NOT NULL)' });
  if (has('uq')) tests.push({ sql: ins(3, c0[3]), ok: false, d: 'повтор ' + c0[0] + ' запрещён (UNIQUE)' });
  if (has('ck')) {
    tests.push({ sql: ins(4, c0[4], [e.num[0], e.num[2]]), ok: true, d: e.num[0] + ' = ' + e.num[2] + ' разрешено (граница входит)' });
    tests.push({ sql: ins(5, c0[4], [e.num[0], e.num[2] + 1]), ok: false, d: e.num[0] + ' = ' + (e.num[2] + 1) + ' запрещено (CHECK)' });
    tests.push({ sql: ins(6, c0[4], [e.num[0], e.num[1] - 1]), ok: false, d: e.num[0] + ' = ' + (e.num[1] - 1) + ' запрещено (CHECK)' });
  }
  if (has('df')) tests.push({ sql: 'SELECT 1 FROM ' + e.t + ' WHERE id = 1 AND ' + e.def[0] + " = '" + e.def[1] + "'", rows: 1, d: e.def[0] + " по умолчанию = '" + e.def[1] + "' (DEFAULT)" });
  if (kinds.length === 0) tests.push({ sql: "SELECT 1 FROM pragma_table_info('" + e.t + "')", rows: e.cols.length, d: 'ровно ' + e.cols.length + ' колонки' });
  return { q: q, sql: sql, tests: tests, hint: hint, mode: 'tests' };
}

// ---------------- Справочник синтаксиса ----------------
// syntax: шаблон; parts: [часть, что значит]; ex: примеры, которые можно запустить; note: важное.
var SYNTAX = {
  select: { syntax: 'SELECT колонка1, колонка2\nFROM таблица;', parts: [['SELECT', 'какие колонки вывести; * — все колонки'], ['FROM', 'из какой таблицы'], ['выражения', 'в SELECT можно считать: price * stock, price * 0.9']], ex: ['SELECT * FROM customers;', 'SELECT name, price FROM products;', 'SELECT name, price * stock FROM products;'], note: 'Точка с запятой в конце — признак конца запроса. В тренажёре её можно не ставить.' },
  distinct: { syntax: 'SELECT DISTINCT колонка\nFROM таблица;', parts: [['DISTINCT', 'убирает повторяющиеся строки результата'], ['COUNT(DISTINCT колонка)', 'количество разных значений']], ex: ['SELECT DISTINCT city FROM customers;', 'SELECT COUNT(DISTINCT city) FROM customers;'], note: 'DISTINCT действует на всю строку: SELECT DISTINCT city, name уберёт только полностью одинаковые пары.' },
  where: { syntax: 'SELECT колонки\nFROM таблица\nWHERE условие;', parts: [['=  <>  !=', 'равно / не равно'], ['>  <  >=  <=', 'больше / меньше / не меньше / не больше'], ["'текст'", 'текст и даты — в одинарных кавычках, числа — без']], ex: ["SELECT name FROM customers WHERE city = 'Москва';", 'SELECT name, price FROM products WHERE price > 10000;', "SELECT id FROM orders WHERE order_date >= '2026-11-01';"], note: "Значения в кавычках чувствительны к регистру: 'москва' ≠ 'Москва'." },
  orderby: { syntax: 'SELECT колонки\nFROM таблица\nORDER BY колонка [ASC | DESC], колонка2 [ASC | DESC];', parts: [['ASC', 'по возрастанию (по умолчанию, можно не писать)'], ['DESC', 'по убыванию'], ['несколько колонок', 'сортировка по первой, при равенстве — по второй']], ex: ['SELECT name, price FROM products ORDER BY price DESC;', 'SELECT city, name FROM customers ORDER BY city, name;'], note: 'ORDER BY пишется после WHERE / GROUP BY / HAVING, но перед LIMIT.' },
  andornot: { syntax: 'WHERE условие1 AND условие2\nWHERE условие1 OR условие2\nWHERE NOT условие', parts: [['AND', 'оба условия истинны'], ['OR', 'хотя бы одно истинно'], ['NOT', 'отрицание'], ['( )', 'AND выполняется раньше OR — скобки меняют порядок']], ex: ["SELECT name FROM products WHERE category = 'Мебель' AND price < 5000;", "SELECT name FROM customers WHERE city = 'Сочи' OR city = 'Омск';", "SELECT name FROM products WHERE (category = 'Мебель' OR category = 'Освещение') AND price > 5000;"], note: 'A OR B AND C = A OR (B AND C).' },
  null: { syntax: 'WHERE колонка IS NULL\nWHERE колонка IS NOT NULL', parts: [['NULL', '«значение неизвестно» — не ноль и не пустая строка'], ['IS NULL', 'единственный способ проверить на NULL']], ex: ['SELECT name FROM customers WHERE email IS NULL;', 'SELECT name, email FROM customers WHERE email IS NOT NULL;'], note: 'email = NULL всегда даёт «неизвестно», и строка не попадает в результат.' },
  limit: { syntax: 'SELECT колонки FROM таблица\nORDER BY колонка\nLIMIT n [OFFSET k];', parts: [['LIMIT n', 'взять не больше n строк'], ['OFFSET k', 'сначала пропустить k строк'], ['TOP n', 'то же в SQL Server: SELECT TOP 3 …']], ex: ['SELECT name, price FROM products ORDER BY price DESC LIMIT 3;', 'SELECT name, price FROM products ORDER BY price LIMIT 3 OFFSET 3;'], note: 'Без ORDER BY «первые n» — случайные: порядок строк не гарантирован.' },
  like: { syntax: "WHERE колонка LIKE 'шаблон'\nWHERE колонка NOT LIKE 'шаблон'", parts: [['%', 'любое количество любых символов (в т.ч. ноль)'], ['_', 'ровно один любой символ'], ["'А%'", 'начинается на А'], ["'%а'", 'заканчивается на а'], ["'%ст%'", 'содержит «ст»']], ex: ["SELECT name FROM products WHERE name LIKE 'К%';", "SELECT name, email FROM customers WHERE email LIKE '%@yandex.ru';", "SELECT name FROM customers WHERE name LIKE '____';"], note: 'В PostgreSQL LIKE различает регистр, ILIKE — нет.' },
  in: { syntax: "WHERE колонка IN (значение1, значение2, …)\nWHERE колонка NOT IN (…)", parts: [['IN', 'значение совпадает с одним из списка'], ['NOT IN', 'не совпадает ни с одним'], ['IN (SELECT …)', 'список можно получить подзапросом']], ex: ["SELECT name FROM customers WHERE city IN ('Казань', 'Сочи');", 'SELECT name FROM products WHERE id IN (1, 5, 9);'], note: "IN ('a', 'b') = (x = 'a' OR x = 'b'), но короче." },
  between: { syntax: 'WHERE колонка BETWEEN от AND до\nWHERE колонка NOT BETWEEN от AND до', parts: [['BETWEEN', 'от … до …, обе границы включены'], ['даты', "BETWEEN '2026-10-01' AND '2026-10-31'"]], ex: ['SELECT name, price FROM products WHERE price BETWEEN 1000 AND 5000;', "SELECT id, order_date FROM orders WHERE order_date BETWEEN '2026-10-01' AND '2026-10-31';"], note: 'BETWEEN a AND b = (x >= a AND x <= b).' },
  alias: { syntax: 'SELECT колонка AS новое_имя\nFROM таблица AS t;', parts: [['колонка AS имя', 'переименовать колонку в результате'], ['FROM таблица t', 'короткое имя таблицы (AS можно не писать)'], ['t.колонка', 'обращение к колонке через псевдоним']], ex: ['SELECT name AS товар, price AS цена FROM products;', 'SELECT COUNT(*) AS всего FROM products;', "SELECT c.name FROM customers c WHERE c.city = 'Омск';"], note: 'Имя с пробелами берут в двойные кавычки: AS "цена со скидкой".' },
  insert: { syntax: 'INSERT INTO таблица (колонка1, колонка2)\nVALUES (значение1, значение2), (…);', parts: [['(колонки)', 'какие колонки заполняем'], ['VALUES', 'значения в том же порядке'], ['пропущенные', 'получат DEFAULT или NULL; id INTEGER PRIMARY KEY заполнится сам']], ex: ["INSERT INTO customers (name, city) VALUES ('Нина', 'Омск');\nSELECT * FROM customers;", "INSERT INTO products (name, category, price, stock) VALUES ('Сканер', 'Электроника', 8900, 3);\nSELECT * FROM products;"], note: 'Несколько строк одним запросом: VALUES (…), (…), (…).' },
  update: { syntax: 'UPDATE таблица\nSET колонка1 = значение, колонка2 = выражение\nWHERE условие;', parts: [['SET', 'что изменить; справа можно использовать старое значение'], ['WHERE', 'какие строки менять. Без WHERE изменятся ВСЕ строки!']], ex: ["UPDATE customers SET city = 'Омск' WHERE name = 'Глеб';\nSELECT * FROM customers;", "UPDATE products SET price = price * 1.1 WHERE category = 'Мебель';\nSELECT name, price FROM products;"], note: 'Сначала напишите SELECT с этим WHERE и убедитесь, что выбрались нужные строки.' },
  delete: { syntax: 'DELETE FROM таблица\nWHERE условие;', parts: [['DELETE FROM', 'удалить строки из таблицы'], ['WHERE', 'какие строки. Без WHERE удалятся ВСЕ строки (таблица останется)']], ex: ["DELETE FROM orders WHERE status = 'cancelled';\nSELECT * FROM orders;"], note: 'Удалить саму таблицу — DROP TABLE.' },
  minmax: { syntax: 'SELECT MIN(колонка), MAX(колонка)\nFROM таблица\n[WHERE условие];', parts: [['MIN', 'наименьшее значение'], ['MAX', 'наибольшее значение'], ['работает с', 'числами, текстом (по алфавиту) и датами']], ex: ['SELECT MIN(price), MAX(price) FROM products;', 'SELECT MAX(order_date) FROM orders;'], note: 'Чтобы узнать, КАКОЙ товар самый дорогой, нужен подзапрос или ORDER BY … LIMIT 1.' },
  count: { syntax: 'SELECT COUNT(*) FROM таблица [WHERE …];\nSELECT COUNT(колонка) FROM таблица;', parts: [['COUNT(*)', 'количество строк'], ['COUNT(колонка)', 'количество строк, где колонка не NULL'], ['COUNT(DISTINCT колонка)', 'количество разных значений']], ex: ['SELECT COUNT(*) FROM customers;', 'SELECT COUNT(email) FROM customers;', "SELECT COUNT(*) FROM orders WHERE status = 'new';"], note: '' },
  sumavg: { syntax: 'SELECT SUM(колонка), AVG(колонка)\nFROM таблица [WHERE …];', parts: [['SUM', 'сумма'], ['AVG', 'среднее'], ['выражения', 'SUM(qty * price) — сумма произведений']], ex: ['SELECT SUM(stock), AVG(price) FROM products;', 'SELECT SUM(qty * price) FROM order_items WHERE order_id = 1;'], note: 'NULL-значения в SUM и AVG пропускаются.' },
  groupby: { syntax: 'SELECT колонка, АГРЕГАТ(…)\nFROM таблица\n[WHERE …]\nGROUP BY колонка;', parts: [['GROUP BY', 'делит строки на группы с одинаковым значением'], ['агрегат', 'COUNT / SUM / AVG / MIN / MAX считается для каждой группы'], ['правило', 'в SELECT — только колонки из GROUP BY и агрегаты']], ex: ['SELECT city, COUNT(*) FROM customers GROUP BY city;', 'SELECT category, AVG(price) FROM products GROUP BY category;'], note: 'В задаче «в каждом / по каждому / для каждого» почти всегда нужен GROUP BY.' },
  having: { syntax: 'SELECT колонка, АГРЕГАТ(…)\nFROM таблица\nWHERE условие_на_строки\nGROUP BY колонка\nHAVING условие_на_группы;', parts: [['WHERE', 'фильтрует строки ДО группировки'], ['HAVING', 'фильтрует группы ПОСЛЕ — здесь можно COUNT, SUM, AVG']], ex: ['SELECT city, COUNT(*) FROM customers GROUP BY city HAVING COUNT(*) > 1;', 'SELECT category, COUNT(*) FROM products WHERE price > 2000 GROUP BY category HAVING COUNT(*) >= 2;'], note: 'Есть агрегатная функция в условии → HAVING. Нет → WHERE.' },
  case: { syntax: "CASE\n  WHEN условие1 THEN результат1\n  WHEN условие2 THEN результат2\n  ELSE результат_иначе\nEND", parts: [['WHEN … THEN', 'проверяются сверху вниз, берётся первое подошедшее'], ['ELSE', 'если ничего не подошло (без ELSE будет NULL)'], ['END', 'обязательный конец'], ["CASE колонка WHEN 'x' THEN …", 'короткая форма для сравнения на равенство']], ex: ["SELECT name, CASE WHEN price < 2000 THEN 'дешёвый' WHEN price < 10000 THEN 'средний' ELSE 'дорогой' END AS класс FROM products;", "SELECT id, CASE status WHEN 'new' THEN 'новый' WHEN 'delivered' THEN 'доставлен' ELSE 'отменён' END FROM orders;"], note: '' },
  nullfunc: { syntax: 'COALESCE(значение1, значение2, …)\nIFNULL(значение, замена)', parts: [['COALESCE', 'первое не-NULL значение из списка (стандарт SQL, PostgreSQL)'], ['IFNULL', 'то же для двух значений (SQLite, MySQL)']], ex: ["SELECT name, COALESCE(email, 'нет почты') FROM customers;", "SELECT name, IFNULL(category, 'Прочее') FROM products;"], note: 'В PostgreSQL используйте COALESCE.' },
  join: { syntax: 'SELECT t1.колонка, t2.колонка\nFROM таблица1 t1\nJOIN таблица2 t2 ON t2.ключ = t1.внешний_ключ;', parts: [['JOIN (INNER JOIN)', 'только строки, у которых нашлась пара'], ['ON', 'условие соединения'], ['псевдонимы', 'нужны, если колонка с таким именем есть в обеих таблицах']], ex: ['SELECT o.id, c.name FROM orders o JOIN customers c ON c.id = o.customer_id;', 'SELECT c.name, p.name FROM customers c JOIN orders o ON o.customer_id = c.id JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id;'], note: 'Без ON каждая строка склеится с каждой.' },
  leftjoin: { syntax: 'FROM левая l\nLEFT JOIN правая r ON …\n\nFROM левая l\nRIGHT JOIN правая r ON …', parts: [['LEFT JOIN', 'все строки левой таблицы; нет пары — справа NULL'], ['RIGHT JOIN', 'все строки правой таблицы'], ['FULL JOIN', 'все строки обеих таблиц'], ['… WHERE r.id IS NULL', 'строки левой таблицы БЕЗ пары']], ex: ['SELECT c.name, o.id FROM customers c LEFT JOIN orders o ON o.customer_id = c.id;', 'SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;'], note: 'Считая после LEFT JOIN, пишите COUNT(r.id), а не COUNT(*).' },
  selfjoin: { syntax: 'SELECT a.колонка, b.колонка\nFROM таблица a\nJOIN таблица b ON условие;', parts: [['self join', 'таблица соединяется сама с собой'], ['псевдонимы', 'обязательны: a и b — две «копии» таблицы']], ex: ['SELECT e.name, m.name AS руководитель FROM employees e JOIN employees m ON m.id = e.manager_id;'], note: '' },
  union: { syntax: 'SELECT колонки FROM таблица1\nUNION [ALL]\nSELECT колонки FROM таблица2;', parts: [['UNION', 'склеивает результаты и убирает повторы'], ['UNION ALL', 'склеивает без удаления повторов (быстрее)'], ['правило', 'одинаковое число колонок и совместимые типы']], ex: ['SELECT name FROM customers UNION SELECT name FROM employees;'], note: 'ORDER BY ставится один раз — в самом конце.' },
  exists: { syntax: 'WHERE EXISTS (SELECT 1 FROM … WHERE связь_с_внешней_таблицей)\nWHERE NOT EXISTS (…)', parts: [['EXISTS', 'истина, если подзапрос вернул хоть одну строку'], ['связь', 'внутри подзапроса ссылаются на внешнюю таблицу: o.customer_id = c.id']], ex: ['SELECT name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);', 'SELECT name FROM products p WHERE NOT EXISTS (SELECT 1 FROM order_items oi WHERE oi.product_id = p.id);'], note: '' },
  subquery: { syntax: 'WHERE колонка > (SELECT одно_значение …)\nWHERE колонка IN (SELECT список …)\nWHERE колонка > ANY (SELECT …)   -- PostgreSQL\nWHERE колонка > ALL (SELECT …)   -- PostgreSQL', parts: [['(SELECT …)', 'подзапрос в скобках выполняется отдельно'], ['одно значение', 'можно сравнивать через =, >, <'], ['список', 'IN / NOT IN'], ['ANY', 'хотя бы с одним из списка (> ANY = больше минимума)'], ['ALL', 'со всеми из списка (> ALL = больше максимума)']], ex: ['SELECT name FROM products WHERE price > (SELECT AVG(price) FROM products);', "SELECT name FROM customers WHERE id IN (SELECT customer_id FROM orders WHERE status = 'new');"], note: 'Учебная база в браузере (SQLite) не знает ANY/ALL — пишите через MIN/MAX. В PostgreSQL они работают.' },
  insertselect: { syntax: 'INSERT INTO таблица2 (колонки)\nSELECT колонки FROM таблица1\nWHERE условие;', parts: [['INSERT … SELECT', 'вставить результат запроса в другую таблицу'], ['правило', 'колонки SELECT должны совпадать по количеству и смыслу']], ex: ["INSERT INTO contacts (name, email) SELECT name, email FROM customers WHERE email IS NOT NULL;\nSELECT * FROM contacts;"], note: 'SELECT … INTO новая_таблица (из w3schools) в SQLite не работает; в PostgreSQL — CREATE TABLE новая AS SELECT ….' },
  dates: { syntax: "WHERE дата > 'ГГГГ-ММ-ДД'\nWHERE дата BETWEEN 'ГГГГ-ММ-ДД' AND 'ГГГГ-ММ-ДД'", parts: [["'2026-11-01'", 'дата — в кавычках, формат год-месяц-день'], ['сравнение', 'в этом формате даты сравниваются и сортируются правильно']], ex: ["SELECT id, order_date FROM orders WHERE order_date >= '2026-11-01';", "SELECT name FROM employees WHERE hired BETWEEN '2021-01-01' AND '2021-12-31';"], note: 'В PostgreSQL есть отдельный тип DATE и функции: CURRENT_DATE, EXTRACT(YEAR FROM дата).' },
  create: { syntax: 'CREATE TABLE таблица (\n  колонка ТИП,\n  колонка ТИП\n);\nALTER TABLE таблица ADD COLUMN колонка ТИП;\nALTER TABLE таблица RENAME COLUMN старое TO новое;\nALTER TABLE таблица DROP COLUMN колонка;\nDROP TABLE таблица;', parts: [['INTEGER', 'целое число'], ['TEXT / VARCHAR(n)', 'текст'], ['REAL', 'дробное число'], ['DECIMAL(10,2)', 'точное дробное — для денег'], ['DROP TABLE', 'удалить таблицу вместе с данными']], ex: ["CREATE TABLE books (title TEXT, author TEXT, year INTEGER);\nINSERT INTO books VALUES ('Идиот', 'Достоевский', 1869);\nSELECT * FROM books;", "ALTER TABLE customers ADD COLUMN phone TEXT;\nSELECT * FROM customers;"], note: '' },
  constraints: { syntax: "CREATE TABLE таблица (\n  id INTEGER PRIMARY KEY,\n  колонка ТИП NOT NULL UNIQUE,\n  колонка ТИП CHECK (условие),\n  колонка ТИП DEFAULT значение,\n  колонка ТИП REFERENCES другая(id)\n);", parts: [['PRIMARY KEY', 'уникальный идентификатор строки'], ['NOT NULL', 'обязательно к заполнению'], ['UNIQUE', 'без повторов'], ['CHECK (…)', 'значение должно проходить проверку'], ['DEFAULT', 'значение, если колонку не указали'], ['REFERENCES', 'внешний ключ: ссылка должна существовать']], ex: ["CREATE TABLE cars (id INTEGER PRIMARY KEY, model TEXT NOT NULL UNIQUE, doors INTEGER CHECK (doors BETWEEN 2 AND 5), color TEXT DEFAULT 'белый');\nINSERT INTO cars (id, model, doors) VALUES (1, 'Нива', 3);\nSELECT * FROM cars;"], note: 'Проверка внешних ключей в SQLite включается командой PRAGMA foreign_keys = ON (тренажёр делает это сам).' },
  index: { syntax: 'CREATE INDEX имя ON таблица (колонка);\nCREATE UNIQUE INDEX имя ON таблица (колонка);\nCREATE INDEX имя ON таблица (колонка1, колонка2);\nDROP INDEX имя;', parts: [['INDEX', 'ускоряет поиск и сортировку по колонке, замедляет запись'], ['UNIQUE INDEX', 'ещё и запрещает повторы'], ['составной', 'для условий сразу по нескольким колонкам']], ex: ["CREATE INDEX idx_orders_date ON orders (order_date);\nSELECT name, sql FROM sqlite_master WHERE type = 'index';"], note: 'Имя индекса принято писать как idx_таблица_колонка.' },
  combo: { syntax: 'SELECT колонки, АГРЕГАТ(…)\nFROM таблица t\nJOIN другая d ON d.id = t.d_id\nWHERE условие_на_строки\nGROUP BY колонки\nHAVING условие_на_группы\nORDER BY колонка DESC, колонка2\nLIMIT n;', parts: [['порядок записи', 'SELECT → FROM → JOIN → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT'], ['порядок выполнения', 'FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT'], ['ORDER BY агрегат', 'сортировать можно по COUNT(*), SUM(…) или по псевдониму колонки'], ['второй ключ', 'при равенстве первого ключа строки сортируются по второму'], ['подзапрос во FROM', 'FROM (SELECT … GROUP BY …) — сначала посчитать по группам, потом агрегировать ещё раз']], ex: ['SELECT c.name, COUNT(*) AS cnt FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY c.id, c.name ORDER BY cnt DESC, c.name;', 'SELECT category, AVG(price) FROM products WHERE stock > 0 GROUP BY category HAVING COUNT(*) >= 3 ORDER BY AVG(price) DESC LIMIT 2;'], note: 'Собирайте запрос по шагам: сначала FROM и JOIN, проверьте «▶ Выполнить», затем добавляйте WHERE, GROUP BY, HAVING, ORDER BY — по одной части.' },
  view: { syntax: 'CREATE VIEW имя AS\nSELECT …;\n\nSELECT * FROM имя;\nDROP VIEW имя;', parts: [['VIEW', 'сохранённый SELECT; к нему обращаются как к таблице'], ['данные', 'всегда свежие: VIEW не хранит копию']], ex: ['CREATE VIEW expensive AS SELECT name, price FROM products WHERE price >= 20000;\nSELECT * FROM expensive;'], note: '' }
};
TOPICS.forEach(function (t) { t.syntax = SYNTAX[t.id]; });

window.TRAINER = { schema: SCHEMA, topics: TOPICS, tables: TABLES_INFO, lit: lit };
})();
