const Task = require("../models/Task");
const User = require("../models/user");

// @desc    Create a task and assign it to a user by email
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res) => {
    try {
        const { title, description, assigneeEmail, deadline, priority } = req.body;

        if (!title || !description || !assigneeEmail || !deadline) {
            return res.status(400).json({
                message: "Please provide title, description, assignee email, and deadline",
            });
        }

        // Find the assignee by email
        const assignee = await User.findOne({ email: assigneeEmail.toLowerCase() });
        if (!assignee) {
            return res.status(404).json({
                message: "No registered user found with that email address",
            });
        }

        const task = await Task.create({
            title,
            description,
            assignedTo: assignee._id,
            assignedBy: req.user._id,
            deadline: new Date(deadline),
            priority: priority || "medium",
        });

        // Populate and return the created task
        const populatedTask = await Task.findById(task._id)
            .populate("assignedTo", "name email")
            .populate("assignedBy", "name email");

        res.status(201).json(populatedTask);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get tasks assigned TO the logged-in user
// @route   GET /api/tasks/my
// @access  Private
const getMyTasks = async (req, res) => {
    try {
        const tasks = await Task.find({ assignedTo: req.user._id })
            .populate("assignedBy", "name email")
            .populate("assignedTo", "name email")
            .sort({ deadline: 1 });

        res.status(200).json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get tasks assigned BY the logged-in user (to others)
// @route   GET /api/tasks/assigned
// @access  Private
const getAssignedByMe = async (req, res) => {
    try {
        const tasks = await Task.find({ assignedBy: req.user._id })
            .populate("assignedTo", "name email")
            .populate("assignedBy", "name email")
            .sort({ deadline: 1 });

        res.status(200).json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update task status (only the assignee can update)
// @route   PUT /api/tasks/:id/status
// @access  Private
const updateTaskStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!status || !["pending", "in-progress", "completed"].includes(status)) {
            return res.status(400).json({
                message: "Please provide a valid status: pending, in-progress, or completed",
            });
        }

        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        // Only the assigned user can update status
        if (task.assignedTo.toString() !== req.user._id.toString()) {
            return res.status(401).json({
                message: "Not authorized — only the assigned user can update task status",
            });
        }

        task.status = status;
        await task.save();

        const updatedTask = await Task.findById(task._id)
            .populate("assignedTo", "name email")
            .populate("assignedBy", "name email");

        res.status(200).json(updatedTask);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a task (only the assigner can delete)
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        // Only the user who assigned the task can delete it
        if (task.assignedBy.toString() !== req.user._id.toString()) {
            return res.status(401).json({
                message: "Not authorized — only the task assigner can delete this task",
            });
        }

        await task.deleteOne();
        res.status(200).json({ message: "Task deleted successfully", id: req.params.id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createTask,
    getMyTasks,
    getAssignedByMe,
    updateTaskStatus,
    deleteTask,
};
