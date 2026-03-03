const crypto = require('crypto');
const razorpay = require('../config/razorpay');
const supabase = require('../config/supabase');

// Create Razorpay order
const createOrder = async (req, res) => {
  try {
    const { bill_id } = req.body;

    if (!bill_id) {
      return res.status(400).json({ error: 'bill_id is required' });
    }

    // Check Razorpay keys are loaded
    console.log('Razorpay Key ID:', process.env.RAZORPAY_KEY_ID ? '✅ loaded' : '❌ MISSING')
    console.log('Razorpay Secret:', process.env.RAZORPAY_KEY_SECRET ? '✅ loaded' : '❌ MISSING')

    // Get bill
    const { data: bill, error } = await supabase
      .from('bills')
      .select('*')
      .eq('id', bill_id)
      .eq('user_id', req.user.id)
      .single();

    if (error || !bill) {
      console.log('Bill not found:', error)
      return res.status(404).json({ error: 'Bill not found' });
    }

    if (bill.status === 'paid') {
      return res.status(400).json({ error: 'Bill already paid' });
    }

    console.log('Creating order for bill:', bill_id, 'amount:', bill.amount)

    // Create Razorpay order
    const options = {
      amount: Math.round(bill.amount * 100),
      currency: 'INR',
      receipt: `bill_${Date.now()}`,
      notes: {
        bill_id: bill_id.toString(),
        user_id: req.user.id.toString(),
      },
    };

    const order = await razorpay.orders.create(options);
    console.log('Order created:', order.id)

    // Save order id to bill
    await supabase
      .from('bills')
      .update({ razorpay_order_id: order.id })
      .eq('id', bill_id);

    res.json({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: process.env.RAZORPAY_KEY_ID,
    });

  } catch (err) {
    console.error('❌ Create order error full details:', err)
    console.error('Error message:', err.message)
    console.error('Error description:', err.error?.description)
    res.status(500).json({ 
      error: 'Failed to create payment order',
      detail: err.error?.description || err.message 
    });
  }
};

// Verify payment signature and mark bill as paid
const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bill_id } = req.body;

    // Verify signature
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ error: 'Payment verification failed' });
    }

    // Mark bill as paid
    const { data: bill, error } = await supabase
      .from('bills')
      .update({
        status: 'paid',
        razorpay_payment_id,
        razorpay_signature,
        paid_at: new Date().toISOString(),
      })
      .eq('id', bill_id)
      .eq('user_id', req.user.id)
      .select()
      .single();

    if (error) {
      console.error('Update bill error:', error);
      return res.status(500).json({ error: 'Failed to update payment status' });
    }

    res.json({ success: true, bill });
  } catch (err) {
    console.error('Verify payment error:', err);
    res.status(500).json({ error: 'Payment verification failed' });
  }
};

// Get user payment history
const getPaymentHistory = async (req, res) => {
  try {
    const { data: bills, error } = await supabase
      .from('bills')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: 'Failed to fetch payment history' });
    res.json({ bills });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// Get current bill
const getCurrentBill = async (req, res) => {
  try {
    const { data: bill, error } = await supabase
      .from('bills')
      .select('*')
      .eq('user_id', req.user.id)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') {
      return res.status(500).json({ error: 'Failed to fetch bill' });
    }

    res.json({ bill: bill || null });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { createOrder, verifyPayment, getPaymentHistory, getCurrentBill };
