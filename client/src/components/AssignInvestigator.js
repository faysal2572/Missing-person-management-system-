import React, { useState, useEffect } from 'react';
import { Form, Button, Card, Alert, Table } from 'react-bootstrap';

const AssignInvestigator = ({ web3, contract, account }) => {
  const [missingPersons, setMissingPersons] = useState([]);
  const [investigators, setInvestigators] = useState([]);
  const [selectedPerson, setSelectedPerson] = useState('');
  const [selectedInvestigator, setSelectedInvestigator] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const urgencyNames = ["Low", "Medium", "High"];
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!contract) return;
        
        const ids = await contract.methods.getAllMissingPersons().call();
        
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
        
        const unassignedPersons = missingPersonsData.filter(person => !person.isAssigned && person.status === 0);
        setMissingPersons(unassignedPersons);
        
        const accounts = await web3.eth.getAccounts();
        
        const investigatorsData = await Promise.all(
          accounts.map(async (address) => {
            const user = await contract.methods.users(address).call();
            return {
              address,
              role: parseInt(user.role),
              name: user.name,
              isRegistered: user.isRegistered
            };
          })
        );
        
        const registeredInvestigators = investigatorsData.filter(
          user => user.isRegistered && user.role === 3
        );
        
        setInvestigators(registeredInvestigators);
      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Failed to load data");
      } finally {
        setFetchingData(false);
      }
    };
    
    fetchData();
  }, [contract, web3.eth]);
  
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
      
      if (!selectedInvestigator) {
        throw new Error("Please select an investigator");
      }
      
      await contract.methods.assignInvestigator(
        selectedPerson,
        selectedInvestigator
      ).send({ from: account });
      
      setSuccess('Investigator assigned successfully!');
      
      setMissingPersons(prevPersons => 
        prevPersons.filter(person => person.id !== selectedPerson)
      );
      
      setSelectedPerson('');
      setSelectedInvestigator('');
    } catch (err) {
      console.error("Error assigning investigator:", err);
      setError(err.message || "An error occurred while assigning the investigator");
    } finally {
      setLoading(false);
    }
  };
  
  if (fetchingData) {
    return (
      <div className="text-center mt-5">
        <div className="loading-spinner"></div>
        <p className="mt-3">Loading data...</p>
      </div>
    );
  }
  
  return (
    <div className="mt-4">
      <h2 className="text-center mb-4">Assign Investigator</h2>
      
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      
      {missingPersons.length === 0 ? (
        <Alert variant="info">No unassigned missing persons found in the system.</Alert>
      ) : investigators.length === 0 ? (
        <Alert variant="warning">No registered investigators found. Please ask investigators to register first.</Alert>
      ) : (
        <>
          <Card className="mb-4">
            <Card.Header as="h5">Unassigned Missing Persons</Card.Header>
            <Card.Body>
              <Table responsive striped bordered hover>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Age</th>
                    <th>Reported Time</th>
                    <th>Urgency</th>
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
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
          
          <Card>
            <Card.Header as="h5">Assign Investigator</Card.Header>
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
                        ID: {person.id} - {person.name} (Urgency: {urgencyNames[person.urgencyLevel]})
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>Select Investigator</Form.Label>
                  <Form.Select
                    value={selectedInvestigator}
                    onChange={(e) => setSelectedInvestigator(e.target.value)}
                    required
                  >
                    <option value="">-- Select an investigator --</option>
                    {investigators.map((investigator) => (
                      <option key={investigator.address} value={investigator.address}>
                        {investigator.name} ({investigator.address.substring(0, 6)}...{investigator.address.substring(investigator.address.length - 4)})
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
                
                <div className="d-grid gap-2">
                  <Button variant="primary" type="submit" disabled={loading || !account || !selectedPerson || !selectedInvestigator}>
                    {loading ? (
                      <>
                        <span className="loading-spinner me-2"></span>
                        Assigning...
                      </>
                    ) : "Assign Investigator"}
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

export default AssignInvestigator;
