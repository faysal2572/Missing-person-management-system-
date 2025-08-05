import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Web3 from 'web3';
import MissingPersonsContract from './contracts/MissingPersons.json';
import './App.css';

// Components
import Navigation from './components/Navigation';
import Home from './components/Home';
import Registration from './components/Registration';
import AddMissingPerson from './components/AddMissingPerson';
import UpdateMissingPerson from './components/UpdateMissingPerson';
import AssignInvestigator from './components/AssignInvestigator';
import SearchMissingPerson from './components/SearchMissingPerson';
import BookInvestigationSlot from './components/BookInvestigationSlot';
import ViewAppointments from './components/ViewAppointments';

function App() {
  const [web3, setWeb3] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [contract, setContract] = useState(null);
  const [userRole, setUserRole] = useState(0); 
  const [isRegistered, setIsRegistered] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initWeb3 = async () => {
      try {
        // Modern dapp browsers
        if (window.ethereum) {
          const web3Instance = new Web3(window.ethereum);
          try {
            // Request account access
            await window.ethereum.request({ method: 'eth_requestAccounts' });
            setWeb3(web3Instance);
          } catch (error) {
            console.error("User denied account access");
          }
        }
        // Legacy dapp browsers
        else if (window.web3) {
          setWeb3(new Web3(window.web3.currentProvider));
        }
        // Fallback to localhost; use dev console port by default...
        else {
          const provider = new Web3.providers.HttpProvider('http://127.0.0.1:8545');
          setWeb3(new Web3(provider));
        }
      } catch (error) {
        console.error("Could not connect to Web3", error);
        alert("Failed to load Web3. Please make sure MetaMask is installed and connected to Ganache.");
      }
    };

    initWeb3();
  }, []);

  useEffect(() => {
    const initContract = async () => {
      if (web3) {
        try {
          const networkId = await web3.eth.net.getId();
          const deployedNetwork = MissingPersonsContract.networks[networkId];
          
          if (deployedNetwork) {
            const instance = new web3.eth.Contract(
              MissingPersonsContract.abi,
              deployedNetwork.address
            );
            setContract(instance);
            
            const accounts = await web3.eth.getAccounts();
            setAccounts(accounts);
        
            if (accounts[0]) {
              const userData = await instance.methods.users(accounts[0]).call();
              setUserRole(parseInt(userData.role));
              setIsRegistered(userData.isRegistered);
            }
            
            setLoading(false);
          } else {
            console.error("Smart contract not deployed to detected network.");
            alert("Smart contract not deployed to the current network. Please make sure Ganache is running and the contract is deployed.");
          }
        } catch (error) {
          console.error("Failed to load contract or accounts:", error);
          alert("Failed to load contract. Please make sure the contract is deployed to Ganache.");
        }
      }
    };

    initContract();
  }, [web3]);

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', async (accounts) => {
        setAccounts(accounts);
        if (contract && accounts[0]) {
          const userData = await contract.methods.users(accounts[0]).call();
          setUserRole(parseInt(userData.role));
          setIsRegistered(userData.isRegistered);
        } else {
          setUserRole(0);
          setIsRegistered(false);
        }
      });
    }
  }, [contract]);

  if (loading) {
    return (
      <div className="container mt-5 text-center">
        <h1>Loading...</h1>
        <p>Please make sure you are connected to Ganache on port 8545 and MetaMask is configured correctly.</p>
      </div>
    );
  }

  return (
    <div className="App">
      <Navigation 
        account={accounts[0]} 
        userRole={userRole} 
        isRegistered={isRegistered} 
      />
      <div className="container mt-4">
        <Routes>
          <Route path="/" element={<Home account={accounts[0]} userRole={userRole} isRegistered={isRegistered} />} />
          <Route path="/register" element={<Registration web3={web3} contract={contract} account={accounts[0]} setUserRole={setUserRole} setIsRegistered={setIsRegistered} />} />
          
          {/* Reporter Routes */}
          <Route 
            path="/add-missing-person" 
            element={
              userRole === 2 && isRegistered ? 
              <AddMissingPerson web3={web3} contract={contract} account={accounts[0]} /> : 
              <Navigate to="/" />
            } 
          />
          <Route 
            path="/book-investigation" 
            element={
              userRole === 2 && isRegistered ? 
              <BookInvestigationSlot web3={web3} contract={contract} account={accounts[0]} /> : 
              <Navigate to="/" />
            } 
          />
          
          {/* Admin Routes */}
          <Route 
            path="/update-missing-person" 
            element={
              userRole === 1 && isRegistered ? 
              <UpdateMissingPerson web3={web3} contract={contract} account={accounts[0]} /> : 
              <Navigate to="/" />
            } 
          />
          <Route 
            path="/assign-investigator" 
            element={
              userRole === 1 && isRegistered ? 
              <AssignInvestigator web3={web3} contract={contract} account={accounts[0]} /> : 
              <Navigate to="/" />
            } 
          />
          
          {/* Common Routes */}
          <Route 
            path="/search" 
            element={
              isRegistered ? 
              <SearchMissingPerson web3={web3} contract={contract} account={accounts[0]} userRole={userRole} /> : 
              <Navigate to="/" />
            } 
          />
          <Route 
            path="/appointments" 
            element={
              isRegistered ? 
              <ViewAppointments web3={web3} contract={contract} account={accounts[0]} userRole={userRole} /> : 
              <Navigate to="/" />
            } 
          />
        </Routes>
      </div>
    </div>
  );
}

export default App;
