const orderModel = require('../models/order.model');

const orders = async(req, res)=>{
    try{
        const allOrders = await orderModel.find().populate("user").populate({
            path: "item",
            populate: {
                path: "sellerID"
            }
        }).lean();
        if(!allOrders) return res.status(404).json({success: false, message: "Data not found."});
        return res.status(200).json({
            success: true,
            message: allOrders
        })
    }catch(err){
        console.error(err.message);
        console.log("This error is coming from admin.controllers.js file and from orders routes.");
        return res.status(500).json({
            success: false,
            message: "Internal serever error"
        })

    }
}

module.exports = {orders};