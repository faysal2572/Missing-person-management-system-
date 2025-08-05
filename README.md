# Missing Persons Management System

A decentralized application for managing records of missing individuals and facilitating their recovery.

## System Overview

This system has three types of users:
1. **Admin**: Can update missing person status and assign investigators to cases
2. **Reporter**: Can add missing person information and book investigation slots
3. **Investigator**: Assigned by admin to track cases

## Features

- **User Registration**: Register as Admin, Reporter, or Investigator
- **Add Missing Person**: Reporters can add missing person information
- **Update Missing Person Status**: Admins can update the status of missing persons
- **Assign Investigator**: Admins can assign investigators to missing person cases
- **Search Missing Person**: All users can search for missing persons
- **Book Investigation Slot**: Reporters can book an investigator's appointment
- **View Appointments**: All users can view their appointments

## Technology Stack

- **Smart Contract**: Solidity
- **Blockchain Development**: Truffle and Ganache
- **Frontend**: React.js
- **Web3 Integration**: Web3.js
- **UI Framework**: Bootstrap

## Prerequisites

- Node.js and npm
- Ganache (running on port 8545)
- MetaMask browser extension
- Truffle

## Setup and Running

1. **Start Ganache**:
   - Make sure Ganache is running on port 8545

2. **Deploy Smart Contracts**:
   ```
   cd missing-persons-system
   truffle compile
   truffle migrate --reset
   ```

3. **Setup Frontend**:
   ```
   cd client
   npm install
   npm start
   ```

4. **Configure MetaMask**:
   - Connect MetaMask to Ganache (localhost:8545)
   - Import accounts from Ganache to MetaMask

5. **Access the Application**:
   - Open your browser and navigate to http://localhost:3000

## Usage Flow

1. Register as one of the three user types
2. Based on your role, you'll have access to different features
3. Reporters can add missing persons and book investigation slots
4. Admins can update status and assign investigators
5. Investigators can view their assignments and create slots

## Note

All data is stored via smart contract. No external database is used.
# dapp
# Missing-person-management-system-
