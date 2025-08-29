const express = require("express");
const connectionRouter = express.Router();
const { userAuth } = require("../middlewares/auth");
const ConnectionRequest = require("../models/connectionRequest");
const User = require("../models/user");

// Get all pending connection requests received
connectionRouter.get("/connection/requests/received", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;

    const connectionRequests = await ConnectionRequest.find({
      toUserId: loggedInUser._id,
      status: "interested"
    }).populate("fromUserId", "firstName lastName emailId age gender about");

    res.json({
      message: "Connection requests retrieved successfully",
      data: connectionRequests
    });
    
  } catch (err) {
    res.status(400).send("ERROR: " + err.message);
  }
});

// Get all pending connection requests sent
connectionRouter.get("/connection/requests/sent", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;

    const connectionRequests = await ConnectionRequest.find({
      fromUserId: loggedInUser._id,
      status: "interested"
    }).populate("toUserId", "firstName lastName emailId age gender about");

    res.json({
      message: "Sent connection requests retrieved successfully",
      data: connectionRequests
    });
    
  } catch (err) {
    res.status(400).send("ERROR: " + err.message);
  }
});

// Get all connections (accepted friends)
connectionRouter.get("/connection/friends", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const connections = await ConnectionRequest.find({
      $or: [
        { fromUserId: loggedInUser._id, status: "accepted" },
        { toUserId: loggedInUser._id, status: "accepted" }
      ]
    })
    .populate("fromUserId", "firstName lastName emailId age gender about")
    .populate("toUserId", "firstName lastName emailId age gender about")
    .skip(skip)
    .limit(limit);

    // Extract friend data
    const friends = connections.map(connection => {
      if (connection.fromUserId._id.equals(loggedInUser._id)) {
        return {
          connectionId: connection._id,
          friend: connection.toUserId,
          connectedAt: connection.updatedAt
        };
      } else {
        return {
          connectionId: connection._id,
          friend: connection.fromUserId,
          connectedAt: connection.updatedAt
        };
      }
    });

    const totalConnections = await ConnectionRequest.countDocuments({
      $or: [
        { fromUserId: loggedInUser._id, status: "accepted" },
        { toUserId: loggedInUser._id, status: "accepted" }
      ]
    });

    res.json({
      message: "Friends list retrieved successfully",
      data: friends,
      pagination: {
        page,
        limit,
        total: totalConnections,
        pages: Math.ceil(totalConnections / limit)
      }
    });
    
  } catch (err) {
    res.status(400).send("ERROR: " + err.message);
  }
});

// Remove a friend (delete connection)
connectionRouter.delete("/connection/remove/:friendId", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;
    const friendId = req.params.friendId;

    const connection = await ConnectionRequest.findOne({
      $or: [
        { fromUserId: loggedInUser._id, toUserId: friendId, status: "accepted" },
        { fromUserId: friendId, toUserId: loggedInUser._id, status: "accepted" }
      ]
    });

    if (!connection) {
      return res.status(404).json({ message: "Connection not found" });
    }

    await ConnectionRequest.findByIdAndDelete(connection._id);

    res.json({ message: "Friend removed successfully" });
    
  } catch (err) {
    res.status(400).send("ERROR: " + err.message);
  }
});

// Get connection statistics
connectionRouter.get("/connection/stats", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;

    const stats = await ConnectionRequest.aggregate([
      {
        $match: {
          $or: [
            { fromUserId: loggedInUser._id },
            { toUserId: loggedInUser._id }
          ]
        }
      },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      }
    ]);

    const pendingReceived = await ConnectionRequest.countDocuments({
      toUserId: loggedInUser._id,
      status: "interested"
    });

    const pendingSent = await ConnectionRequest.countDocuments({
      fromUserId: loggedInUser._id,
      status: "interested"
    });

    const statsObject = stats.reduce((acc, stat) => {
      acc[stat._id] = stat.count;
      return acc;
    }, {});

    res.json({
      message: "Connection statistics retrieved successfully",
      data: {
        totalFriends: statsObject.accepted || 0,
        pendingReceived,
        pendingSent,
        rejected: statsObject.rejected || 0,
        ignored: statsObject.ignored || 0
      }
    });
    
  } catch (err) {
    res.status(400).send("ERROR: " + err.message);
  }
});

// Block a user (change status to ignored)
connectionRouter.patch("/connection/block/:userId", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;
    const userId = req.params.userId;

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Find existing connection request
    const connectionRequest = await ConnectionRequest.findOne({
      $or: [
        { fromUserId: loggedInUser._id, toUserId: userId },
        { fromUserId: userId, toUserId: loggedInUser._id }
      ]
    });

    if (connectionRequest) {
      connectionRequest.status = "ignored";
      await connectionRequest.save();
      res.json({ message: "User blocked successfully" });
    } else {
      // Create a new ignored connection request
      const newConnectionRequest = new ConnectionRequest({
        fromUserId: loggedInUser._id,
        toUserId: userId,
        status: "ignored"
      });
      await newConnectionRequest.save();
      res.json({ message: "User blocked successfully" });
    }
    
  } catch (err) {
    res.status(400).send("ERROR: " + err.message);
  }
});

module.exports = connectionRouter;