CREATE TABLE IF NOT EXISTS clients (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(200) NOT NULL,
  phone VARCHAR(32) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_clients_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET @client_id_exists = (
  SELECT COUNT(*) FROM information_schema.columns
  WHERE table_schema = DATABASE() AND table_name = 'service_requests' AND column_name = 'client_id'
);
SET @client_id_ddl = IF(
  @client_id_exists = 0,
  'ALTER TABLE service_requests ADD COLUMN client_id INT UNSIGNED NULL AFTER client_user_id',
  'SELECT 1'
);
PREPARE client_id_stmt FROM @client_id_ddl;
EXECUTE client_id_stmt;
DEALLOCATE PREPARE client_id_stmt;

SET @estimated_budget_exists = (
  SELECT COUNT(*) FROM information_schema.columns
  WHERE table_schema = DATABASE() AND table_name = 'service_requests' AND column_name = 'estimated_budget'
);
SET @estimated_budget_ddl = IF(
  @estimated_budget_exists = 0,
  'ALTER TABLE service_requests ADD COLUMN estimated_budget DECIMAL(10, 2) NULL AFTER is_contact_only',
  'SELECT 1'
);
PREPARE estimated_budget_stmt FROM @estimated_budget_ddl;
EXECUTE estimated_budget_stmt;
DEALLOCATE PREPARE estimated_budget_stmt;

SET @budget_currency_exists = (
  SELECT COUNT(*) FROM information_schema.columns
  WHERE table_schema = DATABASE() AND table_name = 'service_requests' AND column_name = 'budget_currency'
);
SET @budget_currency_ddl = IF(
  @budget_currency_exists = 0,
  'ALTER TABLE service_requests ADD COLUMN budget_currency CHAR(3) NOT NULL DEFAULT ''MZN'' AFTER estimated_budget',
  'SELECT 1'
);
PREPARE budget_currency_stmt FROM @budget_currency_ddl;
EXECUTE budget_currency_stmt;
DEALLOCATE PREPARE budget_currency_stmt;

SET @client_index_exists = (
  SELECT COUNT(*) FROM information_schema.statistics
  WHERE table_schema = DATABASE() AND table_name = 'service_requests' AND index_name = 'idx_requests_client_id'
);
SET @client_index_ddl = IF(
  @client_index_exists = 0,
  'CREATE INDEX idx_requests_client_id ON service_requests (client_id)',
  'SELECT 1'
);
PREPARE client_index_stmt FROM @client_index_ddl;
EXECUTE client_index_stmt;
DEALLOCATE PREPARE client_index_stmt;

SET @client_fk_exists = (
  SELECT COUNT(*) FROM information_schema.table_constraints
  WHERE constraint_schema = DATABASE() AND table_name = 'service_requests' AND constraint_name = 'fk_requests_client'
);
SET @client_fk_ddl = IF(
  @client_fk_exists = 0,
  'ALTER TABLE service_requests ADD CONSTRAINT fk_requests_client FOREIGN KEY (client_id) REFERENCES clients (id) ON DELETE SET NULL',
  'SELECT 1'
);
PREPARE client_fk_stmt FROM @client_fk_ddl;
EXECUTE client_fk_stmt;
DEALLOCATE PREPARE client_fk_stmt;

ALTER TABLE service_requests
  MODIFY COLUMN status ENUM(
    'novo',
    'em_analise',
    'proposta_enviada',
    'aprovado',
    'em_execucao',
    'concluido',
    'recusado',
    'pendente',
    'em_atendimento',
    'aguardando_cliente',
    'cancelado'
  ) NOT NULL DEFAULT 'pendente';

UPDATE service_requests
SET status = CASE status
  WHEN 'novo' THEN 'pendente'
  WHEN 'proposta_enviada' THEN 'aguardando_cliente'
  WHEN 'aprovado' THEN 'em_atendimento'
  WHEN 'em_execucao' THEN 'em_atendimento'
  WHEN 'recusado' THEN 'cancelado'
  ELSE status
END
WHERE status IN ('novo', 'proposta_enviada', 'aprovado', 'em_execucao', 'recusado');

CREATE TABLE IF NOT EXISTS request_status_history (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  request_id INT UNSIGNED NOT NULL,
  previous_status VARCHAR(32) NULL,
  new_status VARCHAR(32) NOT NULL,
  admin_user_id INT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_request_status_history (request_id, created_at, id),
  CONSTRAINT fk_request_status_history_request
    FOREIGN KEY (request_id) REFERENCES service_requests (id) ON DELETE CASCADE,
  CONSTRAINT fk_request_status_history_admin
    FOREIGN KEY (admin_user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO request_status_history (request_id, previous_status, new_status, admin_user_id, created_at)
SELECT r.id, NULL, r.status, NULL, r.created_at
FROM service_requests AS r
WHERE NOT EXISTS (
  SELECT 1 FROM request_status_history AS h WHERE h.request_id = r.id
);

CREATE TABLE IF NOT EXISTS request_internal_notes (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  request_id INT UNSIGNED NOT NULL,
  admin_user_id INT UNSIGNED NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_request_internal_notes (request_id, created_at, id),
  CONSTRAINT fk_request_internal_notes_request
    FOREIGN KEY (request_id) REFERENCES service_requests (id) ON DELETE CASCADE,
  CONSTRAINT fk_request_internal_notes_admin
    FOREIGN KEY (admin_user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO clients (name, email, phone)
SELECT name, LOWER(TRIM(email)), phone
FROM users
WHERE role = 'client'
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  phone = COALESCE(VALUES(phone), clients.phone);

INSERT INTO clients (name, email, phone)
SELECT MAX(client_name), LOWER(TRIM(client_email)), MAX(client_phone)
FROM service_requests
WHERE TRIM(client_email) <> ''
GROUP BY LOWER(TRIM(client_email))
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  phone = COALESCE(VALUES(phone), clients.phone);

UPDATE service_requests AS r
JOIN clients AS c ON c.email = LOWER(TRIM(r.client_email))
SET r.client_id = c.id
WHERE r.client_id IS NULL;
