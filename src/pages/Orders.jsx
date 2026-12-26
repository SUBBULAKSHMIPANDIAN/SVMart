import React, { useState, useEffect, useCallback } from 'react';
import { useUser } from '@clerk/clerk-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../services/api';
import './Orders.css';

const loadScript = (src) => {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function Orders() {
  const { user } = useUser();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [returningOrderId, setReturningOrderId] = useState(null);
  const [returnReason, setReturnReason] = useState('');
  const [returnBusy, setReturnBusy] = useState(false);
  const [returnMessage, setReturnMessage] = useState(null);

  const fetchOrders = useCallback(async () => {
    if (!user?.id) return;
    try {
      const apiUrl = API_BASE_URL;
      const { data } = await axios.get(`${apiUrl}/api/orders/my/${user.id}`);
      setOrders(data);
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const parseItems = (items) => {
    if (!items) return [];
    if (typeof items === 'string') {
      try {
        return JSON.parse(items);
      } catch {
        return [];
      }
    }
    return Array.isArray(items) ? items : [];
  };

  const handlePayNow = async (order) => {
    try {
      const res = await loadScript('https://checkout.razorpay.com/v1/checkout.js');
      if (!res) {
        alert('Razorpay SDK failed to load.');
        return;
      }

      const apiUrl = API_BASE_URL;
      
      // 1. Get Razorpay Order ID (either existing or create new)
      let razorpayOrderId = order.razorpayOrderId;
      
      if (!razorpayOrderId) {
        const { data } = await axios.post(`${apiUrl}/api/orders/initiate-link-payment`, {
          orderId: order.id
        });
        razorpayOrderId = data.razorpayOrderId;
      }

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_your_key_here',
        amount: Math.round(Number(order.totalAmount) * 100),
        currency: 'INR',
        name: 'Sri Vinayaga Hardwares',
        description: `Order Payment #${order.id}`,
        order_id: razorpayOrderId,
        handler: async (response) => {
          try {
            await axios.post(`${apiUrl}/api/orders/verify-payment`, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderData: {
                id: order.id,
                items: parseItems(order.items),
                totalAmount: order.totalAmount
              }
            });
            alert('Payment Successful!');
            fetchOrders(); // Refresh orders list
          } catch (err) {
            console.error('Verification error:', err);
            alert('Payment verification failed.');
          }
        },
        prefill: {
          name: user.fullName,
          email: user.primaryEmailAddress?.emailAddress,
        },
        theme: { color: '#2563eb' },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
    } catch (err) {
      console.error('Payment error:', err);
      alert('Failed to initiate payment.');
    }
  };

  const handleReturnRequest = async (event, order) => {
    event.preventDefault();
    if (returnReason.trim().length < 5) {
      setReturnMessage({ orderId: order.id, type: 'error', text: 'Please tell us why you want to return this item.' });
      return;
    }
    setReturnBusy(true);
    setReturnMessage(null);
    try {
      const { data } = await axios.post(`${API_BASE_URL}/api/orders/${order.id}/return`, {
        userId: user.id,
        reason: returnReason.trim(),
      });
      setOrders((current) => current.map((item) => item.id === order.id
        ? { ...item, returnRequest: data.returnRequest }
        : item));
      setReturningOrderId(null);
      setReturnReason('');
      setReturnMessage({ orderId: order.id, type: 'success', text: 'Your return request was sent to the shop.' });
    } catch (error) {
      setReturnMessage({ orderId: order.id, type: 'error', text: error.response?.data?.error || 'Could not submit your return request.' });
    } finally {
      setReturnBusy(false);
    }
  };

  if (loading) return <div className="orders-loading"><div className="spinner"></div><p>Fetching your orders...</p></div>;

  return (
    <div className="orders-page">
      <div className="orders-container">
        <h1>My Orders</h1>
        {orders.length === 0 ? (
          <div className="no-orders">
            <div className="no-orders-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h2>No orders yet</h2>
            <p>Your shopping journey starts here. Explore our collection of premium electrical supplies.</p>
            <button className="browse-btn" onClick={() => navigate('/products')}>
              Browse Products
            </button>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map(order => (
              <div key={order.id} className="order-card">
                <div className="order-header">
                  <div className="order-meta">
                    <span className="order-id">Order ID: #ORD-{(order.id || 0).toString().padStart(6, '0')}</span>
                    <span className="order-date">{order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'N/A'}</span>
                  </div>
                  <div className={`order-status ${(order.status || 'pending').toLowerCase()}`}>
                    {(order.status || 'PENDING').toUpperCase()}
                  </div>
                </div>

                <div className="order-body">
                  <div className="order-items">
                    {parseItems(order.items).map((item, idx) => (
                      <div key={idx} className="order-item">
                        <img src={item.image ? encodeURI(item.image) : '/placeholder.png'} alt={item.name || 'Product'} />
                        <div className="item-info">
                          <h4>{item.name || 'Unnamed Product'}</h4>
                          <p>Qty: {item.quantity || 1} × ₹{parseFloat(item.price || 0).toFixed(2)}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="order-summary">
                    <div className="summary-row">
                      <span>Total Amount:</span>
                      <span className="total-price">₹{parseFloat(order.totalAmount || 0).toFixed(2)}</span>
                    </div>
                    <div className="summary-row">
                      <span>Payment:</span>
                      <span className={`payment-status ${(order.paymentStatus || 'pending').toLowerCase()}`}>
                        {(order.paymentStatus || 'pending').toLowerCase() === 'paid' ? '✓ Paid' : '⌛ Pending'}
                      </span>
                    </div>

                    {(order.paymentStatus || 'pending').toLowerCase() === 'pending' && (
                      <button className="pay-now-btn" onClick={() => handlePayNow(order)}>
                        Complete Payment
                      </button>
                    )}
                    
                    {order.paymentStatus === 'paid' && (
                      <div className="order-actions">
                        <button 
                          className="track-order-btn"
                          onClick={() => setExpandedOrderId(expandedOrderId === order.id ? null : order.id)}
                        >
                          {expandedOrderId === order.id ? 'Hide Tracking' : 'Track Order'}
                        </button>
                        <div className="paid-badge">
                          <span className="dummy-label">Secured by Razorpay</span>
                        </div>
                      </div>
                    )}

                    {order.returnRequest ? (
                      <div className={`return-status return-${order.returnRequest.status}`}>
                        <strong>Return: {order.returnRequest.status}</strong>
                        <span>{order.returnRequest.reason}</span>
                        {order.returnRequest.adminNote && <small>Shop note: {order.returnRequest.adminNote}</small>}
                        {order.returnRequest.status === 'rejected' && (order.status || '').toLowerCase() === 'delivered' && (
                          <button className="return-link-btn" onClick={() => { setReturningOrderId(order.id); setReturnMessage(null); }}>Submit another request</button>
                        )}
                      </div>
                    ) : (order.status || '').toLowerCase() === 'delivered' ? (
                      <button className="return-link-btn" onClick={() => { setReturningOrderId(returningOrderId === order.id ? null : order.id); setReturnMessage(null); }}>
                        {returningOrderId === order.id ? 'Cancel return request' : 'Request a return'}
                      </button>
                    ) : null}
                    {returningOrderId === order.id && (
                      <form className="return-form" onSubmit={(event) => handleReturnRequest(event, order)}>
                        <label htmlFor={`return-reason-${order.id}`}>Why are you returning this order?</label>
                        <textarea id={`return-reason-${order.id}`} value={returnReason} onChange={(event) => setReturnReason(event.target.value)} maxLength={500} minLength={5} required placeholder="Tell us what went wrong (5–500 characters)" />
                        <button type="submit" disabled={returnBusy}>{returnBusy ? 'Sending…' : 'Send return request'}</button>
                      </form>
                    )}
                    {returnMessage?.orderId === order.id && <p className={`return-message ${returnMessage.type}`}>{returnMessage.text}</p>}
                  </div>
                </div>

                {expandedOrderId === order.id && (
                  <div className="order-tracking">
                    <div className="tracking-timeline">
                      {[
                        { label: 'Ordered', status: 'pending' },
                        { label: 'Confirmed', status: 'confirmed' },
                        { label: 'Processing', status: 'processing' },
                        { label: 'Shipped', status: 'shipped' },
                        { label: 'Delivered', status: 'delivered' }
                      ].map((step, idx, arr) => {
                        const orderStatus = (order.status || 'pending').toLowerCase();
                        const statusIndex = arr.findIndex(s => s.status === orderStatus);
                        const isCompleted = idx <= statusIndex;
                        const isCurrent = idx === statusIndex;

                        return (
                          <div key={step.label} className={`tracking-step ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}>
                            <div className="step-marker">
                              {isCompleted ? '✓' : idx + 1}
                            </div>
                            <div className="step-label">{step.label}</div>
                            {idx < arr.length - 1 && <div className="step-line"></div>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
