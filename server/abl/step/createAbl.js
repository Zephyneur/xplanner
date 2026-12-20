const ablHelper = require("../../helpers/abl-helper.js");
const activityDao = require("../../dao/activity-dao.js");
const stepDao = require("../../dao/step-dao.js");

const COMMAND = "step/create";

const validate = ablHelper.compileDtoInType({
  type: "object",
  properties: {
    activityId: ablHelper.idType,
    name: ablHelper.nameType,
  },
  required: ["activityId", "name"],
});

function CreateAbl(req, res) {
  try {
    const { valid, dtoIn, uuAppErrorMap } = ablHelper.validateDtoIn(COMMAND, req.body, validate);
    if (!valid) return res.status(400).json({ uuAppErrorMap });

    const activity = activityDao.get(dtoIn.activityId);
    if (!activity) {
      return ablHelper.sendError(res, 400, COMMAND, "activityDoesNotExist", "Activity does not exist.", { activityId: dtoIn.activityId }, uuAppErrorMap);
    }

    if (activity.state === "done") {
      return ablHelper.sendError(res, 400, COMMAND, "activityIsDone", "Activity is done and its steps cannot be changed.", { activityId: activity.id }, uuAppErrorMap);
    }

    const step = stepDao.create({
      activityId: activity.id,
      name: dtoIn.name.trim(),
      order: stepDao.list({ activityId: activity.id }).length + 1,
      done: false,
      doneAt: null,
    });

    res.json({ ...step, uuAppErrorMap });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

module.exports = CreateAbl;