const mongoose = require('mongoose')

const businessSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    slug: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    type: {
        type: String,
        enum: ['restaurant', 'market'],
        required: true
    },
    logo: {
        type: String,
        required: true
    },
    theme: {
        type: String,
        enum: ['mint', 'light', 'dark'],
        default: 'mint'
    },
    owner: {
        name: {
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
        }
    },
    categories: [{
        name: {
            type: String,
            required: true
        },
        items: [{
            name: {
                type: String,
                required: true
            },
            price: {
                type: Number,
                required: true
            },
            description: {
                type: String,
            },
            image: {
                type: String,
            }
        }]
    }],
    billing: {
        fixedPrice: {
            type: Number,
            required: true
        },
        installationPerItem: {
            type: Number,
            default: 0,
        },
        annualPrice: {
            type: Number,
            required: true
        }
    },
    contract: {
        startDate: {
            type: Date,
            required: true
        },
        endDate: {
            type: Date,
            required: true
        }
    },
    expiresAt: {
        type: Date,
        required: true
    }
}, { timestamps: true })

module.exports = mongoose.model('Business', businessSchema)