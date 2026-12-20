const Ajv = require("ajv");
const addFormats = require("ajv-formats").default;

const ajv = new Ajv({ allErrors: true });
addFormats(ajv);

const idType = { type: "string", pattern: "^[0-9a-f]{32}$" };
const nameType = { type: "string", minLength: 1, maxLength: 100, pattern: "\\S" };
const dateType = { type: "string", format: "date" };
const startTimeType = { type: "string", pattern: "^([01][0-9]|2[0-3]):[0-5][0-9]$" };
const durationMinutesType = { type: "integer", minimum: 1, maximum: 1440 };
const difficultyType = { type: "string", enum: ["easy", "medium", "hard"] };
const stateType = { type: "string", enum: ["planned", "done"] };

function compileDtoInType(dtoInType) {
  return ajv.compile(dtoInType);
}

function errorCode(command, code) {
  return `xplanner/${command}/${code}`;
}

function validateDtoIn(command, dtoIn, validate) {
  const uuAppErrorMap = {};
  const validDtoIn = {};
  const unsupportedKeyList = [];

  for (const [key, value] of Object.entries(dtoIn || {})) {
    if (validate.schema.properties[key]) validDtoIn[key] = value;
    else unsupportedKeyList.push(key);
  }
  if (unsupportedKeyList.length) {
    uuAppErrorMap[errorCode(command, "unsupportedKeys")] = {
      type: "warning",
      message: "DtoIn contains unsupported keys.",
      paramMap: { unsupportedKeyList },
    };
  }

  if (!validate(validDtoIn)) {
    const paramMap = { invalidTypeKeyMap: {}, invalidValueKeyMap: {}, missingKeyMap: {} };
    for (const error of validate.errors) {
      const key = "$" + error.instancePath.replace(/\//g, ".");
      if (error.keyword === "required") paramMap.missingKeyMap[`$.${error.params.missingProperty}`] = "Key is required.";
      else if (error.keyword === "type") paramMap.invalidTypeKeyMap[key] = error.message;
      else paramMap.invalidValueKeyMap[key] = error.message;
    }
    uuAppErrorMap[errorCode(command, "invalidDtoIn")] = { type: "error", message: "DtoIn is not valid.", paramMap };
    return { valid: false, dtoIn: validDtoIn, uuAppErrorMap };
  }

  return { valid: true, dtoIn: validDtoIn, uuAppErrorMap };
}

function sendError(res, status, command, code, message, paramMap, uuAppErrorMap) {
  uuAppErrorMap[errorCode(command, code)] = { type: "error", message, paramMap };
  res.status(status).json({ uuAppErrorMap });
}

function getToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

module.exports = {
  idType,
  nameType,
  dateType,
  startTimeType,
  durationMinutesType,
  difficultyType,
  stateType,
  compileDtoInType,
  validateDtoIn,
  sendError,
  getToday,
};