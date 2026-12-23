const mongoose = require('mongoose')
const { BUSINESS_TYPES, REQUEST_STATUSES } = require('../constants')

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
    enum: BUSINESS_TYPES,
    required: true
  },
  message: {
    type: String,
  },
  status: {
    type: String,
    enum: REQUEST_STATUSES,
    default: 'new'
  }
}, { timestamps: true })

module.exports = mongoose.model('Request', requestSchema)
