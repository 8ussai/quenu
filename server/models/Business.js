const mongoose = require('mongoose')
const {
  BUSINESS_TYPES,
  CORNER_STYLES,
  DEFAULT_THEME,
  HEADER_STYLES,
  LOGO_SHAPES,
  LOGO_SIZES,
  MENU_FONTS,
  MENU_LAYOUTS,
  PACKAGE_NAMES,
} = require('../constants')

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/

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
    message: 'Arabic or English name is required'
  }
}

function choiceField(choices) {
  return {
    type: String,
    enum: choices,
    default: choices[0]
  }
}

const optionalColorField = {
  type: String,
  default: '',
  match: HEX_COLOR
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
    enum: BUSINESS_TYPES,
    required: true
  },
  logo: {
    type: String,
    required: true
  },
  theme: {
    type: String,
    default: DEFAULT_THEME,
    match: HEX_COLOR,
  },
  design: {
    layout: choiceField(MENU_LAYOUTS),
    font: choiceField(MENU_FONTS),
    accent: optionalColorField,
    background: optionalColorField,
    header: choiceField(HEADER_STYLES),
    cover: {
      type: String,
      default: ''
    },
    logoShape: choiceField(LOGO_SHAPES),
    logoSize: choiceField(LOGO_SIZES),
    corners: choiceField(CORNER_STYLES)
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
      enum: PACKAGE_NAMES,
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
