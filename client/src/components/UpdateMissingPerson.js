import React, { useState, useEffect } from 'react';
import { Form, Button, Card, Alert, Table } from 'react-bootstrap';

const UpdateMissingPerson = ({ web3, contract, account }) => {
  const [missingPersons, setMissingPersons] = useState([]);
  const [selectedPerson, setSelectedPerson] = useState('');
  const [newStatus, setNewStatus] = useState('1'); // Default to Found (1)
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Status names based on the enum in the smart contract
  const statusNames = ["Missing", "Found"];
  // Urgency level names based on the enum in the smart contract
  const urgencyNames = ["Low", "Medium", "High"];
  
  useEffect(() => {
    const fetchMissingPersons = async () => {
      try {
        if (!contract) return;
        
        // Get all missing person IDs
        const ids = await contract.methods.getAllMissingPersons().call();
        
        // Fetch details for each missing person
        const missingPersonsData = await Promise.all(
          ids.map(async (id) => {
            const person = await contract.methods.missingPersons(id).call();
            return {
              id: person.id,
              name: person.name,
              age: person.age,
              reportedTime: new Date(person.reportedTime * 1000).toLocaleString(),
              urgencyLevel: parseInt(person.urgencyLevel),
              status: parseInt(person.status),
              isAssigned: person.isAssigned,
              assignedInvestigator: person.assignedInvestigator
            };
          })
        );
        
        setMissingPersons(missingPersonsData);
      } catch (err) {
        console.error("Error fetching missing persons:", err);
        setError("Failed to load missing persons data");
      } finally {
        setFetchingData(false);
      }
    };
    
    fetchMissingPersons();
  }, [contract]);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      if (!contract) {
        throw new Error("Contract not initialized");
      }
      
      if (!account) {
        throw new Error("No account connected");
      }
      
      if (!selectedPerson) {
        throw new Error("Please select a missing person");
      }
      
      // Call the updateMissingPersonStatus function in the smart contract
      await contract.methods.updateMissingPersonStatus(
        selectedPerson,
        parseInt(newStatus)
      ).send({ from: account });
      
      setSuccess('Status updated successfully!');
      
      // Update the local state
      setMissingPersons(prevPersons => 
        prevPersons.map(person => 
          person.id === selectedPerson 
            ? { ...person, status: parseInt(newStatus) } 
            : person
        )
      );
      
      // Reset form
      setSelectedPerson('');
      setNewStatus('1');
    } catch (err) {
      console.error("Error updating status:", err);
      setError(err.message || "An error occurred while updating the status");
    } finally {
      setLoading(false);
    }
  };
  
  if (fetchingData) {
    return (
      <div className="text-center mt-5">
        <div className="loading-spinner"></div>
        <p className="mt-3">Loading missing persons data...</p>
      </div>
    );
  }
  
  return (
    <div className="mt-4">
      <h2 className="text-center mb-4">Update Missing Person Status</h2>
      
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      
      {missingPersons.length === 0 ? (
        <Alert variant="info">No missing persons found in the system.</Alert>
      ) : (
        <>
          <Card className="mb-4">
            <Card.Header as="h5">Missing Persons List</Card.Header>
            <Card.Body>
              <Table responsive striped bordered hover>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Age</th>
                    <th>Reported Time</th>
                    <th>Urgency</th>
                    <th>Status</th>
                    <th>Assigned</th>
                  </tr>
                </thead>
                <tbody>
                  {missingPersons.map((person) => (
                    <tr key={person.id}>
                      <td>{person.id}</td>
                      <td>{person.name}</td>
                      <td>{person.age}</td>
                      <td>{person.reportedTime}</td>
                      <td>
                        <span className={`badge bg-${person.urgencyLevel === 2 ? 'danger' : person.urgencyLevel === 1 ? 'warning' : 'success'}`}>
                          {urgencyNames[person.urgencyLevel]}
                        </span>
                      </td>
                      <td>
                        <span className={`badge bg-${person.status === 0 ? 'danger' : 'success'}`}>
                          {statusNames[person.status]}
                        </span>
                      </td>
                      <td>
                        {person.isAssigned ? (
                          <span className="badge bg-success">Yes</span>
                        ) : (
                          <span className="badge bg-secondary">No</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
          
          <Card>
            <Card.Header as="h5">Update Status</Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Select Missing Person</Form.Label>
                  <Form.Select
                    value={selectedPerson}
                    onChange={(e) => setSelectedPerson(e.target.value)}
                    required
                  >
                    <option value="">-- Select a missing person --</option>
                    {missingPersons.map((person) => (
                      <option key={person.id} value={person.id}>
                        ID: {person.id} - {person.name} (Current Status: {statusNames[person.status]})
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>New Status</Form.Label>
                  <Form.Select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    required
                  >
                    <option value="0">Missing</option>
                    <option value="1">Found</option>
                  </Form.Select>
                </Form.Group>
                
                <div className="d-grid gap-2">
                  <Button variant="primary" type="submit" disabled={loading || !account || !selectedPerson}>
                    {loading ? (
                      <>
                        <span className="loading-spinner me-2"></span>
                        Updating...
                      </>
                    ) : "Update Status"}
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </>
      )}
    </div>
  );
};

export default UpdateMissingPerson;
