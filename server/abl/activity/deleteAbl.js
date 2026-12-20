const ablHelper = require("../../helpers/abl-helper.js");
const activityDao = require("../../dao/activity-dao.js");
const stepDao = require("../../dao/step-dao.js");

const COMMAND = "activity/delete";

const validate = ablHelper.compileDtoInType({
  type: "object",
  properties: {
    id: ablHelper.idType,
  },
  required: ["id"],
});

function DeleteAbl(req, res) {
  try {
    const { valid, dtoIn, uuAppErrorMap } = ablHelper.validateDtoIn(COMMAND, req.body, validate);
    if (!valid) return res.status(400).json({ uuAppErrorMap });

    const activity = activityDao.get(dtoIn.id);
    if (!activity) {
      return ablHelper.sendError(res, 404, COMMAND, "activityDoesNotExist", "Activity does not exist.", { id: dtoIn.id }, uuAppErrorMap);
    }

    stepDao.list({ activityId: activity.id }).forEach((step) => stepDao.remove(step.id));
    activityDao.remove(activity.id);

    res.json({ uuAppErrorMap });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

module.exports = DeleteAbl;