const express = require("express");
const router = express.Router();
const {
    createTask,
    getMyTasks,
    getAssignedByMe,
    updateTaskStatus,
    deleteTask,
} = require("../controllers/taskController");
const { protect } = require("../middleware/authMiddleware");

// All task routes are protected by JWT authentication
router.post("/", protect, createTask);
router.get("/my", protect, getMyTasks);
router.get("/assigned", protect, getAssignedByMe);
router.put("/:id/status", protect, updateTaskStatus);
router.delete("/:id", protect, deleteTask);

module.exports = router;
