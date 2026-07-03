USE acqua_fit;

-- Limpa dados (mantém estrutura). Ordem respeita FKs.
DELETE FROM HISTORICO_ACESSO;
DELETE FROM ALUNO_TURMA;
DELETE FROM EXAME_MEDICO;
DELETE FROM PAGAMENTO;
DELETE FROM TURMA;
DELETE FROM CATRACA;
DELETE FROM ALUNO;
DELETE FROM PLANO;

-- Planos
INSERT INTO PLANO (Nome, Descricao, Valor, Vigencia) VALUES
  ('Mensal',    'Acesso livre por 1 mes',   99.90,  1),
  ('Semestral', 'Acesso livre por 6 meses', 499.90, 6),
  ('Anual',     'Acesso livre por 12 meses',899.90, 12);

-- Catracas
INSERT INTO CATRACA (Num_serie, Modelo) VALUES
  ('CAT-001', 'Henry Orion 6'),
  ('CAT-002', 'Control iD iDBlock');

-- Alunos (4 cenarios)
INSERT INTO ALUNO (Matricula, Nome, CPF, Data_nascimento, Endereco, Email, Telefone, Foto, Status, Nome_plano) VALUES
  (1, 'Ana Souza',    '111.111.111-11', '1995-04-12', 'Rua A, 100', 'ana@ex.com',   '11999990001', NULL, 'ATIVO', 'Mensal'),
  (2, 'Bruno Lima',   '222.222.222-22', '1990-08-30', 'Rua B, 200', 'bruno@ex.com', '11999990002', NULL, 'ATIVO', 'Mensal'),
  (3, 'Carla Dias',   '333.333.333-33', '1988-01-05', 'Rua C, 300', 'carla@ex.com', '11999990003', NULL, 'ATIVO', 'Semestral'),
  (4, 'Diego Alves',  '444.444.444-44', '2000-11-20', 'Rua D, 400', 'diego@ex.com', '11999990004', NULL, 'ATIVO', 'Anual');

-- Pagamentos
-- Ana: em dia (pago)
INSERT INTO PAGAMENTO (Matricula, Data_vencimento, Data_pagamento, Valor_cobrado, Valor_pago, Forma_pagamento) VALUES
  (1, DATE_SUB(CURDATE(), INTERVAL 2 DAY), CURDATE(), 99.90, 99.90, 'PIX');
-- Bruno: vencido ha 10 dias, NAO pago -> inadimplente (regra 3)
INSERT INTO PAGAMENTO (Matricula, Data_vencimento, Data_pagamento, Valor_cobrado, Valor_pago, Forma_pagamento) VALUES
  (2, DATE_SUB(CURDATE(), INTERVAL 10 DAY), NULL, 99.90, NULL, NULL);
-- Carla: em dia (pago)
INSERT INTO PAGAMENTO (Matricula, Data_vencimento, Data_pagamento, Valor_cobrado, Valor_pago, Forma_pagamento) VALUES
  (3, DATE_SUB(CURDATE(), INTERVAL 1 DAY), CURDATE(), 499.90, 499.90, 'CARTAO');
-- Diego: em dia (pago)
INSERT INTO PAGAMENTO (Matricula, Data_vencimento, Data_pagamento, Valor_cobrado, Valor_pago, Forma_pagamento) VALUES
  (4, DATE_SUB(CURDATE(), INTERVAL 3 DAY), CURDATE(), 899.90, 899.90, 'PIX');

-- Exames medicos
-- Ana: valido
INSERT INTO EXAME_MEDICO (Matricula, Data_realizacao, Data_validade, CRM_medico, Nome_medico, Status) VALUES
  (1, DATE_SUB(CURDATE(), INTERVAL 2 MONTH), DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 2 MONTH), INTERVAL 12 MONTH), 'CRM123', 'Dr. Paulo', 'VALIDO');
-- Bruno: valido (bloqueio dele vem da inadimplencia)
INSERT INTO EXAME_MEDICO (Matricula, Data_realizacao, Data_validade, CRM_medico, Nome_medico, Status) VALUES
  (2, DATE_SUB(CURDATE(), INTERVAL 1 MONTH), DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 1 MONTH), INTERVAL 12 MONTH), 'CRM123', 'Dr. Paulo', 'VALIDO');
-- Carla: realizado ha 13 meses -> EXPIRADO (regra 4/5)
INSERT INTO EXAME_MEDICO (Matricula, Data_realizacao, Data_validade, CRM_medico, Nome_medico, Status) VALUES
  (3, DATE_SUB(CURDATE(), INTERVAL 13 MONTH), DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 13 MONTH), INTERVAL 12 MONTH), 'CRM123', 'Dr. Paulo', 'EXPIRADO');
-- Diego: valido
INSERT INTO EXAME_MEDICO (Matricula, Data_realizacao, Data_validade, CRM_medico, Nome_medico, Status) VALUES
  (4, DATE_SUB(CURDATE(), INTERVAL 5 MONTH), DATE_ADD(DATE_SUB(CURDATE(), INTERVAL 5 MONTH), INTERVAL 12 MONTH), 'CRM123', 'Dr. Paulo', 'VALIDO');

-- Turmas
INSERT INTO TURMA (Cod_turma, Modalidade, Horario, Capacidade, Localizacao, CPF_funcionario) VALUES
  (1, 'Natacao',    'Seg/Qua 07:00', 2, 'Piscina 1',  '000.000.000-00'),
  (2, 'Hidro',      'Ter/Qui 08:00', 10,'Piscina 2',  '000.000.000-00');

-- Matriculas em turma
INSERT INTO ALUNO_TURMA (Matricula, Cod_turma) VALUES
  (1, 1), (4, 1), (3, 2);
