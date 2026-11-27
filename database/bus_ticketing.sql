-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Nov 27, 2026 at 09:20 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `bus_ticketing`
--

-- --------------------------------------------------------

--
-- Table structure for table `bus`
--

CREATE TABLE `bus` (
  `BusID` int(11) NOT NULL,
  `PlateNumber` varchar(10) NOT NULL,
  `BusType` varchar(20) NOT NULL,
  `SeatCapacity` int(11) NOT NULL,
  `OperatorName` varchar(100) NOT NULL,
  `CurrentLatitude` decimal(9,6) DEFAULT NULL,
  `CurrentLongitude` decimal(9,6) DEFAULT NULL,
  `LastLocationUpdate` datetime DEFAULT NULL
) ;

--
-- Dumping data for table `bus`
--

INSERT INTO `bus` (`BusID`, `PlateNumber`, `BusType`, `SeatCapacity`, `OperatorName`, `CurrentLatitude`, `CurrentLongitude`, `LastLocationUpdate`) VALUES
(1, 'NXT4521', 'Aircon', 8, 'Victory Liner', NULL, NULL, NULL),
(2, 'ABC1234', 'Aircon', 8, 'Victory Liner', 16.402300, 120.596000, '2026-11-27 07:36:15'),
(4, 'TST965', 'Aircon', 8, 'Victory Liner', 16.402300, 120.596000, '2026-11-27 08:09:57');

-- --------------------------------------------------------

--
-- Table structure for table `passenger`
--

CREATE TABLE `passenger` (
  `PassengerID` int(11) NOT NULL,
  `FirstName` varchar(50) NOT NULL,
  `LastName` varchar(50) NOT NULL,
  `Email` varchar(100) NOT NULL,
  `PhoneNumber` varchar(15) NOT NULL,
  `DateRegistered` date NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `payment`
--

CREATE TABLE `payment` (
  `PaymentID` int(11) NOT NULL,
  `TicketID` int(11) NOT NULL,
  `Amount` decimal(8,2) NOT NULL,
  `PaymentMethod` varchar(20) NOT NULL,
  `PaymentStatus` varchar(15) NOT NULL,
  `PaymentDate` datetime DEFAULT NULL,
  `ReferenceNumber` varchar(50) DEFAULT NULL
) ;

-- --------------------------------------------------------

--
-- Table structure for table `route`
--

CREATE TABLE `route` (
  `RouteID` int(11) NOT NULL,
  `Origin` varchar(100) NOT NULL,
  `Destination` varchar(100) NOT NULL,
  `DistanceKm` decimal(6,2) NOT NULL,
  `BaseFare` decimal(8,2) NOT NULL
) ;

--
-- Dumping data for table `route`
--

INSERT INTO `route` (`RouteID`, `Origin`, `Destination`, `DistanceKm`, `BaseFare`) VALUES
(1, 'Manila', 'Baguio', 250.50, 550.00),
(2, 'Manila', 'Laoag', 480.00, 900.00),
(3, 'Manila', 'Vigan', 408.00, 750.00),
(4, 'Manila', 'Vigan', 408.00, 600.00),
(5, 'Manila', 'Vigan', 408.00, 600.00),
(6, 'Manila', 'Vigan', 408.00, 600.00);

-- --------------------------------------------------------

--
-- Table structure for table `schedule`
--

CREATE TABLE `schedule` (
  `ScheduleID` int(11) NOT NULL,
  `RouteID` int(11) NOT NULL,
  `BusID` int(11) NOT NULL,
  `DepartureDateTime` datetime NOT NULL,
  `ArrivalDateTime` datetime NOT NULL,
  `ScheduleStatus` varchar(15) NOT NULL DEFAULT 'Scheduled'
) ;

--
-- Dumping data for table `schedule`
--

INSERT INTO `schedule` (`ScheduleID`, `RouteID`, `BusID`, `DepartureDateTime`, `ArrivalDateTime`, `ScheduleStatus`) VALUES
(1, 1, 1, '2026-12-10 08:00:00', '2026-12-10 14:00:00', 'Scheduled'),
(2, 4, 2, '2026-12-20 08:00:00', '2026-12-20 14:00:00', 'Scheduled'),
(3, 6, 4, '2026-12-20 08:00:00', '2026-12-20 14:00:00', 'Scheduled');

-- --------------------------------------------------------

--
-- Table structure for table `seat`
--

CREATE TABLE `seat` (
  `SeatID` int(11) NOT NULL,
  `BusID` int(11) NOT NULL,
  `SeatNumber` varchar(5) NOT NULL,
  `SeatClass` varchar(15) NOT NULL
) ;

--
-- Dumping data for table `seat`
--

INSERT INTO `seat` (`SeatID`, `BusID`, `SeatNumber`, `SeatClass`) VALUES
(1, 1, 'A1', 'Premium'),
(2, 1, 'A2', 'Premium'),
(3, 1, 'A3', 'Premium'),
(4, 1, 'A4', 'Premium'),
(5, 1, 'B1', 'Regular'),
(6, 1, 'B2', 'Regular'),
(7, 1, 'B3', 'Regular'),
(8, 1, 'B4', 'Regular'),
(9, 2, 'A1', 'Premium'),
(10, 2, 'A2', 'Premium'),
(11, 2, 'A3', 'Premium'),
(12, 2, 'A4', 'Premium'),
(13, 2, 'B1', 'Regular'),
(14, 2, 'B2', 'Regular'),
(15, 2, 'B3', 'Regular'),
(16, 2, 'B4', 'Regular'),
(17, 4, 'A1', 'Premium'),
(18, 4, 'A2', 'Premium'),
(19, 4, 'A3', 'Premium'),
(20, 4, 'A4', 'Premium'),
(21, 4, 'B1', 'Regular'),
(22, 4, 'B2', 'Regular'),
(23, 4, 'B3', 'Regular'),
(24, 4, 'B4', 'Regular');

-- --------------------------------------------------------

--
-- Table structure for table `ticket`
--

CREATE TABLE `ticket` (
  `TicketID` int(11) NOT NULL,
  `PassengerID` int(11) NOT NULL,
  `ScheduleID` int(11) NOT NULL,
  `SeatID` int(11) NOT NULL,
  `QRCode` varchar(100) NOT NULL,
  `BookingDate` datetime NOT NULL DEFAULT current_timestamp(),
  `TicketStatus` varchar(15) NOT NULL DEFAULT 'Reserved',
  `FareAmount` decimal(8,2) NOT NULL
) ;

-- --------------------------------------------------------

--
-- Table structure for table `user_account`
--

CREATE TABLE `user_account` (
  `UserID` int(11) NOT NULL,
  `Email` varchar(100) NOT NULL,
  `PasswordHash` varchar(255) NOT NULL,
  `Role` varchar(15) NOT NULL,
  `PassengerID` int(11) DEFAULT NULL,
  `IsActive` tinyint(1) NOT NULL DEFAULT 1,
  `FailedLoginCount` int(11) NOT NULL DEFAULT 0,
  `LockedUntil` datetime DEFAULT NULL,
  `RefreshTokenHash` varchar(64) DEFAULT NULL,
  `RefreshTokenExpiresAt` datetime DEFAULT NULL,
  `DateCreated` datetime NOT NULL DEFAULT current_timestamp()
) ;

--
-- Dumping data for table `user_account`
--

INSERT INTO `user_account` (`UserID`, `Email`, `PasswordHash`, `Role`, `PassengerID`, `IsActive`, `FailedLoginCount`, `LockedUntil`, `RefreshTokenHash`, `RefreshTokenExpiresAt`, `DateCreated`) VALUES
(1, 'admin@busapp.test', '$2b$10$Oqbc8qVOAE9W/IyBuE27E.JT9CQXabzaXFTxm3c0SpAzZcqb67ol6', 'Admin', NULL, 1, 0, NULL, NULL, NULL, '2026-11-27 10:07:55'),
(2, 'operator@busapp.test', '$2b$10$yg3afxVDrTuGv0R75dTT/eGxfUAzvPL1Da0Wq1CRBEw2F82V3ZoWC', 'Operator', NULL, 1, 0, NULL, '55f967c6fe2761b70b1ca09fcefbec9bf77e8a4c5175e9b7be49ba352a9712b4', '2026-12-04 08:09:55', '2026-11-27 10:07:55');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `bus`
--
ALTER TABLE `bus`
  ADD PRIMARY KEY (`BusID`),
  ADD UNIQUE KEY `PlateNumber` (`PlateNumber`);

--
-- Indexes for table `passenger`
--
ALTER TABLE `passenger`
  ADD PRIMARY KEY (`PassengerID`),
  ADD UNIQUE KEY `Email` (`Email`),
  ADD UNIQUE KEY `PhoneNumber` (`PhoneNumber`);

--
-- Indexes for table `payment`
--
ALTER TABLE `payment`
  ADD PRIMARY KEY (`PaymentID`),
  ADD UNIQUE KEY `TicketID` (`TicketID`),
  ADD UNIQUE KEY `ReferenceNumber` (`ReferenceNumber`);

--
-- Indexes for table `route`
--
ALTER TABLE `route`
  ADD PRIMARY KEY (`RouteID`);

--
-- Indexes for table `schedule`
--
ALTER TABLE `schedule`
  ADD PRIMARY KEY (`ScheduleID`),
  ADD KEY `FK_schedule_route` (`RouteID`),
  ADD KEY `FK_schedule_bus` (`BusID`);

--
-- Indexes for table `seat`
--
ALTER TABLE `seat`
  ADD PRIMARY KEY (`SeatID`),
  ADD UNIQUE KEY `UQ_seat_per_bus` (`BusID`,`SeatNumber`);

--
-- Indexes for table `ticket`
--
ALTER TABLE `ticket`
  ADD PRIMARY KEY (`TicketID`),
  ADD UNIQUE KEY `QRCode` (`QRCode`),
  ADD UNIQUE KEY `UQ_ticket_schedule_seat` (`ScheduleID`,`SeatID`),
  ADD KEY `FK_ticket_passenger` (`PassengerID`),
  ADD KEY `FK_ticket_seat` (`SeatID`);

--
-- Indexes for table `user_account`
--
ALTER TABLE `user_account`
  ADD PRIMARY KEY (`UserID`),
  ADD UNIQUE KEY `Email` (`Email`),
  ADD KEY `FK_user_passenger` (`PassengerID`),
  ADD KEY `IDX_user_refresh` (`RefreshTokenHash`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `bus`
--
ALTER TABLE `bus`
  MODIFY `BusID` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `passenger`
--
ALTER TABLE `passenger`
  MODIFY `PassengerID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `payment`
--
ALTER TABLE `payment`
  MODIFY `PaymentID` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `route`
--
ALTER TABLE `route`
  MODIFY `RouteID` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `schedule`
--
ALTER TABLE `schedule`
  MODIFY `ScheduleID` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `seat`
--
ALTER TABLE `seat`
  MODIFY `SeatID` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `ticket`
--
ALTER TABLE `ticket`
  MODIFY `TicketID` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `user_account`
--
ALTER TABLE `user_account`
  MODIFY `UserID` int(11) NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `payment`
--
ALTER TABLE `payment`
  ADD CONSTRAINT `FK_payment_ticket` FOREIGN KEY (`TicketID`) REFERENCES `ticket` (`TicketID`) ON DELETE CASCADE;

--
-- Constraints for table `schedule`
--
ALTER TABLE `schedule`
  ADD CONSTRAINT `FK_schedule_bus` FOREIGN KEY (`BusID`) REFERENCES `bus` (`BusID`),
  ADD CONSTRAINT `FK_schedule_route` FOREIGN KEY (`RouteID`) REFERENCES `route` (`RouteID`);

--
-- Constraints for table `seat`
--
ALTER TABLE `seat`
  ADD CONSTRAINT `FK_seat_bus` FOREIGN KEY (`BusID`) REFERENCES `bus` (`BusID`) ON DELETE CASCADE;

--
-- Constraints for table `ticket`
--
ALTER TABLE `ticket`
  ADD CONSTRAINT `FK_ticket_passenger` FOREIGN KEY (`PassengerID`) REFERENCES `passenger` (`PassengerID`) ON DELETE CASCADE,
  ADD CONSTRAINT `FK_ticket_schedule` FOREIGN KEY (`ScheduleID`) REFERENCES `schedule` (`ScheduleID`),
  ADD CONSTRAINT `FK_ticket_seat` FOREIGN KEY (`SeatID`) REFERENCES `seat` (`SeatID`);

--
-- Constraints for table `user_account`
--
ALTER TABLE `user_account`
  ADD CONSTRAINT `FK_user_passenger` FOREIGN KEY (`PassengerID`) REFERENCES `passenger` (`PassengerID`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
