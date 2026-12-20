const ablHelper = require("../../helpers/abl-helper.js");
const activityDao = require("../../dao/activity-dao.js");
const stepDao = require("../../dao/step-dao.js");

const COMMAND = "activity/update";

const validate = ablHelper.compileDtoInType({
  type: "object",
  properties: {
    id: ablHelper.idType,
    name: ablHelper.nameType,
    date: ablHelper.dateType,
    startTime: ablHelper.startTimeType,
    durationMinutes: ablHelper.durationMinutesType,
    difficulty: ablHelper.difficultyType,
    state: ablHelper.stateType,
  },
  required: ["id"],
});

function UpdateAbl(req, res) {
  try {
    const { valid, dtoIn, uuAppErrorMap } = ablHelper.validateDtoIn(COMMAND, req.body, validate);
    if (!valid) return res.status(400).json({ uuAppErrorMap });

    const activity = activityDao.get(dtoIn.id);
    if (!activity) {
      return ablHelper.sendError(res, 404, COMMAND, "activityDoesNotExist", "Activity does not exist.", { id: dtoIn.id }, uuAppErrorMap);
    }

    if (activity.state === "done") {
      return ablHelper.sendError(res, 400, COMMAND, "activityIsDone", "Activity is done and cannot be changed.", { id: activity.id }, uuAppErrorMap);
    }

    if (dtoIn.date && dtoIn.date < ablHelper.getToday()) {
      return ablHelper.sendError(res, 400, COMMAND, "invalidDate", "Date must be today or a later day.", { date: dtoIn.date }, uuAppErrorMap);
    }

    if (dtoIn.state === "done") {
      const stepList = stepDao.list({ activityId: activity.id });
      if (stepList.some((step) => !step.done)) {
        return ablHelper.sendError(res, 400, COMMAND, "activityHasUndoneSteps", "Activity has steps that are not done.", { id: activity.id }, uuAppErrorMap);
      }
      dtoIn.completedAt = new Date().toISOString();
    }

    if (dtoIn.name) dtoIn.name = dtoIn.name.trim();
    const updatedActivity = activityDao.update(dtoIn);

    res.json({ ...updatedActivity, uuAppErrorMap });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

module.exports = UpdateAbl;