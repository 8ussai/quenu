const mongoose = require('mongoose')

const requestSchema = new mongoose.Schema({
    businessName: {
        type: String,
        required: true
    },
    ownerName: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ['restaurant', 'market'],
        required: true
    },
    message: {
        type: String,
    },
    status: {
        type: String,
        enum: ['new', 'done'],
        default: 'new'
    }
}, { timestamps: true })

module.exports = mongoose.model('Request', requestSchema)