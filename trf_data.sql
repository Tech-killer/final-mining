-- phpMyAdmin SQL Dump
-- version 5.2.2
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jan 11, 2026 at 05:27 AM
-- Server version: 11.8.3-MariaDB-log
-- PHP Version: 7.2.34

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `u940831040_difi_lims`
--

-- --------------------------------------------------------

--
-- Table structure for table `trf_data`
--

CREATE TABLE `trf_data` (
  `trf_id` int(11) NOT NULL,
  `trf_no` text NOT NULL,
  `trf_date` date NOT NULL,
  `sample_particulars` text NOT NULL,
  `customer_name` text NOT NULL,
  `customer_address` text NOT NULL,
  `landmark` text NOT NULL,
  `area` text NOT NULL,
  `city` text NOT NULL,
  `state` text NOT NULL,
  `pincode` bigint(20) NOT NULL,
  `customer_contact_no` text NOT NULL,
  `customer_alternate_no` text NOT NULL,
  `customer_email_id` text NOT NULL,
  `no_of_samples` int(11) NOT NULL,
  `conformity` text NOT NULL,
  `interpretation` text NOT NULL,
  `sample_accepted_by` text NOT NULL,
  `sample_receiving_date` date NOT NULL,
  `probable_reporting_date` date NOT NULL,
  `remarks` int(11) NOT NULL,
  `trf_current_date` date NOT NULL,
  `trf_current_time` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `trf_data`
--

INSERT INTO `trf_data` (`trf_id`, `trf_no`, `trf_date`, `sample_particulars`, `customer_name`, `customer_address`, `landmark`, `area`, `city`, `state`, `pincode`, `customer_contact_no`, `customer_alternate_no`, `customer_email_id`, `no_of_samples`, `conformity`, `interpretation`, `sample_accepted_by`, `sample_receiving_date`, `probable_reporting_date`, `remarks`, `trf_current_date`, `trf_current_time`) VALUES
(1, 'RIPL/MAXELS/2025-26/44', '2025-12-23', 'Chemical Analysis', 'RUKHMAI INFRASTRUCTURES PRIVATE LIMITED', 'Plot No 163, Sugandh 1st Floor,', 'Near Lendra Park,', 'Ramdaspeth', 'Nagpur', 'Maharashtra', 440010, '9999999999', '8888888888', 'deni.bobade@gmail.com', 2, 'Satisfactory', '0', 'Saroj Kumar Sahoo', '2025-12-23', '2025-12-30', 0, '2026-01-06', '12:00:51'),
(2, 'TRF-2025/46', '2026-01-09', 'this is best', 'harsh', 'nagpur', 'nagpur', 'nagpur', 'nagpur', 'maharashtra', 440019, '7541091594', '7541091594', 'harsh.jsharma0304@gmail.com', 3, 'Satisfactory', 'Accept', 'Harsh Sharma', '2026-01-15', '2026-01-16', 0, '2026-01-09', '12:11:00');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `trf_data`
--
ALTER TABLE `trf_data`
  ADD PRIMARY KEY (`trf_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `trf_data`
--
ALTER TABLE `trf_data`
  MODIFY `trf_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
