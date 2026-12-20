const express = require("express");
const router = express.Router();

const CreateAbl = require("../abl/activity/createAbl");
const GetAbl = require("../abl/activity/getAbl");
const ListAbl = require("../abl/activity/listAbl");
const UpdateAbl = require("../abl/activity/updateAbl");
const DeleteAbl = require("../abl/activity/deleteAbl");

router.post("/create", CreateAbl);
router.get("/get", GetAbl);
router.get("/list", ListAbl);
router.post("/update", UpdateAbl);
router.post("/delete", DeleteAbl);

module.exports = router;