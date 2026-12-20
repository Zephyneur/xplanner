const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const folderPath = path.join(__dirname, "storage", "activityList");
fs.mkdirSync(folderPath, { recursive: true });

function filePath(id) {
  return path.join(folderPath, `${id}.json`);
}

function create(activity) {
  activity.id = crypto.randomBytes(16).toString("hex");
  fs.writeFileSync(filePath(activity.id), JSON.stringify(activity));
  return activity;
}

function get(id) {
  if (!fs.existsSync(filePath(id))) return null;
  return JSON.parse(fs.readFileSync(filePath(id), "utf8"));
}

function update(activity) {
  const currentActivity = get(activity.id);
  if (!currentActivity) return null;
  const newActivity = { ...currentActivity, ...activity };
  fs.writeFileSync(filePath(activity.id), JSON.stringify(newActivity));
  return newActivity;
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
    .filter((activity) => !filter.dateFrom || activity.date >= filter.dateFrom)
    .filter((activity) => !filter.dateTo || activity.date <= filter.dateTo)
    .filter((activity) => !filter.state || activity.state === filter.state)
    .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));
}

module.exports = { create, get, update, remove, list };