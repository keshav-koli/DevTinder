const express = require('express');
const { loginAuth } = require('../middleware/auth');
const ConnectionRequest = require('../model/connectionRequest');
const User = require('../model/user');
const userRouter = express.Router();

const onlyNeededInfo = 'firstName lastName email phoneNumber photoUrl about gender';
userRouter.get('/user/requests/received', loginAuth, async (req, res) => {
    try {
        const loggedInUser = req.user;
        const userInterestedData = await ConnectionRequest.find({
            toUserId: loggedInUser._id, status: 'interested'
        }).populate("fromUserId", onlyNeededInfo)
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
        }).populate('fromUserId', onlyNeededInfo).populate('toUserId', onlyNeededInfo);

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


userRouter.get('/user/feed', loginAuth, async (req, res) => {
    try {
        const page =parseInt( req.query.page) || 1;
        let limit =parseInt(req.query.limit) || 10;
        limit = limit > 50 ? 50 : limit;
        let skip = (page - 1) * limit;


        const loggedInUser = req.user;
        const connectionRequestOfUser = await ConnectionRequest.find({
            $or: [
                { fromUserId: loggedInUser._id },
                { toUserId: loggedInUser._id }
            ]
        }).select('fromUserId toUserId status').populate('fromUserId', 'firstName').populate('toUserId', 'firstName')

        const hideUserFromFeed = new Set();
        connectionRequestOfUser.forEach(element => {
            hideUserFromFeed.add(element.fromUserId._id.toString())
            hideUserFromFeed.add(element.toUserId._id.toString())
        });

        const data = await User.find({
            $and: [
                { _id: { $nin: Array.from(hideUserFromFeed) } },
                { _id: { $ne: loggedInUser._id } }
            ]
        }).select(onlyNeededInfo).skip(skip).limit(limit)

        res.json({ message: "Data fetched Successfully", data })

    } catch (err) {
        res.status(500).send(err.message);
    }
})

module.exports = userRouter