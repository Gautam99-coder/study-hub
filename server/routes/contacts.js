const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { submitMessage, getMessages, toggleResolved, deleteMessage } = require("../controllers/contactController");

router.post("/", submitMessage);
router.get("/", auth, getMessages);
router.put("/:id/resolve", auth, toggleResolved);
router.delete("/:id", auth, deleteMessage);

module.exports = router;
