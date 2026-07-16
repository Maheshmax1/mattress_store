import React, { useState, useEffect } from 'react';
import { 
  Sun, Moon, Shield, Award, Sparkles, ShoppingBag, 
  MapPin, Phone, Mail, Clock, MessageSquare, Send, CheckCircle,
  Plus, Edit, Trash2, LogOut, Check, X, ArrowRight, User, Menu
} from 'lucide-react';

export default function App() {
  // Navigation & Theme
  const [page, setPage] = useState('home'); // 'home' | 'admin'
  const [theme, setTheme] = useState('light');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Custom Calculator States
  const [length, setLength] = useState(72); // inches (6 ft)
  const [width, setWidth] = useState(36);  // inches (3 ft)
  const [thickness, setThickness] = useState(4); // inches
  const [material, setMaterial] = useState('standard-cotton'); // 'standard-cotton' | 'premium-kapok'
  const [showInquiryModal, setShowInquiryModal] = useState(false);
  
  // Custom Inquiry Form inside Calculator
  const [calcInquiry, setCalcInquiry] = useState({
    name: '',
    phone: '',
    email: '',
    notes: ''
  });
  
  // Contact Us Form
  const [contactForm, setContactForm] = useState({
    name: '',
    phone: '',
    email: '',
    notes: ''
  });
  
  // Notification states
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Products and Settings fetched from API (or using seeded fallbacks)
  const [products, setProducts] = useState([
    {
      id: 1,
      name: "Standard Ilavam Panju Mattress (Single)",
      description: "100% pure organic kapok (ilavam panju) mattress. Breathable, hypoallergenic, and provides superb spinal alignment. Size: 72 x 36 x 4 inches.",
      category: "Mattress",
      base_price: 4800.0,
      image_url: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=500&auto=format&fit=crop&q=60"
    },
    {
      id: 2,
      name: "Premium Silk Cotton Mattress (Queen)",
      description: "Handcrafted with top-tier silk cotton. Naturally cool, zero heat absorption, and chemical-free. Size: 75 x 60 x 5 inches.",
      category: "Mattress",
      base_price: 9200.0,
      image_url: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=500&auto=format&fit=crop&q=60"
    },
    {
      id: 3,
      name: "Luxury Kapok Cotton Pillow",
      description: "Soft, organic silk cotton fill. Keeps its shape, supports the neck, and prevents allergies. Naturally cool sleeping pillow.",
      category: "Pillow",
      base_price: 350.0,
      image_url: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=500&auto=format&fit=crop&q=60"
    }
  ]);
  
  const [calcSettings, setCalcSettings] = useState({
    price_per_sq_inch: 1.25,
    price_multiplier_cotton: 1.0,
    price_multiplier_premium: 1.4,
    price_per_inch_thickness: 150,
    min_shipping_fee: 300
  });

  // Admin authentication and states
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminToken, setAdminToken] = useState(localStorage.getItem('admin_token') || '');
  const [adminUsername, setAdminUsername] = useState('admin');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminTab, setAdminTab] = useState('inquiries'); // 'inquiries' | 'products' | 'settings'
  const [inquiries, setInquiries] = useState([]);
  
  // Product CRUD states
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    category: 'Mattress',
    base_price: 0,
    image_url: '',
    is_available: true
  });

  // Toggle Theme
  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  // API base URLs (uses proxy in development)
  const API_BASE = '';

  // Fetch initial products and settings on mount
  useEffect(() => {
    fetchProducts();
    fetchSettings();
  }, []);

  // Fetch admin inquiries if token exists
  useEffect(() => {
    if (adminToken) {
      setIsAdminLoggedIn(true);
      fetchInquiries();
    }
  }, [adminToken]);

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/products/`);
      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) setProducts(data);
      }
    } catch (err) {
      console.log("Could not load products, using default fallback data.");
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/settings/`);
      if (res.ok) {
        const data = await res.json();
        const settingsMap = {};
        data.forEach(s => {
          settingsMap[s.key] = parseFloat(s.value);
        });
        setCalcSettings(prev => ({ ...prev, ...settingsMap }));
      }
    } catch (err) {
      console.log("Could not load settings, using default calculator constants.");
    }
  };

  const fetchInquiries = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/inquiries/`, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });
      if (res.ok) {
        const data = await res.json();
        setInquiries(data);
      }
    } catch (err) {
      console.log("Could not load inquiries.");
    }
  };

  // Custom Calculator Price Logic
  const calculatePrice = () => {
    const area = length * width;
    const factor = material === 'standard-cotton' 
      ? calcSettings.price_multiplier_cotton 
      : calcSettings.price_multiplier_premium;
      
    const basePrice = area * calcSettings.price_per_sq_inch * factor;
    const thicknessPrice = thickness * calcSettings.price_per_inch_thickness * width / 36;
    
    const rawTotal = basePrice + thicknessPrice + calcSettings.min_shipping_fee;
    // Round to nearest 50 INR for clean retail pricing
    return Math.round(rawTotal / 50) * 50;
  };

  const estimatedPrice = calculatePrice();

  // Admin login handler
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    
    // Bypass fetch entirely on GitHub Pages static demo to avoid 405 Method Not Allowed console errors
    const isGitHubPages = window.location.hostname.includes("github.io");
    if (isGitHubPages) {
      if (adminUsername === 'admin' && adminPassword === 'nagarathinam123') {
        localStorage.setItem('admin_token', 'mock_offline_token');
        setAdminToken('mock_offline_token');
        setIsAdminLoggedIn(true);
        setAdminPassword('');
        setPage('admin');
        setSuccessMsg('Successfully logged into Admin Dashboard (Offline Sandbox Mode).');
      } else {
        setErrorMsg('Invalid admin credentials.');
      }
      return;
    }
    
    try {
      const formData = new FormData();
      formData.append('username', adminUsername);
      formData.append('password', adminPassword);
      
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        body: formData
      });
      
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem('admin_token', data.access_token);
        setAdminToken(data.access_token);
        setIsAdminLoggedIn(true);
        setAdminPassword('');
        setPage('admin');
        setSuccessMsg('Successfully logged into Admin Dashboard.');
      } else {
        // Fallback for static hosting environments (like GitHub Pages where API POST yields 404/405)
        if (adminUsername === 'admin' && adminPassword === 'nagarathinam123') {
          localStorage.setItem('admin_token', 'mock_offline_token');
          setAdminToken('mock_offline_token');
          setIsAdminLoggedIn(true);
          setAdminPassword('');
          setPage('admin');
          setSuccessMsg('Successfully logged into Admin Dashboard (Offline Sandbox Mode).');
        } else {
          setErrorMsg('Invalid admin credentials.');
        }
      }
    } catch (err) {
      // Fallback for offline sandbox mode (like GitHub Pages demo)
      if (adminUsername === 'admin' && adminPassword === 'nagarathinam123') {
        localStorage.setItem('admin_token', 'mock_offline_token');
        setAdminToken('mock_offline_token');
        setIsAdminLoggedIn(true);
        setAdminPassword('');
        setPage('admin');
        setSuccessMsg('Successfully logged into Admin Dashboard (Offline Sandbox Mode).');
      } else {
        setErrorMsg('Invalid admin credentials (Offline Mode).');
      }
    }
  };

  const handleAdminLogout = () => {
    localStorage.removeItem('admin_token');
    setAdminToken('');
    setIsAdminLoggedIn(false);
    setPage('home');
  };

  // Inquiry Submission (from calculator)
  const submitCalcInquiry = async (e) => {
    e.preventDefault();
    const payload = {
      customer_name: calcInquiry.name,
      customer_phone: calcInquiry.phone,
      customer_email: calcInquiry.email || null,
      item_type: `Custom Mattress (${material === 'standard-cotton' ? 'Silk Cotton' : 'Premium Ilavam Panju'})`,
      size_length: parseFloat(length),
      size_width: parseFloat(width),
      size_thickness: parseFloat(thickness),
      custom_notes: calcInquiry.notes || '',
      estimated_price: parseFloat(estimatedPrice)
    };
    
    try {
      const res = await fetch(`${API_BASE}/api/inquiries/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setSuccessMsg('Inquiry submitted successfully! We will contact you soon.');
        setCalcInquiry({ name: '', phone: '', email: '', notes: '' });
        setShowInquiryModal(false);
        if (isAdminLoggedIn) fetchInquiries();
      } else {
        setErrorMsg('Failed to submit inquiry. Please try again.');
      }
    } catch (err) {
      // Local fallback mockup mode
      console.log("Offline mode: simulating submission.", payload);
      setSuccessMsg('Inquiry simulated offline. We will contact you soon.');
      setShowInquiryModal(false);
    }
  };

  // Inquiry Submission (from standard contact card)
  const submitContactForm = async (e) => {
    e.preventDefault();
    const payload = {
      customer_name: contactForm.name,
      customer_phone: contactForm.phone,
      customer_email: contactForm.email || null,
      item_type: "Contact Form Inquiry / Callback",
      custom_notes: contactForm.notes,
      estimated_price: 0
    };
    
    try {
      const res = await fetch(`${API_BASE}/api/inquiries/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        setSuccessMsg('Callback request submitted successfully!');
        setContactForm({ name: '', phone: '', email: '', notes: '' });
        if (isAdminLoggedIn) fetchInquiries();
      } else {
        setErrorMsg('Failed to submit. Please try again.');
      }
    } catch (err) {
      setSuccessMsg('Offline simulation: Callback request recorded!');
      setContactForm({ name: '', phone: '', email: '', notes: '' });
    }
  };

  // Admin Dashboard - Update Inquiry Status
  const handleUpdateInquiryStatus = async (id, status) => {
    try {
      const res = await fetch(`${API_BASE}/api/inquiries/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        fetchInquiries();
        setSuccessMsg('Inquiry status updated successfully.');
      }
    } catch (err) {
      console.log("Failed to update status.");
    }
  };

  // Admin Dashboard - Update calculator setting parameters
  const handleUpdateSetting = async (key, val) => {
    try {
      const res = await fetch(`${API_BASE}/api/settings/${key}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({ value: val.toString() })
      });
      if (res.ok) {
        fetchSettings();
        setSuccessMsg('Calculator parameter updated successfully.');
      }
    } catch (err) {
      console.log("Failed to update setting.");
    }
  };

  // Product CRUD Handlers
  const openAddProductModal = () => {
    setEditingProduct(null);
    setProductForm({
      name: '',
      description: '',
      category: 'Mattress',
      base_price: 0,
      image_url: '',
      is_available: true
    });
    setShowProductModal(true);
  };

  const openEditProductModal = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name,
      description: product.description,
      category: product.category,
      base_price: product.base_price,
      image_url: product.image_url || '',
      is_available: product.is_available ?? true
    });
    setShowProductModal(true);
  };

  const submitProductForm = async (e) => {
    e.preventDefault();
    const isEdit = !!editingProduct;
    const url = isEdit 
      ? `${API_BASE}/api/products/${editingProduct.id}` 
      : `${API_BASE}/api/products/`;
    const method = isEdit ? 'PUT' : 'POST';
    
    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(productForm)
      });
      
      if (res.ok) {
        fetchProducts();
        setShowProductModal(false);
        setSuccessMsg(isEdit ? 'Product updated successfully.' : 'Product added successfully.');
      } else {
        setErrorMsg('Failed to save product details.');
      }
    } catch (err) {
      setErrorMsg('Error connecting to backend.');
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      const res = await fetch(`${API_BASE}/api/products/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${adminToken}`
        }
      });
      if (res.ok) {
        fetchProducts();
        setSuccessMsg('Product deleted successfully.');
      }
    } catch (err) {
      setErrorMsg('Failed to delete product.');
    }
  };

  // WhatsApp Link Generator
  const getWhatsAppLink = () => {
    const text = `Hello Nagarathinam Mattresses! I would like to order a Custom Mattress:\n- Length: ${length} inches\n- Width: ${width} inches\n- Thickness: ${thickness} inches\n- Type: ${material === 'standard-cotton' ? 'Standard Silk Cotton' : 'Premium Ilavam Panju'}\n- Estimated Price: Rs. ${estimatedPrice}\n\nPlease contact me.`;
    return `https://wa.me/916379095634?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="app-container">
      
      {/* Toast Notifications */}
      {successMsg && (
        <div style={{
          position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 10000,
          background: 'var(--accent-green)', color: '#fff', padding: '1rem 1.5rem',
          borderRadius: '8px', boxShadow: 'var(--shadow-lg)', display: 'flex', gap: '0.5rem', alignItems: 'center'
        }}>
          <CheckCircle size={20} />
          <span>{successMsg}</span>
          <button onClick={() => setSuccessMsg('')} style={{background: 'none', color: '#fff', marginLeft: '1rem', fontSize: '1.1rem'}}>×</button>
        </div>
      )}
      {errorMsg && (
        <div style={{
          position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 10000,
          background: '#cc3333', color: '#fff', padding: '1rem 1.5rem',
          borderRadius: '8px', boxShadow: 'var(--shadow-lg)', display: 'flex', gap: '0.5rem', alignItems: 'center'
        }}>
          <X size={20} />
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg('')} style={{background: 'none', color: '#fff', marginLeft: '1rem', fontSize: '1.1rem'}}>×</button>
        </div>
      )}

      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-brand">
          <Award size={28} className="brand-logo-icon" style={{ color: 'var(--primary)' }} />
          <span>Nagarathinam Mattresses</span>
        </div>
        
        {page === 'home' ? (
          <>
            <button className="hamburger-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle Menu">
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            
            <div className={`nav-menu-wrapper ${mobileMenuOpen ? 'open' : ''}`}>
              <ul className="nav-links">
                <li><a href="#home" className="nav-link" onClick={() => setMobileMenuOpen(false)}>Home</a></li>
                <li><a href="#calculator" className="nav-link" onClick={() => setMobileMenuOpen(false)}>Custom Calculator</a></li>
                <li><a href="#products" className="nav-link" onClick={() => setMobileMenuOpen(false)}>Store Catalog</a></li>
                <li><a href="#reviews" className="nav-link" onClick={() => setMobileMenuOpen(false)}>Reviews</a></li>
                <li><a href="#contact" className="nav-link" onClick={() => setMobileMenuOpen(false)}>Contact</a></li>
              </ul>
              
              <div className="nav-actions">
                <button className="theme-toggle" onClick={() => { toggleTheme(); setMobileMenuOpen(false); }} aria-label="Toggle Theme">
                  {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
                </button>
                <button className="admin-btn" onClick={() => { setPage(isAdminLoggedIn ? 'admin' : 'login'); setMobileMenuOpen(false); }}>
                  <Shield size={16} />
                  <span>{isAdminLoggedIn ? 'Admin Panel' : 'Admin Login'}</span>
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="nav-actions" style={{marginLeft: 'auto'}}>
            <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle Theme" style={{marginRight: '1rem'}}>
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <button className="admin-btn" onClick={() => setPage('home')} style={{marginRight: '1rem'}}>
              <span>Storefront</span>
            </button>
            {isAdminLoggedIn && (
              <button className="admin-btn" onClick={handleAdminLogout} style={{background: 'hsl(0, 60%, 50%)', color: '#fff', borderColor: 'transparent'}}>
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            )}
          </div>
        )}
      </nav>

      {/* Main Sections */}
      {page === 'home' && (
        <>
          {/* Hero Section */}
          <header id="home" className="hero-section">
            <div className="hero-content">
              <div className="hero-tagline">
                <Sparkles size={14} />
                <span>100% Organic & Chemical-Free Sleep</span>
              </div>
              <h1 className="hero-title">
                Traditional <span>Ilavam Panju</span> Mattresses Handcrafted for You
              </h1>
              <p className="hero-desc">
                Experience Chennai's premium silk cotton mattresses and pillows. Breathable, hypoallergenic, keeping you naturally cool throughout hot nights. Custom tailored to fit any bed size.
              </p>
              
              <div className="hero-stats">
                <div className="stat-item">
                  <span className="stat-value">4.8★</span>
                  <span className="stat-label">132 Google Reviews</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">15+</span>
                  <span className="stat-label">Years of Experience</span>
                </div>
              </div>
              
              <div className="hero-actions">
                <a href="#calculator" className="btn-primary">
                  <span>Custom Size Calculator</span>
                  <ArrowRight size={16} />
                </a>
                <a href="#products" className="btn-secondary">
                  <ShoppingBag size={16} />
                  <span>Browse Catalog</span>
                </a>
              </div>
            </div>
            
            <div className="hero-image-container">
              <div className="hero-image-wrapper">
                <img 
                  src="https://images.unsplash.com/photo-1540518614846-7eded433c457?w=600&auto=format&fit=crop&q=80" 
                  alt="Elegant bedroom containing a pure cotton mattress" 
                />
                
                <div className="floating-badge">
                  <div className="floating-badge-icon">
                    <Award size={20} />
                  </div>
                  <div className="floating-badge-text">
                    <h4>Direct from Maker</h4>
                    <p>Prices lower than retail stores</p>
                  </div>
                </div>
              </div>
            </div>
          </header>

          {/* Interactive Calculator Section */}
          <section id="calculator" className="calculator-section">
            <div className="section-header">
              <span className="section-tag">Interactive Planner</span>
              <h2 className="section-title">Design Your Custom Bed Size</h2>
              <p className="section-desc">
                We design and stitch custom-sized mattresses. Use the sliders below to adjust the length, width, and thickness of your cot, select cotton quality, and see an instant price estimate!
              </p>
            </div>
            
            <div className="calculator-card">
              {/* Sliders Control Panel */}
              <div className="calculator-controls">
                <div className="control-group">
                  <div className="control-label">
                    <span>Length (Inches)</span>
                    <span>{length} in ({Math.round(length/12 * 10)/10} ft)</span>
                  </div>
                  <input 
                    type="range" min="30" max="96" value={length} 
                    onChange={(e) => setLength(parseInt(e.target.value))} 
                    className="slider-input" 
                  />
                </div>
                
                <div className="control-group">
                  <div className="control-label">
                    <span>Width (Inches)</span>
                    <span>{width} in ({Math.round(width/12 * 10)/10} ft)</span>
                  </div>
                  <input 
                    type="range" min="20" max="96" value={width} 
                    onChange={(e) => setWidth(parseInt(e.target.value))} 
                    className="slider-input" 
                  />
                </div>
                
                <div className="control-group">
                  <div className="control-label">
                    <span>Thickness (Inches)</span>
                    <span>{thickness} in</span>
                  </div>
                  <input 
                    type="range" min="2" max="10" value={thickness} 
                    onChange={(e) => setThickness(parseInt(e.target.value))} 
                    className="slider-input" 
                  />
                </div>
                
                <div className="control-group">
                  <label className="control-label">Choose Mattress Fill Material</label>
                  <div className="radio-group">
                    <div 
                      className={`radio-card ${material === 'standard-cotton' ? 'active' : ''}`}
                      onClick={() => setMaterial('standard-cotton')}
                    >
                      <h4>Pure Silk Cotton</h4>
                      <p>Standard quality, long-lasting natural firm support</p>
                    </div>
                    <div 
                      className={`radio-card ${material === 'premium-kapok' ? 'active' : ''}`}
                      onClick={() => setMaterial('premium-kapok')}
                    >
                      <h4>Premium Ilavam Panju</h4>
                      <p>Super-fine organic Kapok. Pure, extra cool & plush feel</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3D Box Renderer Visualizer */}
              <div className="calculator-visualizer">
                <div className="mattress-3d-scene">
                  <div className="mattress-3d" style={{
                    // Map sliders to CSS dimensions
                    width: `${80 + (width / 96) * 120}px`,
                    height: `${100 + (length / 96) * 110}px`,
                    '--depth-offset': `${2 + (thickness / 10) * 28}px`
                  }}>
                    {/* Top Face */}
                    <div className="face top" style={{
                      width: '100%',
                      height: '100%'
                    }} />
                    
                    {/* Front Face */}
                    <div className="face front" style={{
                      width: '100%',
                      height: `${2 + (thickness / 10) * 28}px`,
                      bottom: 0,
                      left: 0
                    }} />
                    
                    {/* Side Face */}
                    <div className="face side" style={{
                      width: `${2 + (thickness / 10) * 28}px`,
                      height: '100%',
                      right: 0,
                      top: 0
                    }} />
                    
                    {/* Shadow underneath */}
                    <div className="shadow-plane" style={{
                      width: '100%',
                      height: '100%',
                      bottom: '-5px',
                      left: '-5px'
                    }} />
                  </div>
                </div>
                
                <div className="price-display">
                  <h3>Estimated Cost</h3>
                  <div className="price-val">₹{estimatedPrice}</div>
                  <p style={{fontSize: '0.8rem', color: 'var(--text-muted)'}}>*Prices exclude home delivery outside Chennai.</p>
                </div>
                
                <div className="calc-action-btns">
                  <a href={getWhatsAppLink()} target="_blank" rel="noreferrer" className="btn-primary" style={{justifyContent: 'center'}}>
                    <MessageSquare size={16} />
                    <span>Order via WhatsApp</span>
                  </a>
                  <button onClick={() => setShowInquiryModal(true)} className="btn-secondary" style={{justifyContent: 'center'}}>
                    <Send size={16} />
                    <span>Callback Request</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Organic Materials Details Section */}
          <section className="materials-section">
            <div className="section-header" style={{margin: '0 auto'}}>
              <span className="section-tag">Pure & Eco-Friendly</span>
              <h2 className="section-title">Why Choose Ilavam Panju (Silk Cotton)?</h2>
              <p className="section-desc">
                Unlike synthetic memory foam mattresses that retain body heat and contain chemical off-gassing, our traditional mattresses offer unique, nature-inspired benefits:
              </p>
            </div>
            
            <div className="features-grid">
              <div className="feature-card">
                <div className="feature-icon-wrapper">
                  <Sparkles size={24} />
                </div>
                <h3>100% Breathable & Cool</h3>
                <p>Kapok fibers hollow structures trap air pockets naturally. This prevents heat retention, ensuring sweat-free, cool, and comfortable sleeping conditions in high temperatures.</p>
              </div>
              
              <div className="feature-card">
                <div className="feature-icon-wrapper">
                  <Award size={24} />
                </div>
                <h3>Allergy & Dust-Mite Free</h3>
                <p>Naturally repellant to mold, bacteria, and dust mites. No toxic chemicals or synthetic fire retardants are used in our mattress preparation.</p>
              </div>
              
              <div className="feature-card">
                <div className="feature-icon-wrapper">
                  <ShoppingBag size={24} />
                </div>
                <h3>Perfect Spinal Support</h3>
                <p>Unlike saggy synthetic beds, silk cotton mattresses offer a medium-firm supportive surface that aligns your back properly, recommended widely for back pain relief.</p>
              </div>
            </div>
          </section>

          {/* Product Catalog Section */}
          <section id="products" className="products-section">
            <div className="section-header">
              <span className="section-tag">Our Products</span>
              <h2 className="section-title">Shop Pillows & Standard Mattresses</h2>
              <p className="section-desc">
                Browse our range of ready-made organic mattresses and pillows crafted using finest quality fabric and materials.
              </p>
            </div>
            
            <div className="products-grid">
              {products.map(p => (
                <div key={p.id} className="product-card">
                  <div className="product-img-wrapper">
                    <img src={p.image_url || 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=500'} alt={p.name} />
                  </div>
                  <div className="product-info">
                    <span className="product-tag">{p.category}</span>
                    <h3 className="product-name">{p.name}</h3>
                    <p className="product-desc">{p.description}</p>
                    <div className="product-footer">
                      <span className="product-price">{p.base_price > 0 ? `₹${p.base_price}` : 'Custom Price'}</span>
                      <a 
                        href={`https://wa.me/916379095634?text=${encodeURIComponent(`Hello! I want to inquire about the product: ${p.name} (${p.base_price > 0 ? 'Rs. ' + p.base_price : 'Custom size request'}).`)}`}
                        target="_blank" rel="noreferrer" className="product-btn"
                      >
                        Enquire
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Customer Reviews Section */}
          <section id="reviews" className="reviews-section">
            <div className="section-header">
              <span className="section-tag">Customer Feedback</span>
              <h2 className="section-title">Loved by Chennai Families</h2>
              <p className="section-desc">
                Over 130 local reviews with a 4.8-star average rating. Real opinions from customers who ordered custom mattresses:
              </p>
            </div>
            
            <div className="reviews-summary-card">
              <div className="rating-big">
                <h2>4.8</h2>
                <div className="stars-big">★★★★★</div>
                <p>132 reviews</p>
              </div>
              <div className="rating-bars">
                <div className="bar-row">
                  <span>5 star</span>
                  <div className="bar-bg"><div className="bar-fill" style={{width: '92%'}} /></div>
                  <span>92%</span>
                </div>
                <div className="bar-row">
                  <span>4 star</span>
                  <div className="bar-bg"><div className="bar-fill" style={{width: '6%'}} /></div>
                  <span>6%</span>
                </div>
                <div className="bar-row">
                  <span>3 star</span>
                  <div className="bar-bg"><div className="bar-fill" style={{width: '2%'}} /></div>
                  <span>2%</span>
                </div>
                <div className="bar-row">
                  <span>2 star</span>
                  <div className="bar-bg"><div className="bar-fill" style={{width: '0%'}} /></div>
                  <span>0%</span>
                </div>
                <div className="bar-row">
                  <span>1 star</span>
                  <div className="bar-bg"><div className="bar-fill" style={{width: '0%'}} /></div>
                  <span>0%</span>
                </div>
              </div>
            </div>

            <div className="reviews-grid">
              <div className="review-card">
                <div className="review-header">
                  <div className="reviewer-info">
                    <div className="reviewer-avatar">SE</div>
                    <div className="reviewer-name">
                      <h4>SRINIVASAN E M</h4>
                      <p>Local Google User</p>
                    </div>
                  </div>
                  <div className="review-stars">★★★★★</div>
                </div>
                <p className="review-text">
                  "Ordered 1 cotton mattress for my own bed size last week. Received a mattress of exactly same size. Quality was very good."
                </p>
                <div className="owner-reply">
                  <h5>Owner Reply</h5>
                  <p>Thank you for your valuable feedback. Keep shopping with us 🙂</p>
                </div>
              </div>

              <div className="review-card">
                <div className="review-header">
                  <div className="reviewer-info">
                    <div className="reviewer-avatar">NS</div>
                    <div className="reviewer-name">
                      <h4>Nandini Saravana</h4>
                      <p>Online Customer</p>
                    </div>
                  </div>
                  <div className="review-stars">★★★★★</div>
                </div>
                <p className="review-text">
                  "I ordered this mattress through an online advertisement I found via a Google search. The product was delivered exactly as per the scheduled date, and the delivery support was very good throughout. The mattress quality is top-notch!"
                </p>
                <div className="owner-reply">
                  <h5>Owner Reply</h5>
                  <p>Thank you for your valuable feedback. Enjoy your sleep!</p>
                </div>
              </div>

              <div className="review-card">
                <div className="review-header">
                  <div className="reviewer-info">
                    <div className="reviewer-avatar">AE</div>
                    <div className="reviewer-name">
                      <h4>Ahalya E</h4>
                      <p>Local Guide · 18 reviews</p>
                    </div>
                  </div>
                  <div className="review-stars">★★★★★</div>
                </div>
                <p className="review-text">
                  "We always use ilavampanju mattress in our family for years. It is naturally breathable n doesn't cause any allergies. Found this seller on Google, and placed online order. Customized Queen size Mattress was delivered neatly packed. Quality is very good. Very happy with the purchase."
                </p>
              </div>
            </div>
          </section>

          {/* Contact Details & Inquiry Form */}
          <section id="contact" className="contact-section">
            <div className="contact-container">
              {/* Left Side: Info */}
              <div className="contact-info-panel">
                <h2>Our Mattress Store</h2>
                <p>Stop by our workshop in Madipakkam or order online. We customize the thickness and fabrics based on your interest.</p>
                
                <div className="info-items-list">
                  <div className="info-item">
                    <div className="info-item-icon"><MapPin size={18} /></div>
                    <div className="info-item-text">
                      <h4>Store Address</h4>
                      <p>13, Ganesh Nagar 3rd Main Rd, near Jayachandran Mahal, Iyappa Nagar, Madipakkam, Chennai, Tamil Nadu 600091</p>
                    </div>
                  </div>
                  
                  <div className="info-item">
                    <div className="info-item-icon"><Phone size={18} /></div>
                    <div className="info-item-text">
                      <h4>Call / WhatsApp</h4>
                      <p>63790 95634</p>
                    </div>
                  </div>

                  <div className="info-item">
                    <div className="info-item-icon"><Clock size={18} /></div>
                    <div className="info-item-text">
                      <h4>Working Hours</h4>
                      <p>Open 24 hours, Monday to Sunday</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Side: Form */}
              <div className="contact-form-panel">
                <h3>Submit Callback Request</h3>
                <p style={{color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem'}}>Interested? Send us your phone number, and we'll call you back with details.</p>
                
                <form onSubmit={submitContactForm} className="form-grid">
                  <div>
                    <input 
                      type="text" placeholder="Your Name" required className="form-input"
                      value={contactForm.name} onChange={(e) => setContactForm({...contactForm, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <input 
                      type="tel" placeholder="Phone Number" required className="form-input"
                      value={contactForm.phone} onChange={(e) => setContactForm({...contactForm, phone: e.target.value})}
                    />
                  </div>
                  <div className="form-group-full">
                    <input 
                      type="email" placeholder="Email Address (Optional)" className="form-input"
                      value={contactForm.email} onChange={(e) => setContactForm({...contactForm, email: e.target.value})}
                    />
                  </div>
                  <div className="form-group-full">
                    <textarea 
                      placeholder="Specify size constraints, custom requests, or general queries..." required className="form-input"
                      value={contactForm.notes} onChange={(e) => setContactForm({...contactForm, notes: e.target.value})}
                    />
                  </div>
                  <div className="form-group-full">
                    <button type="submit" className="btn-primary" style={{width: '100%', justifyContent: 'center'}}>
                      <Send size={16} />
                      <span>Submit Request</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </section>

          {/* Calculator Callback Inquiry Modal */}
          {showInquiryModal && (
            <div className="modal-overlay">
              <div className="modal-content">
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                  <h3>Mattress Callback Request</h3>
                  <button onClick={() => setShowInquiryModal(false)} style={{background: 'none', color: 'var(--text-muted)', fontSize: '1.5rem'}}><X size={20}/></button>
                </div>
                <p style={{fontSize: '0.85rem', color: 'var(--text-muted)'}}>
                  Requesting: Custom Mattress ({length}x{width}x{thickness} in). Estimate price: <strong>₹{estimatedPrice}</strong>.
                </p>
                <form onSubmit={submitCalcInquiry} style={{display: 'flex', flexDirection: 'column', gap: '1.25rem'}}>
                  <input 
                    type="text" placeholder="Name" required className="form-input"
                    value={calcInquiry.name} onChange={(e) => setCalcInquiry({...calcInquiry, name: e.target.value})}
                  />
                  <input 
                    type="tel" placeholder="Phone Number" required className="form-input"
                    value={calcInquiry.phone} onChange={(e) => setCalcInquiry({...calcInquiry, phone: e.target.value})}
                  />
                  <input 
                    type="email" placeholder="Email Address (Optional)" className="form-input"
                    value={calcInquiry.email} onChange={(e) => setCalcInquiry({...calcInquiry, email: e.target.value})}
                  />
                  <textarea 
                    placeholder="Any custom fabric color preference or delivery details..." className="form-input"
                    value={calcInquiry.notes} onChange={(e) => setCalcInquiry({...calcInquiry, notes: e.target.value})}
                  />
                  <button type="submit" className="btn-primary" style={{justifyContent: 'center'}}>Submit Callback Inquiry</button>
                </form>
              </div>
            </div>
          )}

          {/* Footer */}
          <footer className="footer">
            <div className="footer-grid">
              <div className="footer-brand">
                <h3 className="footer-brand-logo">Nagarathinam <span>Mattresses</span></h3>
                <p>Chennai's trusted destination for organic kapok/cotton beds, and pillows. Providing natural sleep for generations.</p>
              </div>
              <div className="footer-links">
                <h4>Browse</h4>
                <ul>
                  <li><a href="#home">Home</a></li>
                  <li><a href="#calculator">Custom Calculator</a></li>
                  <li><a href="#products">Ready-Made Products</a></li>
                </ul>
              </div>
              <div className="footer-links">
                <h4>Legal / Support</h4>
                <ul>
                  <li><a href="#contact">Contact Support</a></li>
                  <li><a href="https://wa.me/916379095634" target="_blank" rel="noreferrer">WhatsApp Chat</a></li>
                  <li>Identified as Women-Owned</li>
                </ul>
              </div>
              <div className="footer-links">
                <h4>Location</h4>
                <p style={{fontSize: '0.85rem', color: 'hsl(210, 10%, 70%)'}}>
                  13, Ganesh Nagar 3rd Main Rd, Madipakkam, Chennai - 600091.<br/>
                  Near Jayachandran Mahal.
                </p>
              </div>
            </div>
            <div className="footer-bottom">
              <p>&copy; {new Date().getFullYear()} Nagarathinam Mattresses. All rights reserved. Handcrafted in Chennai, India.</p>
            </div>
          </footer>
        </>
      )}

      {/* Admin Login View */}
      {page === 'login' && (
        <div className="admin-login-container">
          <form onSubmit={handleAdminLogin} className="admin-login-card">
            <h2>Admin Console</h2>
            <div style={{display: 'flex', flexDirection: 'column', gap: '0.5rem'}}>
              <label style={{fontSize: '0.85rem', fontWeight: 600}}>Username</label>
              <input 
                type="text" required className="form-input" 
                value={adminUsername} onChange={(e) => setAdminUsername(e.target.value)}
              />
            </div>
            <div style={{display: 'flex', flexDirection: 'column', gap: '0.5rem'}}>
              <label style={{fontSize: '0.85rem', fontWeight: 600}}>Password</label>
              <input 
                type="password" required className="form-input" 
                value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary" style={{justifyContent: 'center', marginTop: '0.5rem'}}>
              <Shield size={16} />
              <span>Login to Dashboard</span>
            </button>
          </form>
        </div>
      )}

      {/* Admin Dashboard View */}
      {page === 'admin' && isAdminLoggedIn && (
        <div className="admin-dashboard-container">
          <div className="admin-header">
            <div>
              <h1 style={{fontSize: '2rem'}}>Admin Dashboard</h1>
              <p style={{color: 'var(--text-muted)', fontSize: '0.9rem'}}>Manage store products, calculator settings, and client inquiries.</p>
            </div>
            
            <div className="admin-tabs">
              <button 
                className={`admin-tab-btn ${adminTab === 'inquiries' ? 'active' : ''}`}
                onClick={() => setAdminTab('inquiries')}
              >
                <MessageSquare size={16} />
                <span>Inquiries ({inquiries.length})</span>
              </button>
              <button 
                className={`admin-tab-btn ${adminTab === 'products' ? 'active' : ''}`}
                onClick={() => setAdminTab('products')}
              >
                <ShoppingBag size={16} />
                <span>Store Catalog</span>
              </button>
              <button 
                className={`admin-tab-btn ${adminTab === 'settings' ? 'active' : ''}`}
                onClick={() => setAdminTab('settings')}
              >
                <Shield size={16} />
                <span>Price Multipliers</span>
              </button>
            </div>
          </div>

          {/* Tab 1: Inquiries Table */}
          {adminTab === 'inquiries' && (
            <div className="admin-card">
              <div className="admin-card-header">
                <h3>Customer Callback Inquiries</h3>
                <button onClick={fetchInquiries} className="btn-secondary" style={{padding: '0.5rem 1rem', fontSize: '0.85rem'}}>Refresh List</button>
              </div>
              
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Name</th>
                    <th>Phone</th>
                    <th>Item Ordered / Details</th>
                    <th>Dimensions (L x W x H)</th>
                    <th>Est Price</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {inquiries.length === 0 ? (
                    <tr>
                      <td colSpan="8" style={{textAlign: 'center', padding: '3rem'}}>No inquiries received yet.</td>
                    </tr>
                  ) : (
                    inquiries.map(inq => (
                      <tr key={inq.id}>
                        <td>{new Date(inq.created_at).toLocaleDateString()}</td>
                        <td><strong>{inq.customer_name}</strong></td>
                        <td><a href={`tel:${inq.customer_phone}`} style={{color: 'var(--primary)'}}>{inq.customer_phone}</a></td>
                        <td>
                          <div>{inq.item_type}</div>
                          {inq.custom_notes && <div style={{fontSize: '0.75rem', fontStyle: 'italic', color: 'var(--text-muted)', marginTop: '0.2rem'}}>{inq.custom_notes}</div>}
                        </td>
                        <td>{inq.size_length ? `${inq.size_length}" x ${inq.size_width}" x ${inq.size_thickness}"` : 'Standard'}</td>
                        <td><strong>{inq.estimated_price > 0 ? `₹${inq.estimated_price}` : 'Contact'}</strong></td>
                        <td>
                          <span className={`status-badge ${inq.status.toLowerCase()}`}>{inq.status}</span>
                        </td>
                        <td>
                          <select 
                            value={inq.status} 
                            onChange={(e) => handleUpdateInquiryStatus(inq.id, e.target.value)}
                            className="action-select"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Contacted">Contacted</option>
                            <option value="Completed">Completed</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Tab 2: Products Catalog CRUD */}
          {adminTab === 'products' && (
            <div className="admin-card">
              <div className="admin-card-header">
                <h3>Manage Catalog Products</h3>
                <button onClick={openAddProductModal} className="btn-primary" style={{padding: '0.5rem 1rem', fontSize: '0.85rem'}}>
                  <Plus size={16} />
                  <span>Add Product</span>
                </button>
              </div>

              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Product Name</th>
                    <th>Category</th>
                    <th>Base Price</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p.id}>
                      <td>
                        <img src={p.image_url || 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=100'} alt="" style={{width: '60px', height: '40px', objectFit: 'cover', borderRadius: '4px'}} />
                      </td>
                      <td>
                        <strong>{p.name}</strong>
                        <div style={{fontSize: '0.75rem', color: 'var(--text-muted)', maxWidth: '350px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{p.description}</div>
                      </td>
                      <td>{p.category}</td>
                      <td>₹{p.base_price}</td>
                      <td>{p.is_available ?? true ? 'Available' : 'Unavailable'}</td>
                      <td>
                        <div style={{display: 'flex', gap: '0.5rem'}}>
                          <button onClick={() => openEditProductModal(p)} className="admin-btn" style={{padding: '0.3rem 0.6rem'}}><Edit size={14}/></button>
                          <button onClick={() => deleteProduct(p.id)} className="admin-btn" style={{padding: '0.3rem 0.6rem', color: '#cc3333'}}><Trash2 size={14}/></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Tab 3: Setting pricing rules */}
          {adminTab === 'settings' && (
            <div className="settings-grid">
              <div className="admin-card">
                <h3>Custom Mattress Calculator Parameters</h3>
                <p style={{color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '2rem'}}>Adjust the core multiplier coefficients used to calculate user mattress estimates on the storefront.</p>
                
                <div className="settings-list">
                  <div className="settings-item">
                    <div className="settings-item-info">
                      <h4>Price per Sq Inch (Base)</h4>
                      <p>Multiplier calculated against length * width.</p>
                    </div>
                    <input 
                      type="number" step="0.05" className="form-input" style={{padding: '0.4rem'}}
                      value={calcSettings.price_per_sq_inch} 
                      onChange={(e) => setCalcSettings({...calcSettings, price_per_sq_inch: parseFloat(e.target.value)})}
                    />
                    <button onClick={() => handleUpdateSetting('price_per_sq_inch', calcSettings.price_per_sq_inch)} className="btn-primary" style={{padding: '0.4rem 0.8rem', fontSize: '0.8rem'}}>Update</button>
                  </div>

                  <div className="settings-item">
                    <div className="settings-item-info">
                      <h4>Standard Cotton Multiplier</h4>
                      <p>Cost scale factor for standard silk cotton.</p>
                    </div>
                    <input 
                      type="number" step="0.1" className="form-input" style={{padding: '0.4rem'}}
                      value={calcSettings.price_multiplier_cotton} 
                      onChange={(e) => setCalcSettings({...calcSettings, price_multiplier_cotton: parseFloat(e.target.value)})}
                    />
                    <button onClick={() => handleUpdateSetting('price_multiplier_cotton', calcSettings.price_multiplier_cotton)} className="btn-primary" style={{padding: '0.4rem 0.8rem', fontSize: '0.8rem'}}>Update</button>
                  </div>

                  <div className="settings-item">
                    <div className="settings-item-info">
                      <h4>Premium Kapok Multiplier</h4>
                      <p>Cost scale factor for finest organic ilavam panju.</p>
                    </div>
                    <input 
                      type="number" step="0.1" className="form-input" style={{padding: '0.4rem'}}
                      value={calcSettings.price_multiplier_premium} 
                      onChange={(e) => setCalcSettings({...calcSettings, price_multiplier_premium: parseFloat(e.target.value)})}
                    />
                    <button onClick={() => handleUpdateSetting('price_multiplier_premium', calcSettings.price_multiplier_premium)} className="btn-primary" style={{padding: '0.4rem 0.8rem', fontSize: '0.8rem'}}>Update</button>
                  </div>

                  <div className="settings-item">
                    <div className="settings-item-info">
                      <h4>Thickness Surcharge (per inch)</h4>
                      <p>INR added per inch of thickness per 36" width.</p>
                    </div>
                    <input 
                      type="number" className="form-input" style={{padding: '0.4rem'}}
                      value={calcSettings.price_per_inch_thickness} 
                      onChange={(e) => setCalcSettings({...calcSettings, price_per_inch_thickness: parseInt(e.target.value)})}
                    />
                    <button onClick={() => handleUpdateSetting('price_per_inch_thickness', calcSettings.price_per_inch_thickness)} className="btn-primary" style={{padding: '0.4rem 0.8rem', fontSize: '0.8rem'}}>Update</button>
                  </div>

                  <div className="settings-item">
                    <div className="settings-item-info">
                      <h4>Minimum Shipping / Admin Fee</h4>
                      <p>Added to all custom quote requests.</p>
                    </div>
                    <input 
                      type="number" className="form-input" style={{padding: '0.4rem'}}
                      value={calcSettings.min_shipping_fee} 
                      onChange={(e) => setCalcSettings({...calcSettings, min_shipping_fee: parseInt(e.target.value)})}
                    />
                    <button onClick={() => handleUpdateSetting('min_shipping_fee', calcSettings.min_shipping_fee)} className="btn-primary" style={{padding: '0.4rem 0.8rem', fontSize: '0.8rem'}}>Update</button>
                  </div>
                </div>
              </div>

              <div className="admin-card">
                <h3>Pricing Formula Guide</h3>
                <p style={{color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem'}}>Estimates are calculated using standard mechanical mattress volumes:</p>
                <div style={{background: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: '8px', fontFamily: 'monospace', fontSize: '0.85rem'}}>
                  Area = Length * Width<br/>
                  BaseMaterialCost = Area * PricePerSqInch * FillMultiplier<br/>
                  ThicknessCost = Thickness * ThicknessSurcharge * (Width / 36)<br/>
                  TotalEst = BaseMaterialCost + ThicknessCost + ShippingFee
                </div>
                <h4 style={{marginTop: '2rem', marginBottom: '0.5rem'}}>Verification Example:</h4>
                <ul style={{fontSize: '0.85rem', color: 'var(--text-muted)', paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.4rem'}}>
                  <li>Cot Size: 72" x 36" (Single)</li>
                  <li>Thickness: 4 inches</li>
                  <li>Material: Premium Kapok (Multiplier: 1.4)</li>
                  <li>Base Area: 72 * 36 = 2592 sq.in</li>
                  <li>Base Cost: 2592 * 1.25 * 1.4 = ₹4,536</li>
                  <li>Thickness Surcharge: 4 * 150 * (36/36) = ₹600</li>
                  <li>Shipping fee: ₹300</li>
                  <li>Calculated Total: 4536 + 600 + 300 = ₹5,436 (Rounded to ₹5,450)</li>
                </ul>
              </div>
            </div>
          )}

          {/* Product CRUD Modal */}
          {showProductModal && (
            <div className="modal-overlay">
              <div className="modal-content">
                <div style={{display: 'flex', justifyBetween: 'space-between', alignItems: 'center'}}>
                  <h3>{editingProduct ? 'Edit Catalog Product' : 'Add New Product'}</h3>
                  <button onClick={() => setShowProductModal(false)} style={{background: 'none', color: 'var(--text-muted)', fontSize: '1.5rem'}}><X size={20}/></button>
                </div>
                <form onSubmit={submitProductForm} style={{display: 'flex', flexDirection: 'column', gap: '1.25rem'}}>
                  <div style={{display: 'flex', flexDirection: 'column', gap: '0.25rem'}}>
                    <label style={{fontSize: '0.8rem', fontWeight: 600}}>Product Name</label>
                    <input 
                      type="text" required className="form-input"
                      value={productForm.name} onChange={(e) => setProductForm({...productForm, name: e.target.value})}
                    />
                  </div>

                  <div style={{display: 'flex', flexDirection: 'column', gap: '0.25rem'}}>
                    <label style={{fontSize: '0.8rem', fontWeight: 600}}>Category</label>
                    <select 
                      className="form-input"
                      value={productForm.category} onChange={(e) => setProductForm({...productForm, category: e.target.value})}
                    >
                      <option value="Mattress">Mattress</option>
                      <option value="Pillow">Pillow</option>
                      <option value="Bed Frame">Bed Frame</option>
                      <option value="Custom Bed">Custom Bed</option>
                    </select>
                  </div>

                  <div style={{display: 'flex', flexDirection: 'column', gap: '0.25rem'}}>
                    <label style={{fontSize: '0.8rem', fontWeight: 600}}>Base Price (₹)</label>
                    <input 
                      type="number" required className="form-input"
                      value={productForm.base_price} onChange={(e) => setProductForm({...productForm, base_price: parseFloat(e.target.value)})}
                    />
                  </div>

                  <div style={{display: 'flex', flexDirection: 'column', gap: '0.25rem'}}>
                    <label style={{fontSize: '0.8rem', fontWeight: 600}}>Image URL</label>
                    <input 
                      type="text" className="form-input"
                      value={productForm.image_url} onChange={(e) => setProductForm({...productForm, image_url: e.target.value})}
                    />
                  </div>

                  <div style={{display: 'flex', flexDirection: 'column', gap: '0.25rem'}}>
                    <label style={{fontSize: '0.8rem', fontWeight: 600}}>Description</label>
                    <textarea 
                      required className="form-input" style={{minHeight: '80px'}}
                      value={productForm.description} onChange={(e) => setProductForm({...productForm, description: e.target.value})}
                    />
                  </div>

                  <div className="modal-actions" style={{marginTop: '0.5rem'}}>
                    <button type="button" onClick={() => setShowProductModal(false)} className="btn-secondary">Cancel</button>
                    <button type="submit" className="btn-primary">Save Product</button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
