const ablHelper = require("../../helpers/abl-helper.js");
const activityDao = require("../../dao/activity-dao.js");
const stepDao = require("../../dao/step-dao.js");

const COMMAND = "step/delete";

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

    const step = stepDao.get(dtoIn.id);
    if (!step) {
      return ablHelper.sendError(res, 404, COMMAND, "stepDoesNotExist", "Step does not exist.", { id: dtoIn.id }, uuAppErrorMap);
    }

    const activity = activityDao.get(step.activityId);
    if (activity.state === "done") {
      return ablHelper.sendError(res, 400, COMMAND, "activityIsDone", "Activity is done and its steps cannot be changed.", { activityId: activity.id }, uuAppErrorMap);
    }

    stepDao.remove(step.id);
    stepDao.list({ activityId: activity.id }).forEach((item, index) => {
      if (item.order !== index + 1) stepDao.update({ id: item.id, order: index + 1 });
    });

    res.json({ uuAppErrorMap });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

module.exports = DeleteAbl;