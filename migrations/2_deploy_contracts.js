const MissingPersons = artifacts.require("MissingPersons");

module.exports = function(deployer) {
  deployer.deploy(MissingPersons);
};
