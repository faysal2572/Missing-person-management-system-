import React, { useState, useEffect } from 'react';
import { Form, Button, Card, Alert, Table } from 'react-bootstrap';

const BookInvestigationSlot = ({ web3, contract, account }) => {
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('0.01');
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  useEffect(() => {
    const fetchSlots = async () => {
      try {
        if (!contract) return;
        
        const ids = await contract.methods.getAllInvestigationSlots().call();
        
        const slotsData = await Promise.all(
          ids.map(async (id) => {
            const slot = await contract.methods.investigationSlots(id).call();
            
            const investigator = await contract.methods.users(slot.investigator).call();
            
            return {
              id: slot.id,
              investigator: slot.investigator,
              investigatorName: investigator.name,
              time: new Date(slot.time * 1000).toLocaleString(),
              isBooked: slot.isBooked,
              bookedBy: slot.bookedBy
            };
          })
        );
        
        const availableSlots = slotsData.filter(slot => !slot.isBooked);
        setSlots(availableSlots);
      } catch (err) {
        console.error("Error fetching slots:", err);
        setError("Failed to load investigation slots");
      } finally {
        setFetchingData(false);
      }
    };
    
    fetchSlots();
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
      
      if (!selectedSlot) {
        throw new Error("Please select an investigation slot");
      }
      
      const paymentInWei = web3.utils.toWei(paymentAmount, 'ether');
      
      await contract.methods.bookInvestigationSlot(selectedSlot)
        .send({ 
          from: account,
          value: paymentInWei
        });
      
      setSuccess('Investigation slot booked successfully!');
      
      setSlots(prevSlots => 
        prevSlots.filter(slot => slot.id !== selectedSlot)
      );
      
      setSelectedSlot('');
      setPaymentAmount('0.01');
    } catch (err) {
      console.error("Error booking slot:", err);
      setError(err.message || "An error occurred while booking the investigation slot");
    } finally {
      setLoading(false);
    }
  };
  
  if (fetchingData) {
    return (
      <div className="text-center mt-5">
        <div className="loading-spinner"></div>
        <p className="mt-3">Loading investigation slots...</p>
      </div>
    );
  }
  
  return (
    <div className="mt-4">
      <h2 className="text-center mb-4">Book Investigation Slot</h2>
      
      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}
      
      {slots.length === 0 ? (
        <Alert variant="info">
          No available investigation slots found. Please wait for investigators to create slots.
        </Alert>
      ) : (
        <>
          <Card className="mb-4">
            <Card.Header as="h5">Available Investigation Slots</Card.Header>
            <Card.Body>
              <Table responsive striped bordered hover>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Investigator</th>
                    <th>Scheduled Time</th>
                  </tr>
                </thead>
                <tbody>
                  {slots.map((slot) => (
                    <tr key={slot.id}>
                      <td>{slot.id}</td>
                      <td>{slot.investigatorName} ({slot.investigator.substring(0, 6)}...{slot.investigator.substring(slot.investigator.length - 4)})</td>
                      <td>{slot.time}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
          
          <Card>
            <Card.Header as="h5">Book a Slot</Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Select Investigation Slot</Form.Label>
                  <Form.Select
                    value={selectedSlot}
                    onChange={(e) => setSelectedSlot(e.target.value)}
                    required
                  >
                    <option value="">-- Select a slot --</option>
                    {slots.map((slot) => (
                      <option key={slot.id} value={slot.id}>
                        ID: {slot.id} - Investigator: {slot.investigatorName} - Time: {slot.time}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>Payment Amount (ETH)</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.001"
                    min="0.001"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    required
                  />
                  <Form.Text className="text-muted">
                    This amount will be transferred to the investigator's account.
                  </Form.Text>
                </Form.Group>
                
                <div className="d-grid gap-2">
                  <Button variant="primary" type="submit" disabled={loading || !account || !selectedSlot}>
                    {loading ? (
                      <>
                        <span className="loading-spinner me-2"></span>
                        Booking...
                      </>
                    ) : "Book Slot"}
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

export default BookInvestigationSlot;
