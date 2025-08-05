import React from 'react';
import { Navbar, Nav, Container } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const Navigation = ({ account, userRole, isRegistered }) => {
  const roleNames = ["None", "Admin", "Reporter", "Investigator"];
  
  return (
    <Navbar bg="light" expand="lg">
      <Container>
        <Navbar.Brand as={Link} to="/">Missing Persons System</Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/">Home</Nav.Link>
            
            {!isRegistered && (
              <Nav.Link as={Link} to="/register">Register</Nav.Link>
            )}
            
            {isRegistered && userRole === 1 && (
              <>
                <Nav.Link as={Link} to="/update-missing-person">Update Status</Nav.Link>
                <Nav.Link as={Link} to="/assign-investigator">Assign Investigator</Nav.Link>
              </>
            )}
            
            {isRegistered && userRole === 2 && (
              <>
                <Nav.Link as={Link} to="/add-missing-person">Add Missing Person</Nav.Link>
                <Nav.Link as={Link} to="/book-investigation">Book Investigation</Nav.Link>
              </>
            )}
            
            {isRegistered && (
              <>
                <Nav.Link as={Link} to="/search">Search</Nav.Link>
                <Nav.Link as={Link} to="/appointments">Appointments</Nav.Link>
              </>
            )}
          </Nav>
          
          {account && (
            <span>
              {isRegistered ? `${roleNames[userRole]}: ` : ""}
              {account.substring(0, 6)}...{account.substring(account.length - 4)}
            </span>
          )}
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Navigation;
