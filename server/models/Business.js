const mongoose = require('mongoose')

const nameSchema = new mongoose.Schema({
    ar: { 
        type: String,
        trim: true
    },
    en: {
        type: String,
        trim: true
    }
}, { _id: false })

const nameField = {
    type: nameSchema,
    required: true,
    validate: {
        validator: (name) => Boolean(name.ar || name.en),
        message: "Arabic or English name is required"
    }
}

const itemSchema = new mongoose.Schema({ 
    name: nameField,
    price: {
        type: Number,
        required: true
    },
    description: {
        type: String,
        trim: true
    },
    image: {
        type: String
    }
})

const businessSchema = new mongoose.Schema({
    name: nameField,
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
        default: '#0F5C45', 
        match: /^#[0-9a-fA-F]{6}$/,
    },
    instagram: {
        type: String,
        trim: true,
        lowercase: true,
        match: /^[a-z0-9._]{1,30}$/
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
            required: true,
            trim: true,
            lowercase: true
        }
    },
    categories: [{
        name: nameField,
        items: [itemSchema]
    }],
    items: [itemSchema],
    billing: {
        package: { 
            type: String,
            enum: ['small', 'medium', 'large'],
            required: true
        },
        photosAndPrices: {
            type: Boolean,
            default: true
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