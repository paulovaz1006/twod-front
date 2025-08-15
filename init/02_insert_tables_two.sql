-- ==========================
-- SEEDS DEFAULTS
-- ==========================

-- ==========================
-- SEED: tb_status_adset
-- ==========================
INSERT INTO tb_status_adset (name) VALUES
('Ativo'),
('Pausado'),
('Finalizado');

-- ==========================
-- SEED: tb_action_adset
-- ==========================
INSERT INTO tb_action_adset (name) VALUES
('Criar'),
('Atualizar'),
('Excluir');

-- ==========================
-- SEED: tb_country
-- ==========================
INSERT INTO tb_country (name, acronym) VALUES
-- [lista de países mantida igual, apenas nome da tabela alterado]
('Afeganistão', 'AF'),
('África do Sul', 'ZA'),
-- ... (continua igual)
('Zâmbia', 'ZM'),
('Zimbábue', 'ZW');

-- ==========================
-- SEED: tb_social_media
-- ==========================
INSERT INTO tb_social_media (name) VALUES
('Facebook'),
('Instagram'),
('LinkedIn');

-- ==========================
-- SEED: tb_rules_price
-- ==========================
INSERT INTO tb_rules_price (name) VALUES
('Hibrido'),
('Normal');

-- ==========================
-- SEED: tb_report_type
-- ==========================
INSERT INTO tb_report_type (name) 
VALUES
('Metrics');

-- ==========================
-- SEED: tb_report
-- ==========================
INSERT INTO tb_report (name, id_type, id_report_type)
VALUES
('Relatório de Vendas', 1, 1);

-- ==========================
-- SEED: tb_adset
-- ==========================
INSERT INTO tb_adset (name, daily_limit, event_type, event, spend, cpr, cpc, ctr, id_status_campaign, id_action_campaign)
VALUES
('Conjunto A', 100.00, 'View', 'Visualização', 250.00, 2.50, 0.50, 1.5, 1, 1);

-- ==========================
-- SEED: tb_log_adset
-- ==========================
INSERT INTO tb_log_adset (tipo, requisitions, new_values, date_time, id_adset)
VALUES
('Criação', 'POST /adset', '{"name":"Conjunto A"}', NOW(), 1),
('Atualização', 'PUT /adset/2', '{"daily_limit":150.00}', NOW(), 2),
('Exclusão', 'DELETE /adset/3', '{}', NOW(), 3);

-- ==========================
-- SEED: tb_permission
-- ==========================
INSERT INTO tb_permission (module, type) VALUES
('report', 'read'),
('report', 'get');

-- ==========================
-- SEED: tb_profile
-- ==========================
INSERT INTO tb_profile (name)
VALUES
('admin'),
('gestor'),
('usuario');

-- ==========================
-- SEED: tb_user
-- ==========================
INSERT INTO tb_user (password, email, cpf)
VALUES
('senha123', 'admin@example.com', '12345678900');

-- ==========================
-- SEED: tb_nicho
-- ==========================
INSERT INTO tb_nicho (name) VALUES
('Tecnologia'),
('Moda'),
('Educação');

-- ==========================
-- SEED: tb_campaign
-- ==========================
INSERT INTO tb_campaign (utm, account, age, info, id_country, id_profile, id_nicho, id_social_media)
VALUES
('utm_campaign_a', 'conta_a', 25, 'Campanha A info', 1, 1, 1, 1);

-- ==========================
-- SEED: tb_metric
-- ==========================
INSERT INTO tb_metric (spend, cpr, revenue, ecpm, viewability, ctr, clicks, imp, profit, roi, roi_ontem, id_campaign)
VALUES
(100.00, 2.00, 500.00, 10.00, 70.00, 2.5, 1000, 40000, 400.00, 4.0, 3.5, 1);

-- ==========================
-- SEED: tb_feature_flags
-- ==========================
INSERT INTO tb_feature_flags (name, enabled) VALUES
('dashboard', TRUE),
('reports', FALSE),
('campaigns', TRUE);

-- ==========================
-- SEED: tb_project
-- ==========================
INSERT INTO tb_project (name, revenue, investment, profit, comission, roi, id_country, id_rule_price, id_profile, id_post_report, utm_post_report)
VALUES
('Projeto A', 5000.00, 2000.00, 3000.00, 500.00, 2.5, 1, 1, 1, 1, 'utm_proj_a');
