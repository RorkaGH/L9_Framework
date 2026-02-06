const fs = require('fs');
const path = require('path');

const carsPath = path.join(__dirname, 'cars.json');

function readCars() {
  const raw = fs.readFileSync(carsPath, 'utf8');
  return JSON.parse(raw);
}

function writeCars(cars) {
  fs.writeFileSync(carsPath, JSON.stringify(cars, null, 2), 'utf8');
}

function getNextId(cars) {
  if (!cars.length) return 1;
  return Math.max(...cars.map((c) => c.id)) + 1;
}

function getAllCars() {
  return readCars();
}

function getCarById(id) {
  const cars = readCars();
  const car = cars.find((c) => String(c.id) === String(id));
  return car || null;
}

function createCar(data) {
  const cars = readCars();
  const newCar = {
    id: getNextId(cars),
    brand: String(data.brand || 'Unknown'),
    model: String(data.model || 'Unknown'),
    year: Number(data.year || 2000),
    price: Number(data.price || 0),
    isAvailable: data.isAvailable !== undefined ? Boolean(data.isAvailable) : true,
    createdAt: data.createdAt || new Date().toISOString(),
    features: Array.isArray(data.features) ? data.features : [],
  };

  cars.push(newCar);
  writeCars(cars);
  return newCar;
}

function updateCar(id, data) {
  const cars = readCars();
  const index = cars.findIndex((c) => String(c.id) === String(id));
  if (index === -1) return null;

  const updated = {
    ...cars[index],
    brand: String(data.brand || cars[index].brand),
    model: String(data.model || cars[index].model),
    year: Number(data.year || cars[index].year),
    price: Number(data.price || cars[index].price),
    isAvailable:
      data.isAvailable !== undefined ? Boolean(data.isAvailable) : cars[index].isAvailable,
    createdAt: data.createdAt || cars[index].createdAt,
    features: Array.isArray(data.features) ? data.features : cars[index].features,
  };

  cars[index] = updated;
  writeCars(cars);
  return updated;
}

function patchCar(id, data) {
  const cars = readCars();
  const index = cars.findIndex((c) => String(c.id) === String(id));
  if (index === -1) return null;

  const current = cars[index];

  // Non-idempotent behavior: every PATCH toggles isAvailable
  const patched = {
    ...current,
    ...data,
    isAvailable: !current.isAvailable,
  };

  cars[index] = patched;
  writeCars(cars);
  return patched;
}

function deleteCar(id) {
  const cars = readCars();
  const index = cars.findIndex((c) => String(c.id) === String(id));
  if (index === -1) return false;

  cars.splice(index, 1);
  writeCars(cars);
  return true;
}

module.exports = {
  getAllCars,
  getCarById,
  createCar,
  updateCar,
  patchCar,
  deleteCar,
};

