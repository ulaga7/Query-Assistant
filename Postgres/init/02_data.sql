INSERT INTO users (name, email) VALUES
('Alice', 'alice@test.com'),
('Bob', 'bob@test.com');

INSERT INTO addresses (user_id, city, country) VALUES
(1, 'Pune', 'India'),
(2, 'Mumbai', 'India');

INSERT INTO categories (name) VALUES
('Electronics'),
('Books');

INSERT INTO products (name, price, category_id) VALUES
('Laptop', 80000, 1),
('Phone', 50000, 1),
('Novel', 500, 2);

INSERT INTO suppliers (name) VALUES
('Supplier A'),
('Supplier B');

INSERT INTO product_suppliers VALUES
(1,1), (2,1), (3,2);

INSERT INTO orders (user_id) VALUES
(1), (2);

INSERT INTO order_items (order_id, product_id, quantity) VALUES
(1,1,1),
(1,3,2),
(2,2,1);

INSERT INTO payments (order_id, amount, status) VALUES
(1,81000,'SUCCESS'),
(2,50000,'SUCCESS');

INSERT INTO reviews (user_id, product_id, rating, comment) VALUES
(1,1,5,'Great laptop'),
(2,2,4,'Good phone');