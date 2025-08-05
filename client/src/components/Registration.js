import React, { useState } from 'react';
import { Form, Button, Card, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const Registration = ({ web3, contract, account, setUserRole, setIsRegistered }) => {
  const [name, setName] = useState('');
  const [role, setRole] = useState('2'); // Default to Reporter
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const navigate = useNavigate();
  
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
      
      await contract.methods.registerUser(
        account,
        parseInt(role),
        name
      ).send({ from: account });
      
      setUserRole(parseInt(role));
      setIsRegistered(true);
      
      setSuccess('Registration successful!');
      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (err) {
      console.error("Registration error:", err);
      setError(err.message || "An error occurred during registration");
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="form-container mt-4">
      <Card>
        <Card.Header as="h4" className="text-center">User Registration</Card.Header>
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}
          
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Role</Form.Label>
              <Form.Select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              >
                <option value="1">Admin</option>
                <option value="2">Reporter</option>
                <option value="3">Investigator</option>
              </Form.Select>
            </Form.Group>
            
            <Form.Group className="mb-3">
              <Form.Label>Wallet Address</Form.Label>
              <Form.Control
                type="text"
                value={account || ''}
                disabled
              />
              <Form.Text className="text-muted">
                This is your connected MetaMask wallet address.
              </Form.Text>
            </Form.Group>
            
            <div className="d-grid gap-2">
              <Button variant="primary" type="submit" disabled={loading || !account}>
                {loading ? (
                  <>
                    <span className="loading-spinner me-2"></span>
                    Registering...
                  </>
                ) : "Register"}
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </div>
  );
};

export default Registration;
