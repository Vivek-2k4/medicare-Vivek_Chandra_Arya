import {
  Activity,
  ArrowRight,
  CalendarCheck,
  Clock,
  HeartPulse,
  Menu,
  ShieldCheck,
  Stethoscope,
  Users,
  UserRound,
  Pill,
  Microscope,
  Phone,
  Star,
  CheckCircle2,
} from "lucide-react";

import "../App.css";

function App() {
  const services = [
    {
      icon: HeartPulse,
      title: "Cardiology",
      description:
        "Expert heart care with advanced diagnostics and personalized treatment.",
    },
    {
      icon: Stethoscope,
      title: "General Medicine",
      description:
        "Comprehensive healthcare for your everyday medical needs.",
    },
    {
      icon: Pill,
      title: "Pharmacy",
      description:
        "Access prescribed medicines and manage your medication easily.",
    },
    {
      icon: Microscope,
      title: "Laboratory",
      description:
        "Accurate diagnostic testing with modern laboratory facilities.",
    },
  ];

  const features = [
    "Experienced medical professionals",
    "Easy online appointment booking",
    "Secure patient health records",
    "Modern diagnostic facilities",
  ];

  return (
    <div className="app">

      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-container">

          <a href="#" className="brand">
            <div className="brand-icon">
              <HeartPulse size={25} />
            </div>
            <span>Medi<span className="brand-highlight">Care</span></span>
          </a>

          <div className="nav-links">
            <a href="#" className="active">Home</a>
            <a href="#services">Services</a>
            <a href="#about">About Us</a>
            <a href="#contact">Contact</a>
          </div>

          <div className="nav-actions">
            <a href="/login" className="login-btn">
              Login
            </a>
            <a href="/register" className="primary-btn nav-cta">
              Get Started <ArrowRight size={16} />
            </a>
          </div>

          <button className="mobile-menu" aria-label="Open menu">
            <Menu size={25} />
          </button>

        </div>
      </nav>


      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-container">

          <div className="hero-content">

            <div className="hero-badge">
              <span className="badge-dot"></span>
              Your Health, Our Priority
            </div>

            <h1>
              Healthcare That
              <br />
              Puts <span>You First.</span>
            </h1>

            <p className="hero-description">
              Experience smarter healthcare with MediCare.
              Connect with experienced doctors, manage appointments,
              and take control of your health journey.
            </p>

            <div className="hero-actions">
              <a href="/register" className="primary-btn hero-btn">
                Book an Appointment
                <ArrowRight size={18} />
              </a>

              <a href="#services" className="secondary-btn">
                Explore Services
              </a>
            </div>

            <div className="hero-trust">
              <div className="trust-icon">
                <ShieldCheck size={22} />
              </div>
              <div>
                <strong>Trusted Healthcare</strong>
                <p>Quality care you can count on.</p>
              </div>
            </div>

          </div>

          <div className="hero-visual">

            <div className="hero-image-placeholder">
              <div className="medical-icon">
                <HeartPulse size={110} strokeWidth={1.2} />
              </div>

              <div className="floating-card appointment-card">
                <div className="floating-icon">
                  <CalendarCheck size={22} />
                </div>
                <div>
                  <strong>Easy Appointments</strong>
                  <p>Book anytime, anywhere</p>
                </div>
              </div>

              <div className="floating-card doctor-card">
                <div className="doctor-avatar">
                  <UserRound size={25} />
                </div>
                <div>
                  <strong>Expert Doctors</strong>
                  <p>Care you can trust</p>
                </div>
                <CheckCircle2 className="verified-icon" size={19} />
              </div>

              <div className="hero-decoration decoration-one"></div>
              <div className="hero-decoration decoration-two"></div>
            </div>

          </div>

        </div>
      </section>


      {/* Statistics */}
      <section className="stats-section">
        <div className="stats-container">

          <div className="stat-item">
            <div className="stat-icon"><Users size={23} /></div>
            <div>
              <h3>Expert Care</h3>
              <p>Qualified Professionals</p>
            </div>
          </div>

          <div className="stat-item">
            <div className="stat-icon"><Clock size={23} /></div>
            <div>
              <h3>24/7 Access</h3>
              <p>Healthcare Information</p>
            </div>
          </div>

          <div className="stat-item">
            <div className="stat-icon"><ShieldCheck size={23} /></div>
            <div>
              <h3>Secure Records</h3>
              <p>Your Privacy Matters</p>
            </div>
          </div>

          <div className="stat-item">
            <div className="stat-icon"><Activity size={23} /></div>
            <div>
              <h3>Better Health</h3>
              <p>Patient-Centered Care</p>
            </div>
          </div>

        </div>
      </section>


      {/* Services */}
      <section className="services-section" id="services">

        <div className="section-heading">
          <span className="section-label">OUR SERVICES</span>
          <h2>Healthcare Services <span>For Everyone</span></h2>
          <p>
            Comprehensive medical services designed to make
            quality healthcare accessible and convenient.
          </p>
        </div>

        <div className="services-grid">

          {services.map((service, index) => {
            const Icon = service.icon;

            return (
              <div className="service-card" key={index}>
                <div className="service-icon">
                  <Icon size={28} />
                </div>

                <h3>{service.title}</h3>

                <p>{service.description}</p>

                <a href="/login" className="service-link">
                  Learn More <ArrowRight size={16} />
                </a>
              </div>
            );
          })}

        </div>

      </section>


      {/* About */}
      <section className="about-section" id="about">

        <div className="about-container">

          <div className="about-visual">
            <div className="about-icon">
              <HeartPulse size={100} strokeWidth={1.2} />
            </div>

            <div className="about-rating">
              <Star size={19} fill="currentColor" />
              <div>
                <strong>Patient First</strong>
                <p>Care beyond expectations</p>
              </div>
            </div>
          </div>

          <div className="about-content">

            <span className="section-label">WHY MEDICARE?</span>

            <h2>
              Making Healthcare
              <span> Simpler & Smarter.</span>
            </h2>

            <p>
              MediCare brings patients and healthcare professionals
              together through a unified digital platform.
              Our goal is to simplify hospital operations while
              delivering a better patient experience.
            </p>

            <div className="feature-list">
              {features.map((feature, index) => (
                <div className="feature-item" key={index}>
                  <CheckCircle2 size={19} />
                  <span>{feature}</span>
                </div>
              ))}
            </div>

            <a href="/register" className="primary-btn about-btn">
              Get Started <ArrowRight size={17} />
            </a>

          </div>

        </div>

      </section>


      {/* CTA */}
      <section className="cta-section" id="contact">
        <div className="cta-container">

          <div>
            <span>YOUR HEALTH MATTERS</span>
            <h2>Ready to take charge of your health?</h2>
            <p>
              Join MediCare and experience a smarter way
              to manage your healthcare.
            </p>
          </div>

          <a href="/register" className="cta-button">
            Create Your Account <ArrowRight size={18} />
          </a>

        </div>
      </section>


      {/* Footer */}
      <footer className="footer">

        <div className="footer-container">

          <div className="footer-brand">
            <a href="#" className="brand">
              <div className="brand-icon">
                <HeartPulse size={23} />
              </div>
              <span>Medi<span className="brand-highlight">Care</span></span>
            </a>

            <p>
              Smarter healthcare, better experiences.
              Your health is our priority.
            </p>
          </div>

          <div className="footer-contact">
            <h4>Contact Us</h4>
            <p><Phone size={16} /> Contact our healthcare team</p>
            <p><CalendarCheck size={16} /> Book your appointment online</p>
          </div>

        </div>

        <div className="footer-bottom">
          © 2026 MediCare. All rights reserved.
        </div>

      </footer>

    </div>
  );
}

export default App;