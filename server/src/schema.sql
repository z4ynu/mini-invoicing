CREATE TABLE orgs (
  id   integer PRIMARY KEY,
  name text NOT NULL
);

CREATE TABLE users (
  id     integer PRIMARY KEY,
  org_id integer NOT NULL REFERENCES orgs(id),
  name   text NOT NULL,
  token  text NOT NULL UNIQUE
);

CREATE TABLE customers (
  id     integer PRIMARY KEY,
  org_id integer NOT NULL REFERENCES orgs(id),
  name   text NOT NULL,
  email  text NOT NULL
);

CREATE TABLE invoices (
  id          integer PRIMARY KEY,
  org_id      integer NOT NULL REFERENCES orgs(id),
  customer_id integer NOT NULL REFERENCES customers(id),
  number      text NOT NULL,
  issued_on   text NOT NULL
);

CREATE TABLE line_items (
  id          serial PRIMARY KEY,
  invoice_id  integer NOT NULL REFERENCES invoices(id),
  description text NOT NULL,
  quantity    numeric(10,2) NOT NULL,
  unit_price  numeric(12,2) NOT NULL
);

CREATE TABLE payments (
  id         serial PRIMARY KEY,
  invoice_id integer NOT NULL REFERENCES invoices(id),
  amount     numeric(12,2) NOT NULL CHECK (amount > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE refunds (
  id         serial PRIMARY KEY,
  invoice_id integer NOT NULL REFERENCES invoices(id),
  amount     numeric(12,2) NOT NULL CHECK (amount > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);
