-- Public Bus Ticketing and Route Management System
-- MySQL schema matching the Lab 4 data dictionary (+ Lab 6 user_account).
-- The API also builds these tables itself (TypeORM synchronize), so you can
-- either import this file first or just start the API on an empty database.
-- After testing, re-export your real database from phpMyAdmin for submission.

CREATE DATABASE IF NOT EXISTS bus_ticketing;
USE bus_ticketing;

CREATE TABLE passenger (
  PassengerID    INT AUTO_INCREMENT PRIMARY KEY,
  FirstName      VARCHAR(50)  NOT NULL,
  LastName       VARCHAR(50)  NOT NULL,
  Email          VARCHAR(100) NOT NULL UNIQUE,
  PhoneNumber    VARCHAR(15)  NOT NULL UNIQUE,
  DateRegistered DATE         NOT NULL
);

CREATE TABLE user_account (
  UserID                INT AUTO_INCREMENT PRIMARY KEY,
  Email                 VARCHAR(100) NOT NULL UNIQUE,
  PasswordHash          VARCHAR(255) NOT NULL,
  Role                  VARCHAR(15)  NOT NULL,
  PassengerID           INT NULL,
  IsActive              TINYINT(1)   NOT NULL DEFAULT 1,
  FailedLoginCount      INT          NOT NULL DEFAULT 0,
  LockedUntil           DATETIME NULL,
  RefreshTokenHash      VARCHAR(64) NULL,
  RefreshTokenExpiresAt DATETIME NULL,
  DateCreated           DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT CHK_user_role CHECK (Role IN ('Passenger','Operator','Admin')),
  CONSTRAINT FK_user_passenger FOREIGN KEY (PassengerID) REFERENCES passenger (PassengerID) ON DELETE CASCADE,
  INDEX IDX_user_refresh (RefreshTokenHash)
);

CREATE TABLE bus (
  BusID              INT AUTO_INCREMENT PRIMARY KEY,
  PlateNumber        VARCHAR(10)  NOT NULL UNIQUE,
  BusType            VARCHAR(20)  NOT NULL,
  SeatCapacity       INT          NOT NULL,
  OperatorName       VARCHAR(100) NOT NULL,
  CurrentLatitude    DECIMAL(9,6) NULL,
  CurrentLongitude   DECIMAL(9,6) NULL,
  LastLocationUpdate DATETIME NULL,
  CONSTRAINT CHK_bus_type     CHECK (BusType IN ('Aircon','Ordinary','Deluxe')),
  CONSTRAINT CHK_bus_capacity CHECK (SeatCapacity > 0)
);

CREATE TABLE route (
  RouteID     INT AUTO_INCREMENT PRIMARY KEY,
  Origin      VARCHAR(100)  NOT NULL,
  Destination VARCHAR(100)  NOT NULL,
  DistanceKm  DECIMAL(6,2)  NOT NULL,
  BaseFare    DECIMAL(8,2)  NOT NULL,
  CONSTRAINT CHK_route_distance CHECK (DistanceKm > 0),
  CONSTRAINT CHK_route_fare     CHECK (BaseFare >= 0)
);

CREATE TABLE schedule (
  ScheduleID        INT AUTO_INCREMENT PRIMARY KEY,
  RouteID           INT         NOT NULL,
  BusID             INT         NOT NULL,
  DepartureDateTime DATETIME    NOT NULL,
  ArrivalDateTime   DATETIME    NOT NULL,
  ScheduleStatus    VARCHAR(15) NOT NULL DEFAULT 'Scheduled',
  CONSTRAINT CHK_schedule_status CHECK (ScheduleStatus IN ('Scheduled','Departed','Arrived','Cancelled')),
  CONSTRAINT CHK_schedule_times  CHECK (ArrivalDateTime > DepartureDateTime),
  CONSTRAINT FK_schedule_route FOREIGN KEY (RouteID) REFERENCES route (RouteID) ON DELETE RESTRICT,
  CONSTRAINT FK_schedule_bus   FOREIGN KEY (BusID)   REFERENCES bus (BusID)     ON DELETE RESTRICT
);

CREATE TABLE seat (
  SeatID     INT AUTO_INCREMENT PRIMARY KEY,
  BusID      INT         NOT NULL,
  SeatNumber VARCHAR(5)  NOT NULL,
  SeatClass  VARCHAR(15) NOT NULL,
  CONSTRAINT UQ_seat_per_bus UNIQUE (BusID, SeatNumber),
  CONSTRAINT CHK_seat_class CHECK (SeatClass IN ('Regular','Premium')),
  CONSTRAINT FK_seat_bus FOREIGN KEY (BusID) REFERENCES bus (BusID) ON DELETE CASCADE
);

CREATE TABLE ticket (
  TicketID     INT AUTO_INCREMENT PRIMARY KEY,
  PassengerID  INT          NOT NULL,
  ScheduleID   INT          NOT NULL,
  SeatID       INT          NOT NULL,
  QRCode       VARCHAR(100) NOT NULL UNIQUE,
  BookingDate  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  TicketStatus VARCHAR(15)  NOT NULL DEFAULT 'Reserved',
  FareAmount   DECIMAL(8,2) NOT NULL,
  CONSTRAINT UQ_ticket_schedule_seat UNIQUE (ScheduleID, SeatID),
  CONSTRAINT CHK_ticket_status CHECK (TicketStatus IN ('Reserved','Paid','Used','Cancelled')),
  CONSTRAINT CHK_ticket_fare   CHECK (FareAmount >= 0),
  CONSTRAINT FK_ticket_passenger FOREIGN KEY (PassengerID) REFERENCES passenger (PassengerID) ON DELETE CASCADE,
  CONSTRAINT FK_ticket_schedule  FOREIGN KEY (ScheduleID)  REFERENCES schedule (ScheduleID)   ON DELETE RESTRICT,
  CONSTRAINT FK_ticket_seat      FOREIGN KEY (SeatID)      REFERENCES seat (SeatID)           ON DELETE RESTRICT
);

CREATE TABLE payment (
  PaymentID       INT AUTO_INCREMENT PRIMARY KEY,
  TicketID        INT          NOT NULL UNIQUE,
  Amount          DECIMAL(8,2) NOT NULL,
  PaymentMethod   VARCHAR(20)  NOT NULL,
  PaymentStatus   VARCHAR(15)  NOT NULL,
  PaymentDate     DATETIME NULL,
  ReferenceNumber VARCHAR(50) NULL UNIQUE,
  CONSTRAINT CHK_payment_amount CHECK (Amount > 0),
  CONSTRAINT CHK_payment_method CHECK (PaymentMethod IN ('GCash','Maya','Card','Cash')),
  CONSTRAINT CHK_payment_status CHECK (PaymentStatus IN ('Pending','Paid','Failed','Refunded')),
  CONSTRAINT FK_payment_ticket FOREIGN KEY (TicketID) REFERENCES ticket (TicketID) ON DELETE CASCADE
);

-- Sample data (Admin/Operator accounts are created by the API on first start;
-- passengers register through POST /api/v1/auth/register so passwords are hashed).
INSERT INTO route (Origin, Destination, DistanceKm, BaseFare) VALUES
  ('Manila', 'Baguio', 250.50, 550.00),
  ('Manila', 'Laoag',  480.00, 900.00),
  ('Manila', 'Vigan',  408.00, 750.00);

INSERT INTO bus (PlateNumber, BusType, SeatCapacity, OperatorName) VALUES
  ('NXT4521', 'Aircon', 8, 'Victory Liner');

INSERT INTO seat (BusID, SeatNumber, SeatClass) VALUES
  (1,'A1','Premium'),(1,'A2','Premium'),(1,'A3','Premium'),(1,'A4','Premium'),
  (1,'B1','Regular'),(1,'B2','Regular'),(1,'B3','Regular'),(1,'B4','Regular');

INSERT INTO schedule (RouteID, BusID, DepartureDateTime, ArrivalDateTime, ScheduleStatus) VALUES
  (1, 1, '2026-12-10 08:00:00', '2026-12-10 14:00:00', 'Scheduled');
