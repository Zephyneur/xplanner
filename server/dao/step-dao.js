const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const folderPath = path.join(__dirname, "storage", "stepList");
fs.mkdirSync(folderPath, { recursive: true });

function filePath(id) {
  return path.join(folderPath, `${id}.json`);
}

function create(step) {
  step.id = crypto.randomBytes(16).toString("hex");
  fs.writeFileSync(filePath(step.id), JSON.stringify(step));
  return step;
}

function get(id) {
  if (!fs.existsSync(filePath(id))) return null;
  return JSON.parse(fs.readFileSync(filePath(id), "utf8"));
}

function update(step) {
  const currentStep = get(step.id);
  if (!currentStep) return null;
  const newStep = { ...currentStep, ...step };
  fs.writeFileSync(filePath(step.id), JSON.stringify(newStep));
  return newStep;
}

function remove(id) {
  if (fs.existsSync(filePath(id))) fs.unlinkSync(filePath(id));
  return {};
}

function list(filter = {}) {
  return fs
    .readdirSync(folderPath)
    .filter((file) => file.endsWith(".json"))
    .map((file) => JSON.parse(fs.readFileSync(path.join(folderPath, file), "utf8")))
    .filter((step) => !filter.activityId || step.activityId === filter.activityId)
    .sort((a, b) => a.activityId.localeCompare(b.activityId) || a.order - b.order);
}

module.exports = { create, get, update, remove, list };