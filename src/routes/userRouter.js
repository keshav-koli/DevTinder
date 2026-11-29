const express = require('express');
const { loginAuth } = require('../middleware/auth');
const ConnectionRequest = require('../model/connectionRequest');
const userRouter = express.Router();

const ExtraData = 'firstName lastName email phoneNumber';
userRouter.get('/user/requests/received', loginAuth, async (req, res) => {
    try {
        const loggedInUser = req.user;
        const userInterestedData = await ConnectionRequest.find({
            toUserId: loggedInUser._id, status: 'interested'
        }).populate("fromUserId", ExtraData)
        if (!userInterestedData) return res.status(200).send('No request found');
        const data = userInterestedData.map(item => item.fromUserId);
        res.json({
            message: 'Data fetched Successfully',
            data
        })

    } catch (error) {
        res.status(500).send(error.message);
    }
})

userRouter.get('/user/connections/received', loginAuth, async (req, res) => {
    try {
        const loggedInUser = req.user;

        const userInterestedData = await ConnectionRequest.find({
            $or: [
                { toUserId: loggedInUser._id, status: 'accepted' }, { fromUserId: loggedInUser._id, status: 'accepted' }
            ]
        }).populate('fromUserId', ExtraData).populate('toUserId', ExtraData);

        if (!userInterestedData) return res.status(200).send('No request found');

        const data = userInterestedData.map(item => {
            if (item.fromUserId._id.equals(loggedInUser._id)) {
                return item.toUserId;
            } else {
                return item.fromUserId;
            }
        })
        res.send({
            message: 'Data fetched Successfully',
            data
        })

    } catch (error) {
        res.status(500).send(error.message);
    }
})

module.exports = userRouter