const supabase = require('../config/supabase');

// Get dashboard stats
const getDashboardStats = async (req, res) => {
  try {
    const [usersRes, billsRes, paidRes, pendingRes] = await Promise.all([
      supabase.from('users').select('id', { count: 'exact' }).eq('role', 'user'),
      supabase.from('bills').select('id', { count: 'exact' }),
      supabase.from('bills').select('amount').eq('status', 'paid'),
      supabase.from('bills').select('id', { count: 'exact' }).eq('status', 'pending'),
    ]);

    const totalRevenue = (paidRes.data || []).reduce((sum, b) => sum + Number(b.amount), 0);

    // Monthly revenue (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const { data: monthlyData } = await supabase
      .from('bills')
      .select('amount, paid_at')
      .eq('status', 'paid')
      .gte('paid_at', sixMonthsAgo.toISOString());

    const monthlyRevenue = {};
    (monthlyData || []).forEach(bill => {
      const month = new Date(bill.paid_at).toLocaleString('default', { month: 'short', year: '2-digit' });
      monthlyRevenue[month] = (monthlyRevenue[month] || 0) + Number(bill.amount);
    });

    res.json({
      stats: {
        totalUsers: usersRes.count || 0,
        totalBills: billsRes.count || 0,
        totalRevenue,
        pendingBills: pendingRes.count || 0,
        paidBills: (paidRes.data || []).length,
      },
      monthlyRevenue,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get all users
const getUsers = async (req, res) => {
  try {
    const { data: users, error } = await supabase
      .from('users')
      .select('id, name, email, phone, address, role, created_at')
      .eq('role', 'user')
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: 'Failed to fetch users' });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// Get all bills
const getAllBills = async (req, res) => {
  try {
    const { data: bills, error } = await supabase
      .from('bills')
      .select(`
        *,
        users!inner(name, email)
      `)
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: 'Failed to fetch bills' });
    res.json({ bills });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// Generate bill for a user
const generateBill = async (req, res) => {
  try {
    const { user_id, amount, month, year, deadline, description } = req.body;

    if (!user_id || !amount || !month || !year || !deadline) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if bill already exists for this month/year
    const { data: existing } = await supabase
      .from('bills')
      .select('id')
      .eq('user_id', user_id)
      .eq('month', month)
      .eq('year', year)
      .single();

    if (existing) {
      return res.status(400).json({ error: 'Bill already generated for this month' });
    }

    const { data: bill, error } = await supabase
      .from('bills')
      .insert([{
        user_id,
        amount,
        month,
        year,
        deadline,
        description: description || `Monthly newspaper subscription - ${month}/${year}`,
        status: 'pending',
      }])
      .select()
      .single();

    if (error) return res.status(500).json({ error: 'Failed to generate bill' });
    res.status(201).json({ bill });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// Generate bills for all users
// Generate bills for all users of a specific newspaper
const generateBulkBills = async (req, res) => {
  try {
    const { newspaper_id, amount, month, year, deadline, description } = req.body;
    if (!amount) return res.status(400).json({ error: 'Amount is required' });
    // Build query
    let query = supabase.from('users').select('id, name, newspaper_id').eq('role', 'user');
    
    // Filter by newspaper if specified
    if (newspaper_id) {
      query = query.eq('newspaper_id', newspaper_id);
    }

    const { data: users } = await query;

    if (!users || users.length === 0) {
      return res.status(400).json({ error: 'No users found for this newspaper' });
    }

    // Get newspaper price if amount not specified
    const billAmount = amount;

    const bills = users.map(u => ({
      user_id: u.id,
      amount: billAmount,
      month: parseInt(month),
      year: parseInt(year),
      deadline,
      description: description || `Monthly newspaper subscription - ${month}/${year}`,
      status: 'pending',
    }));

    const { data, error } = await supabase
      .from('bills')
      .upsert(bills, { onConflict: 'user_id,month,year', ignoreDuplicates: true })
      .select();

    if (error) return res.status(500).json({ error: 'Failed to generate bills' });
    res.json({ message: `Bills generated for ${data?.length || 0} users`, count: data?.length || 0 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
// Delete a user
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = await supabase.from('users').delete().eq('id', id).eq('role', 'user');
    if (error) return res.status(500).json({ error: 'Failed to delete user' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { getDashboardStats, getUsers, getAllBills, generateBill, generateBulkBills, deleteUser };
