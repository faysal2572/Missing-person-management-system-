import React from 'react';
import { Card, Button, Row, Col, Alert } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const Home = ({ account, userRole, isRegistered }) => {
  const roleNames = ["None", "Admin", "Reporter", "Investigator"];
  
  return (
    <div>
      <div className="text-center mb-4">
        <h1>Missing Persons Management System</h1>
        <p>A decentralized application for managing missing persons records</p>
      </div>
      
      {account ? (
        <div className="account-info">
          <p>
            <strong>Connected Account:</strong> {account}
            {isRegistered && (
              <span> ({roleNames[userRole]})</span>
            )}
          </p>
        </div>
      ) : (
        <Alert variant="warning">
          Please connect your MetaMask wallet to use this application.
        </Alert>
      )}
      
      {!isRegistered && account && (
        <div className="text-center mb-4">
          <Alert variant="info">
            You need to register before using the system.
          </Alert>
          <Button as={Link} to="/register" variant="primary">Register Now</Button>
        </div>
      )}
      
      {isRegistered && (
        <Row>
          {userRole === 1 && ( // Admin
            <>
              <Col md={6}>
                <Card className="mb-3">
                  <Card.Header>Admin Actions</Card.Header>
                  <Card.Body>
                    <div className="d-grid gap-2">
                      <Button as={Link} to="/update-missing-person" variant="outline-primary">Update Missing Person Status</Button>
                      <Button as={Link} to="/assign-investigator" variant="outline-primary">Assign Investigator</Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </>
          )}
          
          {userRole === 2 && ( // Reporter
            <>
              <Col md={6}>
                <Card className="mb-3">
                  <Card.Header>Reporter Actions</Card.Header>
                  <Card.Body>
                    <div className="d-grid gap-2">
                      <Button as={Link} to="/add-missing-person" variant="outline-primary">Add Missing Person</Button>
                      <Button as={Link} to="/book-investigation" variant="outline-primary">Book Investigation</Button>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            </>
          )}
          
          {userRole === 3 && ( // Investigator
            <Col md={6}>
              <Card className="mb-3">
                <Card.Header>Investigator Actions</Card.Header>
                <Card.Body>
                  <div className="d-grid gap-2">
                    <Button as={Link} to="/appointments" variant="outline-primary">View Assignments</Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          )}
          
          {/* Common features for all registered users */}
          <Col md={6}>
            <Card className="mb-3">
              <Card.Header>Common Actions</Card.Header>
              <Card.Body>
                <div className="d-grid gap-2">
                  <Button as={Link} to="/search" variant="outline-primary">Search Missing Persons</Button>
                  <Button as={Link} to="/appointments" variant="outline-primary">View Appointments</Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
    </div>
  );
};

export default Home;
