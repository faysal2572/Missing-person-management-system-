// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract MissingPersons {
    enum UrgencyLevel { Low, Medium, High }
    
    enum Status { Missing, Found }
    
    enum UserRole { None, Admin, Reporter, Investigator }
    
    struct User {
        address userAddress;
        UserRole role;
        string name;
        bool isRegistered;
        uint256 metamaskBalance;
    }
    
    struct MissingPerson {
        uint256 id;
        string name;
        uint256 age;
        string description;
        string lastSeenLocation;
        uint256 reportedTime;
        address reportedBy;
        address assignedInvestigator;
        UrgencyLevel urgencyLevel;
        Status status;
        bool isAssigned;
    }
    
    struct InvestigationSlot {
        uint256 id;
        address investigator;
        uint256 time;
        bool isBooked;
        address bookedBy;
    }
    
    address public owner;
    
    mapping(address => User) public users;
    mapping(uint256 => MissingPerson) public missingPersons;
    mapping(uint256 => InvestigationSlot) public investigationSlots;
    
    uint256[] public missingPersonIds;
    uint256[] public slotIds;
    
    uint256 public missingPersonCount = 0;
    uint256 public slotCount = 0;
    
    event UserRegistered(address indexed userAddress, UserRole role);
    event MissingPersonAdded(uint256 indexed id, string name, UrgencyLevel urgencyLevel);
    event MissingPersonUpdated(uint256 indexed id, Status status);
    event InvestigatorAssigned(uint256 indexed missingPersonId, address indexed investigator);
    event SlotBooked(uint256 indexed slotId, address indexed investigator, address indexed bookedBy);
    event PaymentProcessed(address from, address to, uint256 amount);
    
    constructor() {
        owner = msg.sender;
        users[msg.sender] = User(msg.sender, UserRole.Admin, "Contract Owner", true, 0);
        emit UserRegistered(msg.sender, UserRole.Admin);
    }
    
    modifier onlyAdmin() {
        require(users[msg.sender].role == UserRole.Admin, "Only admin can perform this action");
        _;
    }
    
    modifier onlyReporter() {
        require(users[msg.sender].role == UserRole.Reporter, "Only reporter can perform this action");
        _;
    }
    
    modifier onlyInvestigator() {
        require(users[msg.sender].role == UserRole.Investigator, "Only investigator can perform this action");
        _;
    }
    
    modifier onlyRegistered() {
        require(users[msg.sender].isRegistered, "User is not registered");
        _;
    }
    
    
    function registerUser(address _userAddress, UserRole _role, string memory _name) public {
        require(_role != UserRole.None, "Invalid role");
        require(!users[_userAddress].isRegistered, "User already registered");
        
        users[_userAddress] = User(_userAddress, _role, _name, true, 0);
        emit UserRegistered(_userAddress, _role);
    }
    
    function addMissingPerson(
        string memory _name,
        uint256 _age,
        string memory _description,
        string memory _lastSeenLocation
    ) public onlyReporter onlyRegistered {
        missingPersonCount++;
        
        UrgencyLevel urgency;
        if (_age < 18) {
            urgency = UrgencyLevel.High;
        } else if (_age > 50) {
            urgency = UrgencyLevel.Medium;
        } else {
            urgency = UrgencyLevel.Low;
        }
        
        missingPersons[missingPersonCount] = MissingPerson(
            missingPersonCount,
            _name,
            _age,
            _description,
            _lastSeenLocation,
            block.timestamp,
            msg.sender,
            address(0),
            urgency,
            Status.Missing,
            false
        );
        
        missingPersonIds.push(missingPersonCount);
        emit MissingPersonAdded(missingPersonCount, _name, urgency);
    }
    
    function updateMissingPersonStatus(uint256 _id, Status _status) public onlyAdmin onlyRegistered {
        require(_id > 0 && _id <= missingPersonCount, "Invalid missing person ID");
        require(missingPersons[_id].status != _status, "Status already set");
        
        missingPersons[_id].status = _status;
        emit MissingPersonUpdated(_id, _status);
    }
    
    function assignInvestigator(uint256 _id, address _investigator) public onlyAdmin onlyRegistered {
        require(_id > 0 && _id <= missingPersonCount, "Invalid missing person ID");
        require(users[_investigator].role == UserRole.Investigator, "Address is not an investigator");
        require(!missingPersons[_id].isAssigned, "Case already assigned");
        
        missingPersons[_id].assignedInvestigator = _investigator;
        missingPersons[_id].isAssigned = true;
        emit InvestigatorAssigned(_id, _investigator);
    }
    
    function createInvestigationSlot(uint256 _time) public onlyInvestigator onlyRegistered {
        slotCount++;
        investigationSlots[slotCount] = InvestigationSlot(
            slotCount,
            msg.sender,
            _time,
            false,
            address(0)
        );
        slotIds.push(slotCount);
    }
    
    function bookInvestigationSlot(uint256 _slotId) public payable onlyReporter onlyRegistered {
        require(_slotId > 0 && _slotId <= slotCount, "Invalid slot ID");
        require(!investigationSlots[_slotId].isBooked, "Slot already booked");
        require(msg.value > 0, "Payment required to book a slot");
        
        InvestigationSlot storage slot = investigationSlots[_slotId];
        address investigator = slot.investigator;
        
        payable(investigator).transfer(msg.value);
        
        slot.isBooked = true;
        slot.bookedBy = msg.sender;
        
        emit SlotBooked(_slotId, investigator, msg.sender);
        emit PaymentProcessed(msg.sender, investigator, msg.value);
    }
    
    function getAllMissingPersons() public view returns (uint256[] memory) {
        return missingPersonIds;
    }
    
    function getMissingPersonCount() public view returns (uint256) {
        return missingPersonCount;
    }
    
    function getAllInvestigationSlots() public view returns (uint256[] memory) {
        return slotIds;
    }
    
    function updateMetamaskBalance(address _user, uint256 _balance) public {
        require(msg.sender == _user || users[msg.sender].role == UserRole.Admin, "Not authorized");
        users[_user].metamaskBalance = _balance;
    }
    
    function notifyPersonFound(uint256 _id) public onlyInvestigator onlyRegistered {
        require(_id > 0 && _id <= missingPersonCount, "Invalid missing person ID");
        require(missingPersons[_id].assignedInvestigator == msg.sender, "Not assigned to this case");
        

        emit MissingPersonUpdated(_id, Status.Found);
    }
}
