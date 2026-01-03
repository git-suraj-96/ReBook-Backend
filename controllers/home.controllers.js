const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage() });
const cloudinary = require('../config/cloudinary');
const ProductModel = require('../models/product.model');
const userModel = require('../models/user.model');
const jwt = require('jsonwebtoken');
const productModel = require("../models/product.model");
const orderModel = require('../models/order.model');
const mongoose = require("mongoose");

const handleImageUpload = async (req, res) => {
  try {
    const data = req.body;
    const files = req.files;
    const token = data.token;

    // Check Data Or File is Not Null.
    if (!(data && files && token)) {
      return res.json({
        success: false,
        message: "Something is missing."
      })
    };

    const decode = jwt.verify(token, process.env.JWT_SECRET);
    const user = await userModel.findOne({ userEmail: decode.email });

    // It will Store Cloudinary Response
    const cloudinaryResponse = [];

    // It will Uploaded images to cloudinary.
    for (const file of req.files) {
      const cloudResult = await new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream({ folder: 'ReBook' }, (err, result) => {
          if (err) {
            console.error("Cloudinary Error: ", err);
            reject(err);
          } else {
            resolve(result);
          }
        }).end(file.buffer);
      })
      cloudinaryResponse.push(cloudResult);
    };

    // This loop will store all important cloudinary response and book seller data to mongodb database
    const imagesURL = [];
    for (let val of cloudinaryResponse) {
      let obj = {
        public_id: val.public_id,
        url: val.secure_url,
        width: val.width,
        height: val.height,
        format: val.format,
        bytes: val.bytes
      }
      imagesURL.push(obj);
    };

    let createdProduct = await ProductModel.create({
      URL: imagesURL,
      author_name: data.authorName,
      book_title: data.bookTitle,
      book_description: data.bookDesc,
      edition_year: data.bookEdition,
      book_category: data.bookCategory,
      book_condtion: data.bookCondition,
      book_marks: data.bookMarks,
      book_page_count: data.bookPage,
      original_price: data.bookOriginalPrice,
      selling_price: data.bookSellingPrice,
      discount: parseInt(100 - ((parseInt(data.bookSellingPrice) / parseInt(data.bookOriginalPrice)) * 100)),

      full_name: data.fullName,
      mobile_number: data.mobileNumber,
      house_number: data.houseOrFlatNo,
      area: data.streetLandmark,
      pincode: data.pincode,
      city: data.city,
      district: data.district,
      state: data.state,
      country: data.country,
      pickup_time: data.time,

      sellerID: user._id
    });

    user.sellProductId.push(createdProduct._id);
    await user.save();

    return res.status(200).json({
      success: true,
      cloudinaryResponse: cloudinaryResponse,
      message: "Product Uploaded successfully."
    });


  } catch (err) {
    console.error(err.message);
    return res.json({
      success: false,
    })
  }
};

const handleOnAllBooks = async (req, res) => {
  try {
    const allProducts = await productModel.find();
    return res.json({
      success: true,
      data: allProducts
    });

  } catch (err) {
    console.log(err.message);
    return res.json({
      success: false,
      message: "Something went wrong."
    })
  }
};

const handleOnRecentlyProduct = async (req, res) => {
  try {
    const data = await productModel.find().sort({ createdAt: -1 }).limit(4);
    return res.json({
      success: true,
      data: data
    })
  } catch (err) {
    console.log(err.message);
    return res.json({
      success: false,
      message: err.message
    })
  }
};

const handleOnProductDetail = async (req, res) => {
  try {
    const { productId, token } = req.body;
    const decode = jwt.verify(token, process.env.JWT_SECRET);
    let user = await userModel.findOne({ userEmail: decode.email });

    if (!(user.recentlyView.includes(productId))) {
      user.recentlyView.unshift(productId);
      await user.save();
    };

    if (user.recentlyView.length > 20) {
      user.recentlyView.pop();
      await user.save();
    };

    user = await userModel.findOne({ userEmail: decode.email }).populate('recentlyView');
    const recentlyViewProducts = user.recentlyView;

    const product = await productModel.findById(productId);
    const relatedProducts = await productModel.find({
      _id: { $ne: product._id },
      $or: [
        { book_category: product.book_category },
        { author_name: product.author_name }
      ]
    });
    // console.log(relatedProducts)
    return res.json({
      success: true,
      data: product,
      relatedProducts: relatedProducts,
      recentlyViewProducts: recentlyViewProducts
    });
  } catch (err) {
    console.log(err);
    return res.json({
      success: false,
      message: err.message
    })
  }
};

const handelOnAddToCart = async (req, res) => {
  try {
    const { itemId, token } = req.body;
    const decode = jwt.verify(token, process.env.JWT_SECRET);
    const user = await userModel.findOne({ userEmail: decode.email });
    let added = false;
    if (!added) {
      user.cart.unshift(itemId);
      await user.save();
      added = true;
    };

    if (added) {
      return res.json({
        success: true,
        message: "Item, added to cart successfully."
      });
    } else {
      return res.json({
        success: false,
        message: "Somthing Went Wrong"
      })
    }
  } catch (err) {
    console.log(err);
    console.log("This error is coming from HandleCartButton in Home.Controllers file.");
    return res.json({
      success: false,
      message: err.message
    })
  }
};

const getCartValue = async (req, res) => {
  try {
    const { token } = req.body;
    const decode = jwt.verify(token, process.env.JWT_SECRET);
    const user = await userModel.findOne({ userEmail: decode.email });
    return res.json({
      success: true,
      message: user.cart.length
    });

  } catch (err) {
    console.log(err);
    return res.json({
      success: false,
      message: err.message
    })
  }
};

const handeleOnCartPage = async (req, res) => {
  try {
    const { token } = req.body;
    const decode = jwt.verify(token, process.env.JWT_SECRET);
    const user = await userModel.findOne({ userEmail: decode.email }).populate('cart');
    const cartItems = user.cart;
    let Subtotal = 0;
    let total = 0;
    for (let val of cartItems) {
      Subtotal += Number(val.selling_price);
    }
    total = (Subtotal + 60).toLocaleString('en-IN');
    return res.json({
      success: true,
      message: cartItems,
      Subtotal: Subtotal.toLocaleString('en-IN'),
      total: total
    })
  } catch (err) {
    console.error(err);
    console.log(err.message);
    console.log("This error is coming from Home.Controller.js file and from handleOnCartpage.");
    return res.json({
      success: false,
      message: err.message
    })
  }
};

const handleRemovebtn = async (req, res) => {
  try {
    const { id, token } = req.body;
    const decode = jwt.verify(token, process.env.JWT_SECRET);
    let user = await userModel.findOne({ userEmail: decode.email }).populate('cart');
    let index = user.cart.indexOf(id);
    user.cart.splice(index, 1);
    await user.save();

    let Subtotal = 0;
    let total = 0;

    for (let val of user.cart) {
      Subtotal += Number(val.selling_price);
    }

    total = Subtotal + 60;
    return res.json({
      success: true,
      message: "Item deleted successfully from your cart.",
      Subtotal: Subtotal.toLocaleString('en-IN'),
      total: total.toLocaleString('en-IN')
    })
  } catch (err) {
    console.log(err);
    console.log("This error is coming from Home.cotrolller.js and from handleRemoveBtn routes");
    return res.json({
      success: false,
      message: err.message
    })
  }
};

const handleOnCollection = async (req, res) => {
  try {
    const { token } = req.body;
    const { category } = req.params;

    if (!token || !category) {
      return res.status(400).json({
        success: false,
        message: "Token or category missing",
      });
    }

    // Verify JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user with recently viewed
    const user = await userModel
      .findOne({ userEmail: decoded.email })
      .populate("recentlyView")
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Clean search keyword
    const searchQuery = category.slice(0, -4).trim();
    const regex = new RegExp(searchQuery, "i");

    // MongoDB level search (FAST)
    const allProducts = await productModel.find({
      $or: [
        { book_category: { $regex: regex } },
        { book_title: { $regex: regex } },
        { book_description: { $regex: regex } }
      ]
    }).lean();



    return res.status(200).json({
      success: true,
      category,
      recentlyView: user.recentlyView || [],
      allProducts,
    });

  } catch (error) {
    console.error("handleOnCollection Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const handlePlacedOrder = async (req, res) => {
  try {
    const { address, paymentMethod, token } = req.body;
    if (!address || !paymentMethod || !token)
      return res.status(400).json({ success: false, message: "Invalid request" });

    const paymentStatus = paymentMethod === "ONLINE" ? "PAID" : "PENDING";

    const decode = jwt.verify(token, process.env.JWT_SECRET);
    const user = await userModel.findOne({ userEmail: decode.email }).populate("cart");

    if (!user) return res.status(401).json({ success: false, message: "User not found" });
    if (!user.cart.length) return res.status(400).json({ success: false, message: "Cart is empty" });

    const orders = await Promise.all(
      user.cart.map(async (item) => {
        const order = await orderModel.create({
          user: user._id,
          item: item._id,
          deliveryAddress: address,
          paymentMethod,
          paymentStatus,
          totalPrice: Number(item.selling_price)+60
        });

        await userModel.findByIdAndUpdate(
          item.sellerID,
          { $push: { sellOrder: order._id } }
        );

        return order._id;
      })
    );

    user.buyOrder.push(...orders);
    user.cart = [];
    await user.save();

    return res.status(201).json({
      success: true,
      message: "Order placed successfully"
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

const handleOnSearch = async(req, res)=>{
  try{
    const query = req.params.query;
    if(!query) return res.status(400).json({success: false, message: "Something is missing"});

    const regex = new RegExp(query, 'i');

    const products = await productModel.find({
      $or:[
        {book_category: {$regex: regex, $options: 'i'}},
        {book_description: {$regex: regex, $options: 'i'}},
        {book_title: {$regex: regex, $options: 'i'}}
      ]
    }).lean();

    return res.status(200).json({
      success: true,
      message: products || []
    })
  }catch(err){
    console.log(err.message);
    consle.log("This error is coming from home.controllers.js and from handleOnSearch routes.");
    return res.status(500).json({
      success: false,
      message: "Internal Server Error"
    })
  }
};


module.exports = { handleImageUpload, handleOnAllBooks, handleOnRecentlyProduct, handleOnProductDetail, handelOnAddToCart, getCartValue, handeleOnCartPage, handleRemovebtn, handleOnCollection, handlePlacedOrder, handleOnSearch };