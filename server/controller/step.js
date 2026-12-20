const express = require("express");
const router = express.Router();

const CreateAbl = require("../abl/step/createAbl");
const GetAbl = require("../abl/step/getAbl");
const ListAbl = require("../abl/step/listAbl");
const UpdateAbl = require("../abl/step/updateAbl");
const DeleteAbl = require("../abl/step/deleteAbl");

router.post("/create", CreateAbl);
router.get("/get", GetAbl);
router.get("/list", ListAbl);
router.post("/update", UpdateAbl);
router.post("/delete", DeleteAbl);

module.exports = router;