import React, { useState, useEffect } from 'react';
import { Card, Alert, Table, Button } from 'react-bootstrap';

const ViewAppointments = ({ web3, contract, account, userRole }) => {
  const [slots, setSlots] = useState([]);
  const [missingPersons, setMissingPersons] = useState([]);
  const [fetchingData, setFetchingData] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Role names based on the enum in the smart contract
  const roleNames = ["None", "Admin", "Reporter", "Investigator"];
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!contract) return;
        
        // Get all slot IDs
        const slotIds = await contract.methods.getAllInvestigationSlots().call();
        
        // Fetch details for each slot
        const slotsData = await Promise.all(
          slotIds.map(async (id) => {
            const slot = await contract.methods.investigationSlots(id).call();
            
            // Get investigator name
            const investigator = await contract.methods.users(slot.investigator).call();
            
            // Get reporter name if booked
            let reporterName = "";
            if (slot.isBooked) {
              const reporter = await contract.methods.users(slot.bookedBy).call();
              reporterName = reporter.name;
            }
            
            return {
              id: slot.id,
              investigator: slot.investigator,
              investigatorName: investigator.name,
              time: new Date(slot.time * 1000).toLocaleString(),
              isBooked: slot.isBooked,
              bookedBy: slot.bookedBy,
              reporterName
            };
          })
        );
        
        // Filter slots based on user role
        let filteredSlots = [];
        if (userRole === 1) { // Admin
          filteredSlots = slotsData; // Admin can see all slots
        } else if (userRole === 2) { // Reporter
          filteredSlots = slotsData.filter(slot => slot.bookedBy === account); // Reporter can see only their bookings
        } else if (userRole === 3) { // Investigator
          filteredSlots = slotsData.filter(slot => slot.investigator === account); // Investigator can see only their slots
        }
        
        setSlots(filteredSlots);
        
        // If user is an investigator, also fetch assigned missing persons
        if (userRole === 3) {
          // Get all missing person IDs
          const missingPersonIds = await contract.methods.getAllMissingPersons().call();
          
          // Fetch details for each missing person
          const missingPersonsData = await Promise.all(
            missingPersonIds.map(async (id) => {
              const person = await contract.methods.missingPersons(id).call();
              return {
                id: person.id,
                name: person.name,
                age: person.age,
                description: person.description,
                lastSeenLocation: person.lastSeenLocation,
                reportedTime: new Date(person.reportedTime * 1000).toLocaleString(),
                assignedInvestigator: person.assignedInvestigator,
                status: parseInt(person.status)
              };
            })
          );
          
          // Filter only persons assigned to this investigator
          const assignedPersons = missingPersonsData.filter(
            person => person.assignedInvestigator === account
          );
          
          setMissingPersons(assignedPersons);
        }
      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Failed to load appointment data");
      } finally {
        setFetchingData(false);
      }
    };
    
    fetchData();
  }, [contract, account, userRole]);
  
  const handleCreateSlot = async () => {
    try {
      if (!contract) {
        throw new Error("Contract not initialized");
      }
      
      if (!account) {
        throw new Error("No account connected");
      }
      
      // Create a slot for tomorrow at the same time
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowTimestamp = Math.floor(tomorrow.getTime() / 1000);
      
      // Call the createInvestigationSlot function in the smart contract
      await contract.methods.createInvestigationSlot(tomorrowTimestamp)
        .send({ from: account });
      
      setSuccess('Investigation slot created successfully! Refresh the page to see it.');
      
      // Refresh the page after 2 seconds
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (err) {
      console.error("Error creating slot:", err);
      setError(err.message || "An error occurred while creating the investigation slot");
    }
  };
  
  const handleNotifyFound = async (personId) => {
    try {
      if (!contract) {
        throw new Error("Contract not initialized");
      }
      
      if (!account) {
        throw new Error("No account connected");
      }
      
      // Call the notifyPersonFound function in the smart contract
      await contract.methods.notifyPersonFound(personId)
        .send({ from: account });
      
      setSuccess('Admin has been notified! They will update the status soon.');
      
      // Update the local state
      setMissingPersons(prevPersons => 
        prevPersons.map(person => 
          person.id === personId 
            ? { ...person, notified: true } 
            : person
        )
      );
    } catch (err) {
      console.error("Error notifying:", err);
      setError(err.message || "An error occurred while sending the notification");
    }
  };
  
  if (fetchingData) {
    return (
      <div className="text-center mt-5">
        <div className="loading-spinner"></div>
        <p className="mt-3">Loading appointment data...</p>
      </div>
    );
  }
  
  return (
    <div className="mt-4">
      <h2 className="text-center mb-4">
        {userRole === 3 ? "My Investigation Schedule" : "My Appointments"}
      </h2>
      
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      
      {userRole === 3 && (
        <div className="mb-4 text-center">
          <Button variant="primary" onClick={handleCreateSlot}>
            Create New Investigation Slot
          </Button>
        </div>
      )}
      
      {slots.length === 0 ? (
        <Alert variant="info">
          {userRole === 3 
            ? "You haven't created any investigation slots yet." 
            : "You don't have any booked appointments."}
        </Alert>
      ) : (
        <Card className="mb-4">
          <Card.Header as="h5">
            {userRole === 3 ? "My Investigation Slots" : "My Booked Appointments"}
          </Card.Header>
          <Card.Body>
            <Table responsive striped bordered hover>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Time</th>
                  {userRole !== 3 && <th>Investigator</th>}
                  {userRole !== 2 && <th>Reporter</th>}
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {slots.map((slot) => (
                  <tr key={slot.id}>
                    <td>{slot.id}</td>
                    <td>{slot.time}</td>
                    {userRole !== 3 && (
                      <td>
                        {slot.investigatorName} ({slot.investigator.substring(0, 6)}...{slot.investigator.substring(slot.investigator.length - 4)})
                      </td>
                    )}
                    {userRole !== 2 && (
                      <td>
                        {slot.isBooked 
                          ? `${slot.reporterName} (${slot.bookedBy.substring(0, 6)}...${slot.bookedBy.substring(slot.bookedBy.length - 4)})` 
                          : "Not booked"}
                      </td>
                    )}
                    <td>
                      <span className={`badge bg-${slot.isBooked ? 'success' : 'secondary'}`}>
                        {slot.isBooked ? "Booked" : "Available"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      )}
      
      {userRole === 3 && missingPersons.length > 0 && (
        <Card>
          <Card.Header as="h5">My Assigned Cases</Card.Header>
          <Card.Body>
            <Table responsive striped bordered hover>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Age</th>
                  <th>Description</th>
                  <th>Last Seen</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {missingPersons.map((person) => (
                  <tr key={person.id}>
                    <td>{person.id}</td>
                    <td>{person.name}</td>
                    <td>{person.age}</td>
                    <td>{person.description}</td>
                    <td>{person.lastSeenLocation}</td>
                    <td>
                      <span className={`badge bg-${person.status === 0 ? 'danger' : 'success'}`}>
                        {person.status === 0 ? "Missing" : "Found"}
                      </span>
                    </td>
                    <td>
                      {person.status === 0 ? (
                        <Button 
                          variant="success" 
                          size="sm"
                          onClick={() => handleNotifyFound(person.id)}
                          disabled={person.notified}
                        >
                          {person.notified ? "Admin Notified" : "Notify Found"}
                        </Button>
                      ) : (
                        <span className="badge bg-success">Case Closed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      )}
    </div>
  );
};

export default ViewAppointments;
