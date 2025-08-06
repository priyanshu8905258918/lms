const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true
  },
  orderNumber: {
    type: String,
    unique: true,
    required: true
  },
  amount: {
    type: Number,
    required: [true, 'Order amount is required'],
    min: [0, 'Amount cannot be negative']
  },
  currency: {
    type: String,
    default: 'USD'
  },
  paymentMethod: {
    type: String,
    required: [true, 'Payment method is required'],
    enum: ['stripe', 'razorpay', 'paypal', 'bank_transfer']
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentIntentId: {
    type: String,
    required: true
  },
  stripeCustomerId: String,
  stripePaymentIntentId: String,
  razorpayOrderId: String,
  razorpayPaymentId: String,
  // Course details at time of purchase
  courseDetails: {
    title: String,
    price: Number,
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  // Discount and coupon information
  discount: {
    type: Number,
    default: 0
  },
  couponCode: String,
  couponDiscount: {
    type: Number,
    default: 0
  },
  // Tax information
  taxAmount: {
    type: Number,
    default: 0
  },
  taxRate: {
    type: Number,
    default: 0
  },
  // Final amounts
  subtotal: {
    type: Number,
    required: true
  },
  total: {
    type: Number,
    required: true
  },
  // Billing information
  billingAddress: {
    firstName: String,
    lastName: String,
    email: String,
    phone: String,
    address: String,
    city: String,
    state: String,
    country: String,
    zipCode: String
  },
  // Order status and tracking
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'completed', 'cancelled', 'refunded'],
    default: 'pending'
  },
  // Timestamps for different stages
  paidAt: Date,
  completedAt: Date,
  cancelledAt: Date,
  refundedAt: Date,
  // Notes and metadata
  notes: String,
  metadata: {
    type: Map,
    of: String
  },
  // Refund information
  refundAmount: {
    type: Number,
    default: 0
  },
  refundReason: String,
  refundedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Indexes for better query performance
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ course: 1 });
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ paymentStatus: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ paymentIntentId: 1 });
orderSchema.index({ stripePaymentIntentId: 1 });
orderSchema.index({ razorpayOrderId: 1 });

// Generate order number
orderSchema.pre('save', function(next) {
  if (!this.orderNumber) {
    const timestamp = Date.now().toString();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    this.orderNumber = `ORD-${timestamp}-${random}`;
  }
  next();
});

// Calculate totals
orderSchema.methods.calculateTotals = function() {
  this.subtotal = this.amount + this.discount;
  this.total = this.subtotal + this.taxAmount - this.couponDiscount;
  return this.save();
};

// Mark as paid
orderSchema.methods.markAsPaid = function(paymentIntentId) {
  this.paymentStatus = 'completed';
  this.status = 'confirmed';
  this.paidAt = new Date();
  this.paymentIntentId = paymentIntentId;
  return this.save();
};

// Mark as completed
orderSchema.methods.markAsCompleted = function() {
  this.status = 'completed';
  this.completedAt = new Date();
  return this.save();
};

// Process refund
orderSchema.methods.processRefund = function(refundAmount, reason, refundedBy) {
  this.status = 'refunded';
  this.paymentStatus = 'refunded';
  this.refundAmount = refundAmount;
  this.refundReason = reason;
  this.refundedBy = refundedBy;
  this.refundedAt = new Date();
  return this.save();
};

// Virtual for order status display
orderSchema.virtual('statusDisplay').get(function() {
  const statusMap = {
    pending: 'Pending',
    confirmed: 'Confirmed',
    processing: 'Processing',
    completed: 'Completed',
    cancelled: 'Cancelled',
    refunded: 'Refunded'
  };
  return statusMap[this.status] || this.status;
});

// Virtual for payment status display
orderSchema.virtual('paymentStatusDisplay').get(function() {
  const statusMap = {
    pending: 'Pending',
    processing: 'Processing',
    completed: 'Paid',
    failed: 'Failed',
    refunded: 'Refunded'
  };
  return statusMap[this.paymentStatus] || this.paymentStatus;
});

// Virtual for formatted amount
orderSchema.virtual('formattedAmount').get(function() {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: this.currency
  }).format(this.amount);
});

// Virtual for formatted total
orderSchema.virtual('formattedTotal').get(function() {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: this.currency
  }).format(this.total);
});

// Ensure virtual fields are serialized
orderSchema.set('toJSON', { virtuals: true });
orderSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Order', orderSchema); 