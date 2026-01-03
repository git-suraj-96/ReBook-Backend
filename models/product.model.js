const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    // Book Image Details
    URL: [{
        public_id: String,
        url: String,
        width: Number,
        height: Number,
        format: String,
        bytes: Number
    }],

    // Book Details
    author_name: { type: String, required: true },
    book_title: { type: String, required: true },
    book_description: { type: String, required: true },
    edition_year: { type: String, required: true },
    book_category: { type: String, required: true },
    book_condtion: { type: String, required: true },
    book_marks: { type: String, required: true },
    book_page_count: { type: String, required: true },
    original_price: { type: String, required: true },
    selling_price: { type: String, required: true },
    discount: { type: String, required: true },

    // Seller Details
    full_name: { type: String, required: true },
    mobile_number: { type: String, required: true },
    house_number: { type: String, required: true },
    area: { type: String, required: true },
    pincode: { type: String, required: true },
    city: { type: String, required: true },
    district: { type: String, required: true },
    state: { type: String, required: true },
    country: { type: String, default: "India", required: true },
    pickup_time: { type: String, required: true },

    // sellerid
    sellerID: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
}, {
    timestamps: true
});

module.exports = mongoose.model('Product', productSchema);