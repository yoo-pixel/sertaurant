import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, Clock, Utensils, Truck, CheckCircle, AlertCircle } from 'lucide-react';

export default function OrderTracking() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const orderIdParam = searchParams.get('id') || '';

  const [orderId, setOrderId] = useState(orderIdParam);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchOrderStatus = async (idToFetch) => {
    if (!idToFetch) return;
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`http://${window.location.hostname}:3000/api/orders/${idToFetch}`);
      const data = await response.json();
      if (response.ok) {
        setOrder(data);
      } else {
        setError(data.error || 'Order not found');
        setOrder(null);
      }
    } catch (err) {
      setError('Could not connect to tracking server');
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (orderIdParam) {
      fetchOrderStatus(orderIdParam);
    }
  }, [orderIdParam]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (orderId) {
      navigate(`/track?id=${orderId}`);
      fetchOrderStatus(orderId);
    }
  };

  const getStepIndex = (status) => {
    switch (status) {
      case 'pending': return 1;
      case 'preparing': return 2;
      case 'out_for_delivery': return 3;
      case 'delivered': return 4;
      default: return 0;
    }
  };

  const currentStep = order ? getStepIndex(order.status) : 0;

  return (
    <div className="fade-in">
      <header className="page-header" style={{ padding: '8rem 0 3rem' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: 'clamp(2rem, 6vw, 3.5rem)', marginBottom: '1rem' }}>Track Your Order</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem' }}>Enter your Order ID below to check live delivery updates</p>
        </div>
      </header>

      <section className="section container" style={{ maxWidth: '800px' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem', marginBottom: '3rem' }}>
          <input
            type="text"
            placeholder="e.g. 1"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            style={{ flex: 1, padding: '1.2rem', borderRadius: '50px', border: '1px solid var(--border-color)', backgroundColor: 'var(--card-bg)', color: '#fff', fontSize: '1.1rem', paddingLeft: '1.5rem' }}
          />
          <button type="submit" className="btn-primary" style={{ borderRadius: '50px', padding: '1rem 2.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Search size={20} /> Track
          </button>
        </form>

        {loading && (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--gold)' }}>
            Checking status...
          </div>
        )}

        {error && (
          <div style={{ padding: '1.5rem', backgroundColor: 'rgba(200,16,46,0.1)', border: '1px solid var(--brand-red)', borderRadius: '12px', color: 'var(--brand-red)', textAlign: 'center', fontWeight: 'bold' }}>
            <AlertCircle size={32} style={{ margin: '0 auto 0.5rem', display: 'block' }} />
            {error}
          </div>
        )}

        {order && (
          <div className="scale-in premium-card" style={{ padding: '2.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1.5rem', marginBottom: '2rem' }}>
              <div>
                <h2 style={{ fontSize: '1.8rem', color: 'var(--gold)', margin: 0 }}>Order #{order.id}</h2>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                  Placed on {new Date(order.created_at).toLocaleString()}
                </span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--brand-red)' }}>{order.total} EGP</span>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{order.paymentMethod === 'vodafone_cash' ? 'Vodafone Cash' : 'Cash on Delivery'}</p>
              </div>
            </div>

            {/* Stepper Component */}
            <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', margin: '3rem 0' }}>
              {/* Progress Line */}
              <div style={{ position: 'absolute', top: '25px', left: '10%', right: '10%', height: '4px', backgroundColor: 'var(--border-color)', zIndex: 1 }}>
                <div style={{ height: '100%', backgroundColor: 'var(--brand-red)', width: `${((currentStep - 1) / 3) * 100}%`, transition: 'width 0.5s ease' }} />
              </div>

              {/* Step 1 */}
              <div style={{ zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                <div style={{ width: '50px', height: '50px', borderRadius: '50%', backgroundColor: currentStep >= 1 ? 'var(--brand-red)' : 'var(--card-bg)', border: `2px solid ${currentStep >= 1 ? 'var(--brand-red)' : 'var(--border-color)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', marginBottom: '0.8rem' }}>
                  <Clock size={22} />
                </div>
                <span style={{ fontWeight: 'bold', color: currentStep >= 1 ? 'var(--gold)' : 'var(--text-secondary)', fontSize: '0.9rem' }}>Order Placed</span>
              </div>

              {/* Step 2 */}
              <div style={{ zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                <div style={{ width: '50px', height: '50px', borderRadius: '50%', backgroundColor: currentStep >= 2 ? 'var(--brand-red)' : 'var(--card-bg)', border: `2px solid ${currentStep >= 2 ? 'var(--brand-red)' : 'var(--border-color)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', marginBottom: '0.8rem' }}>
                  <Utensils size={22} />
                </div>
                <span style={{ fontWeight: 'bold', color: currentStep >= 2 ? 'var(--gold)' : 'var(--text-secondary)', fontSize: '0.9rem' }}>Preparing</span>
              </div>

              {/* Step 3 */}
              <div style={{ zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                <div style={{ width: '50px', height: '50px', borderRadius: '50%', backgroundColor: currentStep >= 3 ? 'var(--brand-red)' : 'var(--card-bg)', border: `2px solid ${currentStep >= 3 ? 'var(--brand-red)' : 'var(--border-color)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', marginBottom: '0.8rem' }}>
                  <Truck size={22} />
                </div>
                <span style={{ fontWeight: 'bold', color: currentStep >= 3 ? 'var(--gold)' : 'var(--text-secondary)', fontSize: '0.9rem' }}>On the Way</span>
              </div>

              {/* Step 4 */}
              <div style={{ zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                <div style={{ width: '50px', height: '50px', borderRadius: '50%', backgroundColor: currentStep >= 4 ? 'var(--brand-red)' : 'var(--card-bg)', border: `2px solid ${currentStep >= 4 ? 'var(--brand-red)' : 'var(--border-color)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', marginBottom: '0.8rem' }}>
                  <CheckCircle size={22} />
                </div>
                <span style={{ fontWeight: 'bold', color: currentStep >= 4 ? 'var(--gold)' : 'var(--text-secondary)', fontSize: '0.9rem' }}>Delivered</span>
              </div>
            </div>

            <div style={{ marginTop: '2rem', backgroundColor: 'var(--bg-color)', padding: '1.2rem', borderRadius: '8px', color: 'var(--text-secondary)' }}>
              <strong>Delivery Address:</strong> {order.address}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
