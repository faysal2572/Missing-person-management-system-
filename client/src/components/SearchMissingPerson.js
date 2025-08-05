import React, { useState, useEffect } from 'react';
import { Form, Button, Card, Alert, Table, InputGroup } from 'react-bootstrap';

const SearchMissingPerson = ({ web3, contract, account, userRole }) => {
  const [missingPersons, setMissingPersons] = useState([]);
  const [filteredPersons, setFilteredPersons] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('urgency');
  const [sortOrder, setSortOrder] = useState('desc');
  const [fetchingData, setFetchingData] = useState(true);
  const [error, setError] = useState('');
  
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
              description: person.description,
              lastSeenLocation: person.lastSeenLocation,
              reportedTime: new Date(person.reportedTime * 1000).toLocaleString(),
              reportedBy: person.reportedBy,
              assignedInvestigator: person.assignedInvestigator,
              urgencyLevel: parseInt(person.urgencyLevel),
              status: parseInt(person.status),
              isAssigned: person.isAssigned
            };
          })
        );
        
        setMissingPersons(missingPersonsData);
        setFilteredPersons(missingPersonsData);
      } catch (err) {
        console.error("Error fetching missing persons:", err);
        setError("Failed to load missing persons data");
      } finally {
        setFetchingData(false);
      }
    };
    
    fetchMissingPersons();
  }, [contract]);
  
  useEffect(() => {
    // Filter and sort the missing persons based on search term and sort criteria
    const filterAndSortPersons = () => {
      let filtered = [...missingPersons];
      
      // Apply search filter if there is a search term
      if (searchTerm) {
        const searchTermLower = searchTerm.toLowerCase();
        filtered = filtered.filter(person => 
          person.name.toLowerCase().includes(searchTermLower) ||
          person.description.toLowerCase().includes(searchTermLower) ||
          person.lastSeenLocation.toLowerCase().includes(searchTermLower) ||
          person.id.toString().includes(searchTermLower)
        );
      }
      
      // Apply sorting
      filtered.sort((a, b) => {
        let comparison = 0;
        
        switch (sortBy) {
          case 'id':
            comparison = parseInt(a.id) - parseInt(b.id);
            break;
          case 'name':
            comparison = a.name.localeCompare(b.name);
            break;
          case 'age':
            comparison = parseInt(a.age) - parseInt(b.age);
            break;
          case 'reportedTime':
            comparison = new Date(a.reportedTime) - new Date(b.reportedTime);
            break;
          case 'urgency':
            comparison = a.urgencyLevel - b.urgencyLevel;
            break;
          case 'status':
            comparison = a.status - b.status;
            break;
          default:
            comparison = 0;
        }
        
        return sortOrder === 'asc' ? comparison : -comparison;
      });
      
      setFilteredPersons(filtered);
    };
    
    filterAndSortPersons();
  }, [missingPersons, searchTerm, sortBy, sortOrder]);
  
  const handleSearch = (e) => {
    e.preventDefault();
    // The filtering is already handled by the useEffect
  };
  
  const handleSortChange = (field) => {
    if (sortBy === field) {
      // If already sorting by this field, toggle the sort order
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      // Otherwise, sort by the new field in descending order by default
      setSortBy(field);
      setSortOrder('desc');
    }
  };
  
  const getSortIcon = (field) => {
    if (sortBy === field) {
      return sortOrder === 'asc' ? '↑' : '↓';
    }
    return '';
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
      <h2 className="text-center mb-4">Search Missing Persons</h2>
      
      {error && <Alert variant="danger">{error}</Alert>}
      
      <Card className="mb-4">
        <Card.Header as="h5">Search</Card.Header>
        <Card.Body>
          <Form onSubmit={handleSearch}>
            <InputGroup className="mb-3">
              <Form.Control
                type="text"
                placeholder="Search by name, description, location, or ID"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Button variant="primary" type="submit">
                Search
              </Button>
            </InputGroup>
          </Form>
          
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <strong>Sort by: </strong>
              <Button variant="link" onClick={() => handleSortChange('id')}>
                ID {getSortIcon('id')}
              </Button>
              <Button variant="link" onClick={() => handleSortChange('name')}>
                Name {getSortIcon('name')}
              </Button>
              <Button variant="link" onClick={() => handleSortChange('age')}>
                Age {getSortIcon('age')}
              </Button>
              <Button variant="link" onClick={() => handleSortChange('reportedTime')}>
                Reported Time {getSortIcon('reportedTime')}
              </Button>
              <Button variant="link" onClick={() => handleSortChange('urgency')}>
                Urgency {getSortIcon('urgency')}
              </Button>
              <Button variant="link" onClick={() => handleSortChange('status')}>
                Status {getSortIcon('status')}
              </Button>
            </div>
            <div>
              <strong>Total: </strong>{filteredPersons.length} {filteredPersons.length === 1 ? 'person' : 'people'}
            </div>
          </div>
        </Card.Body>
      </Card>
      
      {filteredPersons.length === 0 ? (
        <Alert variant="info">No missing persons found matching your search criteria.</Alert>
      ) : (
        <Card>
          <Card.Header as="h5">Results</Card.Header>
          <Card.Body>
            <Table responsive striped bordered hover>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Age</th>
                  <th>Description</th>
                  <th>Last Seen</th>
                  <th>Reported Time</th>
                  <th>Urgency</th>
                  <th>Status</th>
                  <th>Assigned</th>
                </tr>
              </thead>
              <tbody>
                {filteredPersons.map((person) => (
                  <tr key={person.id}>
                    <td>{person.id}</td>
                    <td>{person.name}</td>
                    <td>{person.age}</td>
                    <td>{person.description}</td>
                    <td>{person.lastSeenLocation}</td>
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
      )}
    </div>
  );
};

export default SearchMissingPerson;
