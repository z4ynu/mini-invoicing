INSERT INTO orgs (id, name) VALUES
  (1, 'Harbor Plumbing'),
  (2, 'Summit Cleaning');

INSERT INTO users (id, org_id, name, token) VALUES
  (1, 1, 'Maria (Harbor Plumbing)', 'demo-maria'),
  (2, 2, 'Devon (Summit Cleaning)', 'demo-devon');

INSERT INTO customers (id, org_id, name, email) VALUES
  (1, 1, 'Lakeside Dental',  'accounts@lakeside.example'),
  (2, 1, 'Corner Bakery',    'owner@cornerbakery.example'),
  (3, 1, 'Pine Street Gym',  'billing@pinestreet.example'),
  (4, 2, 'Oak Tower Offices', 'ap@oaktower.example'),
  (5, 2, 'Willow Preschool', 'office@willow.example');

INSERT INTO invoices (id, org_id, customer_id, number, issued_on) VALUES
  (1, 1, 1, 'HP-1001', '2026-10-05'),
  (2, 1, 2, 'HP-1002', '2026-10-19'),
  (3, 2, 4, 'SC-2001', '2026-10-21'),
  (4, 1, 3, 'HP-1003', '2026-11-02'),
  (5, 2, 5, 'SC-2002', '2026-11-09'),
  (6, 1, 1, 'HP-1004', '2026-11-16'),
  (7, 1, 2, 'HP-1005', '2026-11-30'),
  (8, 2, 4, 'SC-2003', '2026-12-01');

INSERT INTO line_items (invoice_id, description, quantity, unit_price) VALUES
  (1, 'Boiler inspection',        1,    250.00),
  (1, 'Replacement valve',        2,    125.00),
  (2, 'Emergency call-out',       1,    180.00),
  (2, 'Pipe repair (materials)',  1,    640.10),
  (3, 'Weekly office cleaning',   4,    310.00),
  (4, 'Water heater service',     1,    612.30),
  (5, 'Carpet deep clean',        3,    145.00),
  (6, 'Sealant (per metre)',      2.5,   33.33),
  (7, 'Annual maintenance plan',  1,    945.00),
  (8, 'Window cleaning',          2,    220.00);

INSERT INTO payments (invoice_id, amount, created_at) VALUES
  (1, 500.00, '2026-10-12T09:00:00Z'),
  (2,  51.11, '2026-10-25T09:00:00Z'),
  (2, 100.33, '2026-11-08T09:00:00Z'),
  (2, 668.66, '2026-11-22T09:00:00Z'),
  (3, 620.00, '2026-11-01T09:00:00Z'),
  (4,  50.00, '2026-11-10T09:00:00Z'),
  (4, 100.00, '2026-11-24T09:00:00Z'),
  (5, 435.00, '2026-11-20T09:00:00Z');
