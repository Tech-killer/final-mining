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
-- Table structure for table `trf_sample_details`
--

CREATE TABLE `trf_sample_details` (
  `trf_sample_id` int(11) NOT NULL,
  `trf_id` int(11) NOT NULL,
  `sample_details` text NOT NULL,
  `inspection_place` text NOT NULL,
  `date_of_sampling` date NOT NULL,
  `material_name` text NOT NULL,
  `quantity_of_sample` bigint(20) NOT NULL,
  `quantity_unit` text NOT NULL,
  `particle_size` text NOT NULL,
  `sample_condition` text NOT NULL,
  `sample_identification` text NOT NULL,
  `sample_to_be_returned` text NOT NULL,
  `testing_particulars` text NOT NULL,
  `test_method` text NOT NULL,
  `test_parameter` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `trf_sample_details`
--

INSERT INTO `trf_sample_details` (`trf_sample_id`, `trf_id`, `sample_details`, `inspection_place`, `date_of_sampling`, `material_name`, `quantity_of_sample`, `quantity_unit`, `particle_size`, `sample_condition`, `sample_identification`, `sample_to_be_returned`, `testing_particulars`, `test_method`, `test_parameter`) VALUES
(7, 1, 'WC/RR 462000 444 [PRPI]', 'PRPI', '2025-11-30', 'Coal', 100, 'grams', 'lumps or powder', 'Satisfactory', 'Unsatisfactory', 'No', 'Testing', '', ''),
(8, 1, 'WC/RR 462000 421 [RAJUR]', 'RAJUR', '2025-12-04', 'Coal', 2, 'kg', 'powder', 'Unsatisfactory', 'Satisfactory', 'Yes', 'Testing', 'IS 1350 Part 1 & 2', 'Ash, Vm'),
(9, 2, 'Powder', 'Nagpur', '2026-01-09', 'Coal', 50, 'gm', '500', 'Satisfactory', '5436278', 'Yes', 'nothing', 'IS: 1350 (Part 1) – 2025', 'Moisture in Air-Dried Analysis Sample'),
(10, 2, 'Liquid', 'Nagpur', '2026-01-09', 'Iron Ore', 100, 'ml', '', 'Unsatisfactory', '45637289', 'Yes', 'nothing', 'IS 1493 Part I: 1981', 'Phosphorous as P'),
(11, 2, 'Powder', 'Nagpur', '2026-01-17', 'Coal', 500, 'gm', '', 'Satisfactory', '536278', 'Yes', 'nothing', 'IS: 1350 (Part 1) – 2025', 'Total Moisture');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `trf_sample_details`
--
ALTER TABLE `trf_sample_details`
  ADD PRIMARY KEY (`trf_sample_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `trf_sample_details`
--
ALTER TABLE `trf_sample_details`
  MODIFY `trf_sample_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
