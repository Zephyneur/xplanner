const ablHelper = require("../../helpers/abl-helper.js");
const activityDao = require("../../dao/activity-dao.js");

const COMMAND = "activity/list";

const validate = ablHelper.compileDtoInType({
  type: "object",
  properties: {
    dateFrom: ablHelper.dateType,
    dateTo: ablHelper.dateType,
    state: ablHelper.stateType,
  },
});

function ListAbl(req, res) {
  try {
    const { valid, dtoIn, uuAppErrorMap } = ablHelper.validateDtoIn(COMMAND, req.query, validate);
    if (!valid) return res.status(400).json({ uuAppErrorMap });

    if (dtoIn.dateFrom && dtoIn.dateTo && dtoIn.dateFrom > dtoIn.dateTo) {
      return ablHelper.sendError(res, 400, COMMAND, "invalidDateRange", "DateFrom must not be after dateTo.", { dateFrom: dtoIn.dateFrom, dateTo: dtoIn.dateTo }, uuAppErrorMap);
    }

    const itemList = activityDao.list(dtoIn);

    res.json({ itemList, uuAppErrorMap });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

module.exports = ListAbl;