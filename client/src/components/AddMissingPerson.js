import React, { useState } from 'react';
import { Form, Button, Card, Alert } from 'react-bootstrap';

const AddMissingPerson = ({ web3, contract, account }) => {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [description, setDescription] = useState('');
  const [lastSeenLocation, setLastSeenLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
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
      
      // Call the addMissingPerson function in the smart contract
      await contract.methods.addMissingPerson(
        name,
        parseInt(age),
        description,
        lastSeenLocation
      ).send({ from: account });
      
      setSuccess('Missing person added successfully!');
      
      // Reset form
      setName('');
      setAge('');
      setDescription('');
      setLastSeenLocation('');
    } catch (err) {
      console.error("Error adding missing person:", err);
      setError(err.message || "An error occurred while adding the missing person");
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="form-container mt-4">
      <Card>
        <Card.Header as="h4" className="text-center">Add Missing Person</Card.Header>
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}
          
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter missing person's name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Age</Form.Label>
              <Form.Control
                type="number"
                placeholder="Enter missing person's age"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                min="1"
                max="120"
                required
              />
              <Form.Text className="text-muted">
                The urgency level will be automatically assigned based on age:
                High (under 18), Medium (50+), Low (19-50)
              </Form.Text>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Enter physical description, clothing, etc."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Last Seen Location</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter the last known location"
                value={lastSeenLocation}
                onChange={(e) => setLastSeenLocation(e.target.value)}
                required
              />
            </Form.Group>
            
            <div className="d-grid gap-2">
              <Button variant="primary" type="submit" disabled={loading || !account}>
                {loading ? (
                  <>
                    <span className="loading-spinner me-2"></span>
                    Adding...
                  </>
                ) : "Add Missing Person"}
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
};

export default AddMissingPerson;
