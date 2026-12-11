# WOMEN SAFETY & EMERGENCY ALERT SYSTEM
## DATABASE HANDOVER DOCUMENT

Generated: 13-11-2026 01:19
Database: women_safety.db
Database type: SQLite
SQLite version: 3.50.4

## 1. DATABASE OVERVIEW

Total tables: 12

## 2. TABLE: alert_notifications

### Table definition
```sql
CREATE TABLE alert_notifications (
            notification_id INTEGER PRIMARY KEY AUTOINCREMENT,
            request_id INTEGER NOT NULL,
            contact_id INTEGER,
            recipient_phone TEXT NOT NULL,
            notification_type TEXT NOT NULL
                CHECK(notification_type IN ('SMS', 'Email', 'App')),
            delivery_status TEXT NOT NULL DEFAULT 'Pending'
                CHECK(delivery_status IN (
                    'Pending', 'Sent', 'Failed', 'Delivered'
                )),
            message TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (request_id)
                REFERENCES emergency_requests(request_id),
            FOREIGN KEY (contact_id)
                REFERENCES emergency_contacts(contact_id)
        )
```

### Columns

| Column | Data Type | Not Null | Default | Primary Key |
|---|---|---|---|---|
| notification_id | INTEGER | No | - | Yes |
| request_id | INTEGER | Yes | - | No |
| contact_id | INTEGER | No | - | No |
| recipient_phone | TEXT | Yes | - | No |
| notification_type | TEXT | Yes | - | No |
| delivery_status | TEXT | Yes | 'Pending' | No |
| message | TEXT | No | - | No |
| created_at | TEXT | No | CURRENT_TIMESTAMP | No |

### Foreign keys

- `contact_id` references `emergency_contacts(contact_id)`
- `request_id` references `emergency_requests(request_id)`

Current record count: 0

## 2. TABLE: emergency_contacts

### Table definition
```sql
CREATE TABLE emergency_contacts (
    contact_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
)
```

### Columns

| Column | Data Type | Not Null | Default | Primary Key |
|---|---|---|---|---|
| contact_id | INTEGER | No | - | Yes |
| user_id | INTEGER | Yes | - | No |
| name | TEXT | Yes | - | No |
| phone | TEXT | Yes | - | No |

### Foreign keys

- `user_id` references `users(user_id)`

Current record count: 4

## 2. TABLE: emergency_requests

### Table definition
```sql
CREATE TABLE "emergency_requests" (
                request_id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
                location TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'Pending'
                    CHECK (
                        status IN (
                            'Pending', 'In Progress',
                            'Resolved', 'Cancelled'
                        )
                    ),
                FOREIGN KEY (user_id) REFERENCES users(user_id)
            )
```

### Columns

| Column | Data Type | Not Null | Default | Primary Key |
|---|---|---|---|---|
| request_id | INTEGER | No | - | Yes |
| user_id | INTEGER | Yes | - | No |
| timestamp | TEXT | No | CURRENT_TIMESTAMP | No |
| location | TEXT | Yes | - | No |
| status | TEXT | Yes | 'Pending' | No |

### Foreign keys

- `user_id` references `users(user_id)`

Current record count: 5

## 2. TABLE: feedback

### Table definition
```sql
CREATE TABLE feedback (
            feedback_id INTEGER PRIMARY KEY AUTOINCREMENT,
            request_id INTEGER NOT NULL UNIQUE,
            user_id INTEGER NOT NULL,
            rating INTEGER NOT NULL
                CHECK(rating BETWEEN 1 AND 5),
            comments TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (request_id)
                REFERENCES emergency_requests(request_id),
            FOREIGN KEY (user_id)
                REFERENCES users(user_id)
        )
```

### Columns

| Column | Data Type | Not Null | Default | Primary Key |
|---|---|---|---|---|
| feedback_id | INTEGER | No | - | Yes |
| request_id | INTEGER | Yes | - | No |
| user_id | INTEGER | Yes | - | No |
| rating | INTEGER | Yes | - | No |
| comments | TEXT | No | - | No |
| created_at | TEXT | No | CURRENT_TIMESTAMP | No |

### Foreign keys

- `user_id` references `users(user_id)`
- `request_id` references `emergency_requests(request_id)`

Current record count: 0

## 2. TABLE: location_history

### Table definition
```sql
CREATE TABLE location_history (
            history_id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            request_id INTEGER,
            latitude REAL NOT NULL
                CHECK(latitude BETWEEN -90 AND 90),
            longitude REAL NOT NULL
                CHECK(longitude BETWEEN -180 AND 180),
            recorded_at TEXT DEFAULT CURRENT_TIMESTAMP,
            source TEXT NOT NULL DEFAULT 'Sample',
            FOREIGN KEY (user_id)
                REFERENCES users(user_id),
            FOREIGN KEY (request_id)
                REFERENCES emergency_requests(request_id)
        )
```

### Columns

| Column | Data Type | Not Null | Default | Primary Key |
|---|---|---|---|---|
| history_id | INTEGER | No | - | Yes |
| user_id | INTEGER | Yes | - | No |
| request_id | INTEGER | No | - | No |
| latitude | REAL | Yes | - | No |
| longitude | REAL | Yes | - | No |
| recorded_at | TEXT | No | CURRENT_TIMESTAMP | No |
| source | TEXT | Yes | 'Sample' | No |

### Foreign keys

- `request_id` references `emergency_requests(request_id)`
- `user_id` references `users(user_id)`

Current record count: 0

## 2. TABLE: request_assignments

### Table definition
```sql
CREATE TABLE request_assignments (
            assignment_id INTEGER PRIMARY KEY AUTOINCREMENT,
            request_id INTEGER NOT NULL,
            agency_id INTEGER NOT NULL,
            assigned_at TEXT DEFAULT CURRENT_TIMESTAMP,
            assignment_status TEXT NOT NULL DEFAULT 'Assigned'
                CHECK(assignment_status IN (
                    'Assigned', 'Accepted',
                    'Completed', 'Rejected'
                )),
            notes TEXT,
            FOREIGN KEY (request_id)
                REFERENCES emergency_requests(request_id),
            FOREIGN KEY (agency_id)
                REFERENCES responder_agencies(agency_id)
        )
```

### Columns

| Column | Data Type | Not Null | Default | Primary Key |
|---|---|---|---|---|
| assignment_id | INTEGER | No | - | Yes |
| request_id | INTEGER | Yes | - | No |
| agency_id | INTEGER | Yes | - | No |
| assigned_at | TEXT | No | CURRENT_TIMESTAMP | No |
| assignment_status | TEXT | Yes | 'Assigned' | No |
| notes | TEXT | No | - | No |

### Foreign keys

- `agency_id` references `responder_agencies(agency_id)`
- `request_id` references `emergency_requests(request_id)`

Current record count: 0

## 2. TABLE: request_status_history

### Table definition
```sql
CREATE TABLE request_status_history (
            history_id INTEGER PRIMARY KEY AUTOINCREMENT,
            request_id INTEGER NOT NULL,
            old_status TEXT,
            new_status TEXT NOT NULL
                CHECK(new_status IN (
                    'Pending', 'In Progress',
                    'Resolved', 'Cancelled'
                )),
            changed_at TEXT DEFAULT CURRENT_TIMESTAMP,
            notes TEXT,
            FOREIGN KEY (request_id)
                REFERENCES emergency_requests(request_id)
        )
```

### Columns

| Column | Data Type | Not Null | Default | Primary Key |
|---|---|---|---|---|
| history_id | INTEGER | No | - | Yes |
| request_id | INTEGER | Yes | - | No |
| old_status | TEXT | No | - | No |
| new_status | TEXT | Yes | - | No |
| changed_at | TEXT | No | CURRENT_TIMESTAMP | No |
| notes | TEXT | No | - | No |

### Foreign keys

- `request_id` references `emergency_requests(request_id)`

Current record count: 5

## 2. TABLE: responder_agencies

### Table definition
```sql
CREATE TABLE responder_agencies (
            agency_id INTEGER PRIMARY KEY AUTOINCREMENT,
            agency_name TEXT NOT NULL,
            agency_type TEXT NOT NULL,
            phone TEXT,
            address TEXT,
            is_active INTEGER NOT NULL DEFAULT 1
                CHECK(is_active IN (0, 1))
        )
```

### Columns

| Column | Data Type | Not Null | Default | Primary Key |
|---|---|---|---|---|
| agency_id | INTEGER | No | - | Yes |
| agency_name | TEXT | Yes | - | No |
| agency_type | TEXT | Yes | - | No |
| phone | TEXT | No | - | No |
| address | TEXT | No | - | No |
| is_active | INTEGER | Yes | 1 | No |

### Foreign keys

No foreign keys.

Current record count: 0

## 2. TABLE: responder_profiles

### Table definition
```sql
CREATE TABLE responder_profiles (
            responder_id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL UNIQUE,
            agency_id INTEGER NOT NULL,
            designation TEXT NOT NULL,
            availability_status TEXT NOT NULL DEFAULT 'Available'
                CHECK (
                    availability_status IN (
                        'Available', 'Busy', 'Unavailable'
                    )
                ),
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY (user_id)
                REFERENCES users(user_id),

            FOREIGN KEY (agency_id)
                REFERENCES responder_agencies(agency_id)
        )
```

### Columns

| Column | Data Type | Not Null | Default | Primary Key |
|---|---|---|---|---|
| responder_id | INTEGER | No | - | Yes |
| user_id | INTEGER | Yes | - | No |
| agency_id | INTEGER | Yes | - | No |
| designation | TEXT | Yes | - | No |
| availability_status | TEXT | Yes | 'Available' | No |
| created_at | TEXT | No | CURRENT_TIMESTAMP | No |

### Foreign keys

- `agency_id` references `responder_agencies(agency_id)`
- `user_id` references `users(user_id)`

Current record count: 0

## 2. TABLE: roads

### Table definition
```sql
CREATE TABLE "roads" (
                road_id INTEGER PRIMARY KEY AUTOINCREMENT,
                from_location INTEGER NOT NULL,
                to_location INTEGER NOT NULL,
                distance REAL NOT NULL CHECK (distance >= 0),
                CHECK (from_location != to_location),
                UNIQUE (from_location, to_location),
                FOREIGN KEY (from_location)
                    REFERENCES safe_locations(location_id),
                FOREIGN KEY (to_location)
                    REFERENCES safe_locations(location_id)
            )
```

### Columns

| Column | Data Type | Not Null | Default | Primary Key |
|---|---|---|---|---|
| road_id | INTEGER | No | - | Yes |
| from_location | INTEGER | Yes | - | No |
| to_location | INTEGER | Yes | - | No |
| distance | REAL | Yes | - | No |

### Foreign keys

- `to_location` references `safe_locations(location_id)`
- `from_location` references `safe_locations(location_id)`

Current record count: 5

## 2. TABLE: safe_locations

### Table definition
```sql
CREATE TABLE safe_locations (
    location_id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    coordinates TEXT
)
```

### Columns

| Column | Data Type | Not Null | Default | Primary Key |
|---|---|---|---|---|
| location_id | INTEGER | No | - | Yes |
| name | TEXT | Yes | - | No |
| type | TEXT | Yes | - | No |
| coordinates | TEXT | No | - | No |

### Foreign keys

No foreign keys.

Current record count: 4

## 2. TABLE: users

### Table definition
```sql
CREATE TABLE users (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL
, email TEXT, role TEXT NOT NULL DEFAULT 'user', account_status TEXT NOT NULL DEFAULT 'Active', created_at TEXT)
```

### Columns

| Column | Data Type | Not Null | Default | Primary Key |
|---|---|---|---|---|
| user_id | INTEGER | No | - | Yes |
| name | TEXT | Yes | - | No |
| phone | TEXT | Yes | - | No |
| password_hash | TEXT | Yes | - | No |
| email | TEXT | No | - | No |
| role | TEXT | Yes | 'user' | No |
| account_status | TEXT | Yes | 'Active' | No |
| created_at | TEXT | No | - | No |

### Foreign keys

No foreign keys.

Current record count: 4

## 3. INDEXES

- **idx_notifications_contact** — Table: `alert_notifications`
  - SQL: `CREATE INDEX idx_notifications_contact ON alert_notifications(contact_id)`
- **idx_notifications_request** — Table: `alert_notifications`
  - SQL: `CREATE INDEX idx_notifications_request
        ON alert_notifications(request_id)
        `
- **idx_emergency_contacts_user** — Table: `emergency_contacts`
  - SQL: `CREATE INDEX idx_emergency_contacts_user ON emergency_contacts(user_id)`
- **idx_requests_user** — Table: `emergency_requests`
  - SQL: `CREATE INDEX idx_requests_user
            ON emergency_requests(user_id)
        `
- **idx_feedback_user** — Table: `feedback`
  - SQL: `CREATE INDEX idx_feedback_user ON feedback(user_id)`
- **idx_location_history_request** — Table: `location_history`
  - SQL: `CREATE INDEX idx_location_history_request ON location_history(request_id)`
- **idx_location_history_user** — Table: `location_history`
  - SQL: `CREATE INDEX idx_location_history_user
        ON location_history(user_id)
        `
- **idx_assignments_agency** — Table: `request_assignments`
  - SQL: `CREATE INDEX idx_assignments_agency
        ON request_assignments(agency_id)
    `
- **idx_assignments_request** — Table: `request_assignments`
  - SQL: `CREATE INDEX idx_assignments_request
        ON request_assignments(request_id)
    `
- **idx_assignments_status** — Table: `request_assignments`
  - SQL: `CREATE INDEX idx_assignments_status
        ON request_assignments(assignment_status)
    `
- **idx_unique_active_assignment** — Table: `request_assignments`
  - SQL: `CREATE UNIQUE INDEX idx_unique_active_assignment
        ON request_assignments(request_id, agency_id)
        WHERE assignment_status IN ('Assigned', 'Accepted')
    `
- **idx_status_history_request** — Table: `request_status_history`
  - SQL: `CREATE INDEX idx_status_history_request ON request_status_history(request_id)`
- **idx_responder_profiles_agency** — Table: `responder_profiles`
  - SQL: `CREATE INDEX idx_responder_profiles_agency ON responder_profiles(agency_id)`
- **idx_roads_from_location** — Table: `roads`
  - SQL: `CREATE INDEX idx_roads_from_location
            ON roads(from_location)
        `
- **idx_roads_to_location** — Table: `roads`
  - SQL: `CREATE INDEX idx_roads_to_location ON roads(to_location)`
- **idx_users_unique_email** — Table: `users`
  - SQL: `CREATE UNIQUE INDEX idx_users_unique_email
        ON users(LOWER(TRIM(email)))
        WHERE email IS NOT NULL AND TRIM(email) <> ''
    `

## 4. TRIGGERS

### log_new_request_status
Table: `emergency_requests`
```sql
CREATE TRIGGER log_new_request_status
            AFTER INSERT ON emergency_requests
            BEGIN
                INSERT INTO request_status_history
                    (request_id, old_status, new_status, notes)
                VALUES
                    (NEW.request_id, NULL, NEW.status, 'Initial status');
            END
```

### log_request_status_update
Table: `emergency_requests`
```sql
CREATE TRIGGER log_request_status_update
            AFTER UPDATE OF status ON emergency_requests
            WHEN OLD.status IS NOT NEW.status
            BEGIN
                INSERT INTO request_status_history
                    (request_id, old_status, new_status, notes)
                VALUES
                    (NEW.request_id, OLD.status, NEW.status,
                     'Status updated');
            END
```

### protect_responder_role
Table: `users`
```sql
CREATE TRIGGER protect_responder_role
        BEFORE UPDATE OF role ON users
        WHEN OLD.role = 'responder'
          AND NEW.role <> 'responder'
          AND EXISTS (
              SELECT 1 FROM responder_profiles
              WHERE user_id = OLD.user_id
          )
        BEGIN
            SELECT RAISE(
                ABORT,
                'Remove responder profile before changing role'
            );
        END
```

### set_user_created_at
Table: `users`
```sql
CREATE TRIGGER set_user_created_at
        AFTER INSERT ON users
        WHEN NEW.created_at IS NULL
        BEGIN
            UPDATE users
            SET created_at = CURRENT_TIMESTAMP
            WHERE user_id = NEW.user_id;
        END
```

### validate_account_status_insert
Table: `users`
```sql
CREATE TRIGGER validate_account_status_insert
        BEFORE INSERT ON users
        WHEN NEW.account_status NOT IN ('Active', 'Inactive', 'Suspended')
        BEGIN
            SELECT RAISE(ABORT, 'Invalid account status');
        END
```

### validate_account_status_update
Table: `users`
```sql
CREATE TRIGGER validate_account_status_update
        BEFORE UPDATE OF account_status ON users
        WHEN NEW.account_status NOT IN ('Active', 'Inactive', 'Suspended')
        BEGIN
            SELECT RAISE(ABORT, 'Invalid account status');
        END
```

### validate_assignment_insert
Table: `request_assignments`
```sql
CREATE TRIGGER validate_assignment_insert
        BEFORE INSERT ON request_assignments
        WHEN COALESCE(
            (SELECT is_active FROM responder_agencies
             WHERE agency_id = NEW.agency_id), 0
        ) <> 1
        OR COALESCE(
            (SELECT status FROM emergency_requests
             WHERE request_id = NEW.request_id), ''
        ) NOT IN ('Pending', 'In Progress')
        BEGIN
            SELECT RAISE(
                ABORT,
                'Agency must be active and request must be open'
            );
        END
```

### validate_assignment_update
Table: `request_assignments`
```sql
CREATE TRIGGER validate_assignment_update
        BEFORE UPDATE OF request_id, agency_id, assignment_status
        ON request_assignments
        WHEN COALESCE(
            (SELECT is_active FROM responder_agencies
             WHERE agency_id = NEW.agency_id), 0
        ) <> 1
        OR (
            NEW.assignment_status IN ('Assigned', 'Accepted')
            AND COALESCE(
                (SELECT status FROM emergency_requests
                 WHERE request_id = NEW.request_id), ''
            ) NOT IN ('Pending', 'In Progress')
        )
        BEGIN
            SELECT RAISE(
                ABORT,
                'Agency must be active and request must be open'
            );
        END
```

### validate_responder_profile_insert
Table: `responder_profiles`
```sql
CREATE TRIGGER validate_responder_profile_insert
        BEFORE INSERT ON responder_profiles
        WHEN COALESCE(
            (SELECT role FROM users WHERE user_id = NEW.user_id), ''
        ) <> 'responder'
        BEGIN
            SELECT RAISE(ABORT, 'User must have responder role');
        END
```

### validate_responder_profile_update
Table: `responder_profiles`
```sql
CREATE TRIGGER validate_responder_profile_update
        BEFORE UPDATE OF user_id ON responder_profiles
        WHEN COALESCE(
            (SELECT role FROM users WHERE user_id = NEW.user_id), ''
        ) <> 'responder'
        BEGIN
            SELECT RAISE(ABORT, 'User must have responder role');
        END
```

### validate_user_role_insert
Table: `users`
```sql
CREATE TRIGGER validate_user_role_insert
        BEFORE INSERT ON users
        WHEN NEW.role NOT IN ('user', 'admin', 'responder')
        BEGIN
            SELECT RAISE(ABORT, 'Invalid user role');
        END
```

### validate_user_role_update
Table: `users`
```sql
CREATE TRIGGER validate_user_role_update
        BEFORE UPDATE OF role ON users
        WHEN NEW.role NOT IN ('user', 'admin', 'responder')
        BEGIN
            SELECT RAISE(ABORT, 'Invalid user role');
        END
```

## 5. DATABASE VALIDATION

- SQLite integrity check: **ok**
- Foreign key violations: **0**
- Total tables: **12**
- Total indexes: **16**
- Total triggers: **12**

## 6. HANDOVER NOTES

- Main database file: `women_safety.db`
- Backup file: `women_safety_completed_backup.db`
- Backend technology planned: Python Flask
- Database engine: SQLite
- Backend integration testing is pending.
- Backend team should verify SQL queries against this schema.
