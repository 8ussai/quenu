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
        default: '#00B37E',
        match: /^#[0-9a-fA-F]{6}$/,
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
        package: { 
            type: String,
            enum: ['small', 'medium', 'large'],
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
        },
        years: {
            type: Number,
            required: true,
            min: 1
        }
    },
    expiresAt: {
        type: Date,
        required: true
    }
}, { timestamps: true })

module.exports = mongoose.model('Business', businessSchema)