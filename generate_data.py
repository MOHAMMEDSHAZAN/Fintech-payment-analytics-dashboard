import random
from datetime import datetime, timedelta

random.seed(42)

# --- 1. Initial Data (Section 8) ---
initial_customers = [
    (1, 'Rahul Sharma', 'Mumbai', '2025-01-05'),
    (2, 'Priya Verma', 'Delhi', '2025-01-10'),
    (3, 'Amit Patel', 'Pune', '2025-01-15'),
    (4, 'Sneha Joshi', 'Bangalore', '2025-02-01'),
    (5, 'Rohan Gupta', 'Hyderabad', '2025-02-10')
]

initial_merchants = [
    (101, 'Amazon', 'E-Commerce', 'Bangalore'),
    (102, 'Swiggy', 'Food Delivery', 'Bangalore'),
    (103, 'Flipkart', 'E-Commerce', 'Bangalore'),
    (104, 'Apollo Pharmacy', 'Healthcare', 'Pune'),
    (105, 'IRCTC', 'Travel', 'Delhi')
]

initial_transactions = [
    (1001, 1, 101, '2025-03-01 10:15:00', 4500.00, 'UPI', 'Success', None),
    (1002, 2, 102, '2025-03-01 12:30:00', 850.00, 'Credit Card', 'Success', None),
    (1003, 3, 103, '2025-03-02 15:45:00', 7200.00, 'UPI', 'Failed', 'Insufficient Balance'),
    (1004, 4, 104, '2025-03-03 09:20:00', 1200.00, 'Debit Card', 'Success', None),
    (1005, 5, 105, '2025-03-03 18:10:00', 3500.00, 'Net Banking', 'Success', None),
    (1006, 1, 102, '2025-03-04 20:15:00', 1800.00, 'UPI', 'Failed', 'Technical Error'),
    (1007, 3, 101, '2025-03-05 11:40:00', 12500.00, 'Credit Card', 'Success', None),
    (1008, 2, 104, '2025-03-06 14:25:00', 2500.00, 'UPI', 'Success', None)
]

# --- 2. Additional Customers (Up to 120 total) ---
first_names = [
    'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Ayaan', 'Krishna', 'Ishaan',
    'Shaurya', 'Atharv', 'Advik', 'Pranav', 'Advaith', 'Kabir', 'Ananya', 'Diya', 'Gauri', 'Aadhya',
    'Pari', 'Anushka', 'Khushi', 'Angel', 'Navya', 'Avani', 'Sara', 'Myra', 'Ira', 'Riya',
    'Neha', 'Kavita', 'Manish', 'Deepak', 'Suresh', 'Vikram', 'Anil', 'Sunil', 'Pooja', 'Divya',
    'Nikhil', 'Tanvi', 'Abhishek', 'Kartik', 'Siddharth', 'Meera', 'Roshni', 'Harsh', 'Mohit', 'Kunal',
    'Simran', 'Akash', 'Shruti', 'Varun', 'Tarun', 'Shalini', 'Kiran', 'Rajesh', 'Preeti', 'Swati'
]
last_names = [
    'Verma', 'Sharma', 'Patel', 'Joshi', 'Gupta', 'Singh', 'Kumar', 'Reddy', 'Mehta', 'Nair',
    'Iyer', 'Deshmukh', 'Chopra', 'Malhotra', 'Bhatia', 'Saxena', 'Kapoor', 'Banerjee', 'Chatterjee', 'Das',
    'Bose', 'Mukherjee', 'Dutta', 'Mishra', 'Pandey', 'Tiwari', 'Yadav', 'Choudhury', 'Kulkarni', 'Pillai'
]
cities = ['Mumbai', 'Delhi', 'Bangalore', 'Pune', 'Hyderabad', 'Chennai', 'Kolkata', 'Ahmedabad', 'Jaipur', 'Lucknow', 'Chandigarh', 'Kochi']

customers = list(initial_customers)
used_names = {c[1] for c in customers}

for cid in range(6, 121):
    while True:
        cname = f"{random.choice(first_names)} {random.choice(last_names)}"
        if cname not in used_names:
            used_names.add(cname)
            break
    city = random.choice(cities)
    # Signup between 2024-06-01 and 2025-02-15
    signup_days = random.randint(0, 250)
    sdate = datetime(2024, 6, 1) + timedelta(days=signup_days)
    customers.append((cid, cname, city, sdate.strftime('%Y-%m-%d')))

# --- 3. Additional Merchants (Up to 35 total) ---
extra_merchants_data = [
    ('Zomato', 'Food Delivery', 'Delhi'),
    ('Uber', 'Travel', 'Bangalore'),
    ('Ola Cabs', 'Travel', 'Bangalore'),
    ('MakeMyTrip', 'Travel', 'Delhi'),
    ('Blinkit', 'Grocery', 'Delhi'),
    ('Zepto', 'Grocery', 'Mumbai'),
    ('BigBasket', 'Grocery', 'Bangalore'),
    ('Myntra', 'E-Commerce', 'Bangalore'),
    ('Ajio', 'E-Commerce', 'Mumbai'),
    ('Tata Neu', 'E-Commerce', 'Mumbai'),
    ('BookMyShow', 'Entertainment', 'Mumbai'),
    ('Netflix India', 'Entertainment', 'Mumbai'),
    ('Spotify India', 'Entertainment', 'Mumbai'),
    ('Hotstar', 'Entertainment', 'Mumbai'),
    ('PVR Cinemas', 'Entertainment', 'Delhi'),
    ('Netmeds', 'Healthcare', 'Chennai'),
    ('Tata 1mg', 'Healthcare', 'Delhi'),
    ('Practo', 'Healthcare', 'Bangalore'),
    ('Max Healthcare', 'Healthcare', 'Delhi'),
    ('Unacademy', 'Education', 'Bangalore'),
    ('Byjus', 'Education', 'Bangalore'),
    ('Coursera', 'Education', 'Delhi'),
    ('Simplilearn', 'Education', 'Bangalore'),
    ('BSES Rajdhani', 'Utilities', 'Delhi'),
    ('Adani Electricity', 'Utilities', 'Mumbai'),
    ('BESCOM', 'Utilities', 'Bangalore'),
    ('Mahanagar Gas', 'Utilities', 'Mumbai'),
    ('Airtel Payments', 'Utilities', 'Delhi'),
    ('Jio Telecom', 'Utilities', 'Mumbai'),
    ('Decathlon India', 'E-Commerce', 'Bangalore')
]

merchants = list(initial_merchants)
for idx, (mname, mcat, mcity) in enumerate(extra_merchants_data, start=106):
    merchants.append((idx, mname, mcat, mcity))

# --- 4. Transactions (Up to 1,250 total) ---
transactions = list(initial_transactions)

payment_methods = ['UPI', 'Credit Card', 'Debit Card', 'Net Banking']
pm_weights = [0.55, 0.25, 0.12, 0.08]

failure_reasons = [
    'Insufficient Balance',
    'Technical Error',
    'Bank Declined',
    'Network Error',
    'Authentication Failed'
]
fr_weights = [0.40, 0.25, 0.18, 0.10, 0.07]

# Date range: 2025-01-01 00:00:00 to 2025-03-31 23:59:59
start_dt = datetime(2025, 1, 1, 0, 0, 0)
total_seconds = int((datetime(2025, 3, 31, 23, 59, 59) - start_dt).total_seconds())

# Peak hours modeling: higher weights during 10:00-14:00 and 19:00-22:00
hour_weights = [
    1, 1, 1, 1, 1, 2,  # 00-05
    4, 6, 8, 12, 16, 18, # 06-11
    20, 19, 14, 12, 14, 16, # 12-17
    22, 25, 24, 20, 10, 4   # 18-23
]

merchant_cats = {m[0]: m[2] for m in merchants}

# Track customer spend and last tx time to inject anomalies
cust_tx_count = {c[0]: 0 for c in customers}
for t in initial_transactions:
    cust_tx_count[t[1]] += 1

next_tx_id = 1009

while len(transactions) < 1250:
    cid = random.randint(1, 120)
    mid = random.randint(101, 135)
    cat = merchant_cats[mid]

    # Weighted hour selection
    hour = random.choices(range(24), weights=hour_weights)[0]
    minute = random.randint(0, 59)
    second = random.randint(0, 59)
    day_offset = random.randint(0, 89) # 90 days Jan-Mar 2025
    tx_dt = datetime(2025, 1, 1) + timedelta(days=day_offset, hours=hour, minutes=minute, seconds=second)

    # Realistic amounts based on category
    if cat == 'Food Delivery':
        amt = round(random.uniform(150, 1800), 2)
    elif cat == 'Grocery':
        amt = round(random.uniform(250, 4500), 2)
    elif cat == 'Entertainment':
        amt = round(random.uniform(199, 3200), 2)
    elif cat == 'Utilities':
        amt = round(random.uniform(300, 6000), 2)
    elif cat == 'Travel':
        amt = round(random.uniform(800, 18000), 2)
    elif cat == 'Healthcare':
        amt = round(random.uniform(400, 15000), 2)
    elif cat == 'Education':
        amt = round(random.uniform(1500, 25000), 2)
    else: # E-Commerce
        amt = round(random.uniform(500, 35000), 2)

    # Payment method selection
    pm = random.choices(payment_methods, weights=pm_weights)[0]

    # Status probability: UPI 84% success, Credit Card 82%, Debit Card 78%, Net Banking 72%
    success_rate = 0.84 if pm == 'UPI' else (0.82 if pm == 'Credit Card' else (0.78 if pm == 'Debit Card' else 0.72))
    is_success = random.random() < success_rate

    if is_success:
        status = 'Success'
        reason = None
    else:
        status = 'Failed'
        reason = random.choices(failure_reasons, weights=fr_weights)[0]

    transactions.append((next_tx_id, cid, mid, tx_dt.strftime('%Y-%m-%d %H:%M:%S'), amt, pm, status, reason))
    next_tx_id += 1

# Inject explicit rule-based anomalies for testability
# Rule 1: Amount significantly above customer average (e.g. Customer 7 spending ₹78,000 when avg is ₹1,200)
transactions.append((next_tx_id, 7, 101, '2025-03-15 14:10:00', 88500.00, 'Credit Card', 'Success', None))
next_tx_id += 1

# Rule 2: Multiple failed transactions by same customer in succession (Customer 14)
for i in range(4):
    transactions.append((next_tx_id, 14, 103, f'2025-03-20 16:0{i}:00', 4500.00, 'UPI', 'Failed', 'Insufficient Balance'))
    next_tx_id += 1

# Rule 3: High value transaction (> ₹100,000)
transactions.append((next_tx_id, 22, 105, '2025-03-22 11:30:00', 145000.00, 'Net Banking', 'Success', None))
next_tx_id += 1

# Rule 4: Multiple rapid transactions within short timeframe (Customer 35 making 3 transactions in 1 minute)
transactions.append((next_tx_id, 35, 102, '2025-03-25 19:40:10', 1200.00, 'UPI', 'Success', None))
next_tx_id += 1
transactions.append((next_tx_id, 35, 102, '2025-03-25 19:40:40', 1200.00, 'UPI', 'Success', None))
next_tx_id += 1
transactions.append((next_tx_id, 35, 102, '2025-03-25 19:41:05', 1200.00, 'UPI', 'Success', None))
next_tx_id += 1

# Rule 5: Repeated technical/payment failures for Merchant 115 (PVR Cinemas)
for i in range(3):
    transactions.append((next_tx_id, 40 + i, 115, f'2025-03-28 20:1{i}:00', 1500.00, 'Credit Card', 'Failed', 'Technical Error'))
    next_tx_id += 1

# Sort transactions by transaction_date for natural ordering
transactions.sort(key=lambda x: x[3])
# Re-assign transaction IDs sequentially starting at 1001
updated_txs = []
for idx, t in enumerate(transactions, start=1001):
    updated_txs.append((idx, t[1], t[2], t[3], t[4], t[5], t[6], t[7]))

print(f"Generated {len(customers)} customers, {len(merchants)} merchants, and {len(updated_txs)} transactions.")

# Write SQL file
with open(r'c:\Users\moham\OneDrive\Desktop\Fintech\database\03_insert_sample_data.sql', 'w', encoding='utf-8') as f:
    f.write("-- =============================================================================\n")
    f.write("-- FinTech Payment Analytics System\n")
    f.write("-- Script: 03_insert_sample_data.sql\n")
    f.write(f"-- Description: Populates {len(customers)} customers, {len(merchants)} merchants, and {len(updated_txs)} transactions\n")
    f.write("-- Target RDBMS: MySQL 8.0+\n")
    f.write("-- =============================================================================\n\n")
    f.write("USE payment_analytics_db;\n\n")
    f.write("SET FOREIGN_KEY_CHECKS = 0;\n")
    f.write("TRUNCATE TABLE transactions;\n")
    f.write("TRUNCATE TABLE merchants;\n")
    f.write("TRUNCATE TABLE customers;\n")
    f.write("SET FOREIGN_KEY_CHECKS = 1;\n\n")

    # Customers
    f.write("-- -----------------------------------------------------------------------------\n")
    f.write("-- 1. Insert Customers\n")
    f.write("-- -----------------------------------------------------------------------------\n")
    f.write("INSERT INTO customers (customer_id, customer_name, city, signup_date) VALUES\n")
    cust_vals = [f"({c[0]}, '{c[1]}', '{c[2]}', '{c[3]}')" for c in customers]
    f.write(",\n".join(cust_vals) + ";\n\n")

    # Merchants
    f.write("-- -----------------------------------------------------------------------------\n")
    f.write("-- 2. Insert Merchants\n")
    f.write("-- -----------------------------------------------------------------------------\n")
    f.write("INSERT INTO merchants (merchant_id, merchant_name, merchant_category, city) VALUES\n")
    merch_vals = [f"({m[0]}, '{m[1]}', '{m[2]}', '{m[3]}')" for m in merchants]
    f.write(",\n".join(merch_vals) + ";\n\n")

    # Transactions in batches of 200
    f.write("-- -----------------------------------------------------------------------------\n")
    f.write("-- 3. Insert Transactions\n")
    f.write("-- -----------------------------------------------------------------------------\n")
    batch_size = 200
    for i in range(0, len(updated_txs), batch_size):
        batch = updated_txs[i:i+batch_size]
        f.write("INSERT INTO transactions (transaction_id, customer_id, merchant_id, transaction_date, amount, payment_method, transaction_status, failure_reason) VALUES\n")
        tx_vals = []
        for t in batch:
            reason_str = f"'{t[7]}'" if t[7] else "NULL"
            tx_vals.append(f"({t[0]}, {t[1]}, {t[2]}, '{t[3]}', {t[4]:.2f}, '{t[5]}', '{t[6]}', {reason_str})")
        f.write(",\n".join(tx_vals) + ";\n\n")
