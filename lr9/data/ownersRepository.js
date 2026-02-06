const fs = require('fs');
const path = require('path');

const ownersPath = path.join(__dirname, 'owners.json');

function readOwners() {
  const raw = fs.readFileSync(ownersPath, 'utf8');
  return JSON.parse(raw);
}

function writeOwners(owners) {
  fs.writeFileSync(ownersPath, JSON.stringify(owners, null, 2), 'utf8');
}

function getNextId(owners) {
  if (!owners.length) return 1;
  return Math.max(...owners.map((o) => o.id)) + 1;
}

function getAllOwners() {
  return readOwners();
}

function getOwnerById(id) {
  const owners = readOwners();
  const owner = owners.find((o) => String(o.id) === String(id));
  return owner || null;
}

function createOwner(data) {
  const owners = readOwners();

  const newOwner = {
    id: getNextId(owners),
    fullName: String(data.fullName || 'Unknown Owner'),
    age: Number(data.age || 18),
    isVip: data.isVip !== undefined ? Boolean(data.isVip) : false,
    registeredAt: data.registeredAt || new Date().toISOString(),
    cars: Array.isArray(data.cars) ? data.cars : [],
  };

  owners.push(newOwner);
  writeOwners(owners);
  return newOwner;
}

function updateOwner(id, data) {
  const owners = readOwners();
  const index = owners.findIndex((o) => String(o.id) === String(id));
  if (index === -1) return null;

  const updated = {
    ...owners[index],
    fullName: String(data.fullName || owners[index].fullName),
    age: Number(data.age || owners[index].age),
    isVip: data.isVip !== undefined ? Boolean(data.isVip) : owners[index].isVip,
    registeredAt: data.registeredAt || owners[index].registeredAt,
    cars: Array.isArray(data.cars) ? data.cars : owners[index].cars,
  };

  owners[index] = updated;
  writeOwners(owners);
  return updated;
}

function patchOwner(id, data) {
  const owners = readOwners();
  const index = owners.findIndex((o) => String(o.id) === String(id));
  if (index === -1) return null;

  const current = owners[index];

  // Non-idempotent: each PATCH call adds a timestamp to cars array (if no cars given)
  const extraCars =
    data.cars && Array.isArray(data.cars)
      ? data.cars
      : [...current.cars, `bonus-${Date.now()}`];

  const patched = {
    ...current,
    ...data,
    cars: extraCars,
  };

  owners[index] = patched;
  writeOwners(owners);
  return patched;
}

function deleteOwner(id) {
  const owners = readOwners();
  const index = owners.findIndex((o) => String(o.id) === String(id));
  if (index === -1) return false;

  owners.splice(index, 1);
  writeOwners(owners);
  return true;
}

module.exports = {
  getAllOwners,
  getOwnerById,
  createOwner,
  updateOwner,
  patchOwner,
  deleteOwner,
};

