const ablHelper = require("../../helpers/abl-helper.js");
const stepDao = require("../../dao/step-dao.js");

const COMMAND = "step/list";

const validate = ablHelper.compileDtoInType({
  type: "object",
  properties: {
    activityId: ablHelper.idType,
  },
});

function ListAbl(req, res) {
  try {
    const { valid, dtoIn, uuAppErrorMap } = ablHelper.validateDtoIn(COMMAND, req.query, validate);
    if (!valid) return res.status(400).json({ uuAppErrorMap });

    const itemList = stepDao.list(dtoIn);

    res.json({ itemList, uuAppErrorMap });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

module.exports = ListAbl;