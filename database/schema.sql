CREATE DATABASE IF NOT EXISTS medtrack;
USE medtrack;

CREATE TABLE Role (
  role_id INT PRIMARY KEY AUTO_INCREMENT,
  role_name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE Department (
  department_id INT PRIMARY KEY AUTO_INCREMENT,
  department_name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE User (
  user_id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(100) NOT NULL,
  pwd_hash VARCHAR(255) NOT NULL,
  role_id INT NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_user_role FOREIGN KEY (role_id) REFERENCES Role(role_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
);

CREATE TABLE Patient (
  patient_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL UNIQUE,
  age INT NOT NULL CHECK (age >= 0),
  gender VARCHAR(20) NOT NULL,
  CONSTRAINT fk_patient_user FOREIGN KEY (user_id) REFERENCES User(user_id)
    ON UPDATE CASCADE
    ON DELETE CASCADE
);

CREATE TABLE Doctor (
  doctor_id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL UNIQUE,
  specialization VARCHAR(100) NOT NULL,
  department_id INT NOT NULL,
  CONSTRAINT fk_doctor_user FOREIGN KEY (user_id) REFERENCES User(user_id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_doctor_department FOREIGN KEY (department_id) REFERENCES Department(department_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
);

CREATE TABLE Appointment (
  appointment_id INT PRIMARY KEY AUTO_INCREMENT,
  patient_id INT NOT NULL,
  doctor_id INT NOT NULL,
  appointment_time DATETIME NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'Scheduled',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_appointment_patient FOREIGN KEY (patient_id) REFERENCES Patient(patient_id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_appointment_doctor FOREIGN KEY (doctor_id) REFERENCES Doctor(doctor_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
);

CREATE TABLE Prescription (
  prescription_id INT PRIMARY KEY AUTO_INCREMENT,
  appointment_id INT NOT NULL UNIQUE,
  doctor_notes TEXT,
  dispensed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_prescription_appointment FOREIGN KEY (appointment_id) REFERENCES Appointment(appointment_id)
    ON UPDATE CASCADE
    ON DELETE CASCADE
);

CREATE TABLE Medicine_Inventory (
  medicine_id INT PRIMARY KEY AUTO_INCREMENT,
  medicine_name VARCHAR(120) NOT NULL UNIQUE,
  stock_qty INT NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
  price DECIMAL(10, 2) NOT NULL CHECK (price >= 0)
);

CREATE TABLE Prescription_Item (
  item_id INT PRIMARY KEY AUTO_INCREMENT,
  prescription_id INT NOT NULL,
  medicine_id INT NOT NULL,
  CONSTRAINT fk_prescription_item_prescription FOREIGN KEY (prescription_id) REFERENCES Prescription(prescription_id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_prescription_item_medicine FOREIGN KEY (medicine_id) REFERENCES Medicine_Inventory(medicine_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT uq_prescription_medicine UNIQUE (prescription_id, medicine_id)
);

CREATE TABLE Lab_Test (
  test_id INT PRIMARY KEY AUTO_INCREMENT,
  appointment_id INT NOT NULL,
  technician_id INT NOT NULL,
  test_type VARCHAR(100) NOT NULL,
  result TEXT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_lab_test_appointment FOREIGN KEY (appointment_id) REFERENCES Appointment(appointment_id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_lab_test_technician FOREIGN KEY (technician_id) REFERENCES User(user_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
);

CREATE TABLE Billing (
  bill_id INT PRIMARY KEY AUTO_INCREMENT,
  patient_id INT NOT NULL,
  appointment_id INT NOT NULL UNIQUE,
  total_amt DECIMAL(10, 2) NOT NULL CHECK (total_amt >= 0),
  payment_status VARCHAR(30) NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_billing_patient FOREIGN KEY (patient_id) REFERENCES Patient(patient_id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_billing_appointment FOREIGN KEY (appointment_id) REFERENCES Appointment(appointment_id)
    ON UPDATE CASCADE
    ON DELETE CASCADE
);

INSERT INTO Role (role_id, role_name) VALUES
  (1, 'Admin'),
  (2, 'Doctor'),
  (3, 'Patient'),
  (4, 'Lab Tech'),
  (5, 'Receptionist')
ON DUPLICATE KEY UPDATE role_name = VALUES(role_name);

INSERT INTO Department (department_id, department_name) VALUES
  (1, 'General Medicine'),
  (2, 'Cardiology'),
  (3, 'Neurology'),
  (4, 'Orthopedics'),
  (5, 'Pathology')
ON DUPLICATE KEY UPDATE department_name = VALUES(department_name);
