const ablHelper = require("../../helpers/abl-helper.js");
const activityDao = require("../../dao/activity-dao.js");

const COMMAND = "activity/create";

const validate = ablHelper.compileDtoInType({
  type: "object",
  properties: {
    name: ablHelper.nameType,
    date: ablHelper.dateType,
    startTime: ablHelper.startTimeType,
    durationMinutes: ablHelper.durationMinutesType,
    difficulty: ablHelper.difficultyType,
  },
  required: ["name", "date", "startTime", "durationMinutes", "difficulty"],
});

function CreateAbl(req, res) {
  try {
    const { valid, dtoIn, uuAppErrorMap } = ablHelper.validateDtoIn(COMMAND, req.body, validate);
    if (!valid) return res.status(400).json({ uuAppErrorMap });

    if (dtoIn.date < ablHelper.getToday()) {
      return ablHelper.sendError(res, 400, COMMAND, "invalidDate", "Date must be today or a later day.", { date: dtoIn.date }, uuAppErrorMap);
    }

    const activity = activityDao.create({
      ...dtoIn,
      name: dtoIn.name.trim(),
      state: "planned",
      completedAt: null,
    });

    res.json({ ...activity, uuAppErrorMap });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

module.exports = CreateAbl;