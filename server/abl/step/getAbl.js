const ablHelper = require("../../helpers/abl-helper.js");
const stepDao = require("../../dao/step-dao.js");

const COMMAND = "step/get";

const validate = ablHelper.compileDtoInType({
  type: "object",
  properties: {
    id: ablHelper.idType,
  },
  required: ["id"],
});

function GetAbl(req, res) {
  try {
    const { valid, dtoIn, uuAppErrorMap } = ablHelper.validateDtoIn(COMMAND, req.query, validate);
    if (!valid) return res.status(400).json({ uuAppErrorMap });

    const step = stepDao.get(dtoIn.id);
    if (!step) {
      return ablHelper.sendError(res, 404, COMMAND, "stepDoesNotExist", "Step does not exist.", { id: dtoIn.id }, uuAppErrorMap);
    }

    res.json({ ...step, uuAppErrorMap });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

module.exports = GetAbl;