-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jul 28, 2026 at 11:51 AM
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
-- Database: `drypad_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `notes`
--

CREATE TABLE `notes` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `title` varchar(255) DEFAULT NULL,
  `content` text DEFAULT NULL,
  `color` varchar(20) DEFAULT '#fef08a',
  `is_important` tinyint(1) DEFAULT 0,
  `is_deleted` tinyint(1) DEFAULT 0,
  `date` varchar(100) DEFAULT NULL,
  `is_encrypted` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `notes`
--

INSERT INTO `notes` (`id`, `user_id`, `title`, `content`, `color`, `is_important`, `is_deleted`, `date`, `is_encrypted`) VALUES
(4, 1, 'hello', 'U2FsdGVkX19tTGYKy0qxmCDxkbLSyYOdhKtaZ1cPpN+G4890BiWeaZyvAllxEd/J', '#bfdbfe', 1, 0, '12/06/2026, 16:29:46', 1),
(5, 1, 'React Js Notes 😍', 'U2FsdGVkX1/4kdX1yx9kS6Sr8lGmnea2KZc0gmDIrKTVyxNZhxPz7SpMhP00qjA4CAb7BXJT6ETDOsc8WGDlgtI/bavk5Ou32qFhQ5rXSGAdTdevxSLnyc1+Lr4tx+BEhH6CkKXP0yuxKwdwba1B5YjDEnZwHHRTkI7k+YeTauCLuSQtuQRn6vQz9ZO9HbUB', '#bfdbfe', 0, 0, '28/07/2026, 11:19:32', 1);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `gender` varchar(20) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `desktop_token` varchar(255) DEFAULT NULL,
  `mobile_token` varchar(255) DEFAULT NULL,
  `has_2fa` tinyint(1) DEFAULT 0,
  `backup_codes` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `phone`, `gender`, `password`, `created_at`, `desktop_token`, `mobile_token`, `has_2fa`, `backup_codes`) VALUES
(1, 'Satyam Tripathi', 'satyamtripathipm@gmail.com', '9616801911', 'male', '$2y$10$iUYGyxpqb1r0Ki/UOWU6X.I1bbhMFwq5knnGmMyzm13jJOJfCjPHO', '2026-06-11 12:41:39', '228a9b9fbdf07877bfb48fdd9db85670', NULL, 1, '[\"40772014\",\"53006483\",\"78181802\",\"98651002\",\"36888436\",\"20289887\",\"74666952\",\"36764282\"]'),
(13, 'Satyam Tripathi', 'satyamtripathi20120130@gmail.com', '+919616801914', 'male', '$2y$10$7DCd.n0C/8vFwO/G9ro5NeuCWAtgO/FU5wNsktyrGj2a62dkEagxG', '2026-06-12 11:25:33', '1ceddc02fe18c56c4c4fa4c41829d342', NULL, 0, NULL);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `notes`
--
ALTER TABLE `notes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `phone` (`phone`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `notes`
--
ALTER TABLE `notes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `notes`
--
ALTER TABLE `notes`
  ADD CONSTRAINT `notes_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
