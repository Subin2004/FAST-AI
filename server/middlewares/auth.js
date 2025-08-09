

// Middleware to check if the userID and has Premiumplan

import { clerkClient } from "@clerk/express";

export const auth = async (req, res, next) => {
    try {
        const {userId, has} = await req.auth();
        const hasPremiumPlan = await has({plan: 'premium'});

        const user = await clerkClient.users.getUser(userId);

        if(!hasPremiumPlan && user.privateMetadata.free_useage){
             req.free_useage = user.privateMetadata.free_useage
        } else {
            await clerkClient.users.updateUserMetadata(userId, {
                privateMetadata: {
                    free_useage: 0
                }
            })
            req.free_useage = 0;
        }

        req.plan = hasPremiumPlan ? 'premium' : 'free';
        next()
    }catch (error) {
        res.json({ success: false, message: error.message})
    }
}