-- BD_AcquaFit_ControleAcesso — schema MySQL
CREATE DATABASE IF NOT EXISTS acqua_fit
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;
USE acqua_fit;

-- Ordem de drop respeita FKs (filhas primeiro)
DROP TABLE IF EXISTS HISTORICO_ACESSO;
DROP TABLE IF EXISTS ALUNO_TURMA;
DROP TABLE IF EXISTS EXAME_MEDICO;
DROP TABLE IF EXISTS PAGAMENTO;
DROP TABLE IF EXISTS TURMA;
DROP TABLE IF EXISTS CATRACA;
DROP TABLE IF EXISTS ALUNO;
DROP TABLE IF EXISTS FUNCIONARIO;
DROP TABLE IF EXISTS PLANO;

CREATE TABLE PLANO (
    Nome VARCHAR(100) PRIMARY KEY,
    Descricao TEXT,
    Valor DECIMAL(10,2) NOT NULL,
    Vigencia INT
) ENGINE=InnoDB;

CREATE TABLE FUNCIONARIO (
    CPF VARCHAR(14) PRIMARY KEY,
    Nome VARCHAR(100) NOT NULL,
    Cargo VARCHAR(50),
    Email VARCHAR(150) UNIQUE,
    Senha VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE ALUNO (
    Matricula INT AUTO_INCREMENT PRIMARY KEY,
    Nome VARCHAR(100) NOT NULL,
    CPF VARCHAR(14) NOT NULL UNIQUE,
    Data_nascimento DATE,
    Endereco VARCHAR(255),
    Email VARCHAR(150),
    Telefone VARCHAR(20),
    Foto VARCHAR(255),
    Status VARCHAR(20) DEFAULT 'ATIVO',
    Nome_plano VARCHAR(100),
    Excluido TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_aluno_plano
        FOREIGN KEY (Nome_plano) REFERENCES PLANO (Nome)
) ENGINE=InnoDB;

CREATE TABLE TURMA (
    Cod_turma INT AUTO_INCREMENT PRIMARY KEY,
    Modalidade VARCHAR(50) NOT NULL,
    Horario VARCHAR(50),
    Capacidade INT,
    Localizacao VARCHAR(100),
    CPF_funcionario VARCHAR(14),
    CONSTRAINT fk_turma_funcionario
        FOREIGN KEY (CPF_funcionario) REFERENCES FUNCIONARIO (CPF)
) ENGINE=InnoDB;

CREATE TABLE PAGAMENTO (
    Matricula INT NOT NULL,
    Data_vencimento DATE NOT NULL,
    Data_pagamento DATE,
    Valor_cobrado DECIMAL(10,2) NOT NULL,
    Valor_pago DECIMAL(10,2),
    Forma_pagamento VARCHAR(30),
    CONSTRAINT pk_pagamento PRIMARY KEY (Matricula, Data_vencimento),
    CONSTRAINT fk_pagamento_aluno
        FOREIGN KEY (Matricula) REFERENCES ALUNO (Matricula)
) ENGINE=InnoDB;

CREATE TABLE EXAME_MEDICO (
    Matricula INT NOT NULL,
    Data_realizacao DATE NOT NULL,
    Data_validade DATE,
    CRM_medico VARCHAR(20),
    Nome_medico VARCHAR(100),
    Status VARCHAR(20),
    CONSTRAINT pk_exame PRIMARY KEY (Matricula, Data_realizacao),
    CONSTRAINT fk_exame_aluno
        FOREIGN KEY (Matricula) REFERENCES ALUNO (Matricula)
) ENGINE=InnoDB;

CREATE TABLE CATRACA (
    Num_serie VARCHAR(50) PRIMARY KEY,
    Modelo VARCHAR(50)
) ENGINE=InnoDB;

CREATE TABLE HISTORICO_ACESSO (
    Matricula INT NOT NULL,
    Num_serie VARCHAR(50) NOT NULL,
    Data_acesso TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
    Evento VARCHAR(50),
    Autorizado TINYINT(1) DEFAULT 1 NOT NULL,
    Motivo_bloqueio VARCHAR(255),
    CONSTRAINT pk_historico_acesso PRIMARY KEY (Matricula, Num_serie, Data_acesso),
    CONSTRAINT fk_acesso_aluno
        FOREIGN KEY (Matricula) REFERENCES ALUNO (Matricula),
    CONSTRAINT fk_acesso_catraca
        FOREIGN KEY (Num_serie) REFERENCES CATRACA (Num_serie)
) ENGINE=InnoDB;

CREATE TABLE ALUNO_TURMA (
    Matricula INT NOT NULL,
    Cod_turma INT NOT NULL,
    CONSTRAINT pk_aluno_turma PRIMARY KEY (Matricula, Cod_turma),
    CONSTRAINT fk_at_aluno
        FOREIGN KEY (Matricula) REFERENCES ALUNO (Matricula) ON DELETE CASCADE,
    CONSTRAINT fk_at_turma
        FOREIGN KEY (Cod_turma) REFERENCES TURMA (Cod_turma) ON DELETE CASCADE
) ENGINE=InnoDB;
