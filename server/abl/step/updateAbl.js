const ablHelper = require("../../helpers/abl-helper.js");
const activityDao = require("../../dao/activity-dao.js");
const stepDao = require("../../dao/step-dao.js");

const COMMAND = "step/update";

const validate = ablHelper.compileDtoInType({
  type: "object",
  properties: {
    id: ablHelper.idType,
    name: ablHelper.nameType,
    done: { type: "boolean" },
  },
  required: ["id"],
});

function UpdateAbl(req, res) {
  try {
    const { valid, dtoIn, uuAppErrorMap } = ablHelper.validateDtoIn(COMMAND, req.body, validate);
    if (!valid) return res.status(400).json({ uuAppErrorMap });

    const step = stepDao.get(dtoIn.id);
    if (!step) {
      return ablHelper.sendError(res, 404, COMMAND, "stepDoesNotExist", "Step does not exist.", { id: dtoIn.id }, uuAppErrorMap);
    }

    let activity = activityDao.get(step.activityId);
    if (activity.state === "done") {
      return ablHelper.sendError(res, 400, COMMAND, "activityIsDone", "Activity is done and its steps cannot be changed.", { activityId: activity.id }, uuAppErrorMap);
    }

    if (dtoIn.name) dtoIn.name = dtoIn.name.trim();
    if (dtoIn.done !== undefined && dtoIn.done !== step.done) {
      dtoIn.doneAt = dtoIn.done ? new Date().toISOString() : null;
    }
    const updatedStep = stepDao.update(dtoIn);

    const stepList = stepDao.list({ activityId: activity.id });
    if (stepList.every((item) => item.done)) {
      activity = activityDao.update({ id: activity.id, state: "done", completedAt: new Date().toISOString() });
    }

    res.json({ ...updatedStep, activity, uuAppErrorMap });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

module.exports = UpdateAbl;