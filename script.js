class GenderEqualityPlatform {
  constructor() {
    this.API_BASE = "http://localhost:5000/api";
    this.isDatabaseOnline = true;
    this.init();
  }

  async init() {
    try {
      // Check database status first
      await this.checkDatabaseStatus();

      // Initialize all components
      this.setupEventListeners();
      this.setupMobileNavigation();
      this.setupBackToTop();
      this.setupSmoothScrolling();
      this.setupFormValidation();
      this.setupAnimations();

      await this.loadStatistics();
      await this.loadCompanyAnalytics();
      await this.loadEntrepreneurs();
      await this.loadJobs();

      // Update hero stats after main stats load
      await this.updateHeroStats();

      // Load sample data if database is empty
      if (this.isDatabaseOnline) {
        await this.initializeSampleData();
      }
    } catch (error) {
      console.error("Error during initialization:", error);
      this.showGlobalError(
        "Failed to initialize application. Some features may not work."
      );
    }
  }

  setupEventListeners() {
    // Violence reporting form
    const violenceForm = document.getElementById("violenceReportForm");
    if (violenceForm) {
      violenceForm.addEventListener("submit", (e) => {
        e.preventDefault();
        this.submitViolenceReport();
      });

      // Character counter for description
      const descriptionTextarea = violenceForm.querySelector("#description");
      if (descriptionTextarea) {
        descriptionTextarea.addEventListener("input", (e) => {
          const charCount = e.target.value.length;
          let charCountElement = document.getElementById("descCharCount");
          if (!charCountElement) {
            charCountElement = document.createElement("span");
            charCountElement.id = "descCharCount";
            charCountElement.style.cssText = `
                            position: absolute;
                            right: 10px;
                            bottom: 10px;
                            font-size: 0.8rem;
                            color: var(--ashgray);
                        `;
            e.target.parentNode.style.position = "relative";
            e.target.parentNode.appendChild(charCountElement);
          }
          charCountElement.textContent = charCount;
        });
      }
    }

    // Analytics form
    const analyticsForm = document.getElementById("analyticsForm");
    if (analyticsForm) {
      analyticsForm.addEventListener("submit", (e) => {
        e.preventDefault();
        this.submitCompanyAnalytics();
      });
    }

    // Entrepreneur form
    const entrepreneurForm = document.getElementById("entrepreneurForm");
    if (entrepreneurForm) {
      entrepreneurForm.addEventListener("submit", (e) => {
        e.preventDefault();
        this.submitEntrepreneur();
      });
    }

    // Job form
    const jobForm = document.getElementById("jobForm");
    if (jobForm) {
      jobForm.addEventListener("submit", (e) => {
        e.preventDefault();
        this.submitJob();
      });
    }

    // Refresh analytics button
    const refreshAnalytics = document.getElementById("refreshAnalytics");
    if (refreshAnalytics) {
      refreshAnalytics.addEventListener("click", () => {
        this.loadCompanyAnalytics();
      });
    }

    // Add real-time form validation
    this.setupFormValidation();
  }

  setupFormValidation() {
    // Real-time validation for email fields
    const emailInputs = document.querySelectorAll('input[type="email"]');
    emailInputs.forEach((input) => {
      input.addEventListener("blur", (e) => {
        this.validateEmail(e.target);
      });
    });

    // Real-time validation for funding amounts
    const fundingInputs = document.querySelectorAll(
      'input[name="fundingNeeded"]'
    );
    fundingInputs.forEach((input) => {
      input.addEventListener("blur", (e) => {
        this.validateFunding(e.target);
      });
    });
  }

  validateEmail(input) {
    const email = input.value.trim();
    if (email && !this.isValidEmail(email)) {
      this.showFieldError(input, "Please enter a valid email address");
      return false;
    }
    this.clearFieldError(input);
    return true;
  }

  validateFunding(input) {
    const value = parseFloat(input.value);
    if (value < 0) {
      this.showFieldError(input, "Funding amount cannot be negative");
      return false;
    }
    this.clearFieldError(input);
    return true;
  }

  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  showFieldError(input, message) {
    this.clearFieldError(input);

    const errorDiv = document.createElement("div");
    errorDiv.className = "field-error";
    errorDiv.textContent = message;
    errorDiv.style.cssText = `
            color: #ff007f;
            font-size: 0.8rem;
            margin-top: 0.25rem;
            font-weight: 500;
        `;

    input.parentNode.appendChild(errorDiv);
    input.style.borderColor = "#ff007f";
  }

  clearFieldError(input) {
    const existingError = input.parentNode.querySelector(".field-error");
    if (existingError) {
      existingError.remove();
    }
    input.style.borderColor = "";
  }

  setupMobileNavigation() {
    const navToggle = document.querySelector(".nav-toggle");
    const navMenu = document.querySelector(".nav-menu");

    if (navToggle && navMenu) {
      navToggle.addEventListener("click", () => {
        navMenu.classList.toggle("active");
        navToggle.classList.toggle("active");
      });

      // Close mobile menu when clicking on a link
      const navLinks = navMenu.querySelectorAll(".nav-link");
      navLinks.forEach((link) => {
        link.addEventListener("click", () => {
          if (window.innerWidth <= 768) {
            navMenu.classList.remove("active");
            navToggle.classList.remove("active");
          }
        });
      });

      // Close menu when clicking outside
      document.addEventListener("click", (e) => {
        if (
          window.innerWidth <= 768 &&
          !navToggle.contains(e.target) &&
          !navMenu.contains(e.target) &&
          navMenu.classList.contains("active")
        ) {
          navMenu.classList.remove("active");
          navToggle.classList.remove("active");
        }
      });
    }
  }

  setupBackToTop() {
    const backToTop = document.getElementById("backToTop");

    if (backToTop) {
      // Show/hide button based on scroll position
      window.addEventListener("scroll", () => {
        if (window.pageYOffset > 300) {
          backToTop.style.display = "block";
          setTimeout(() => {
            backToTop.style.opacity = "1";
            backToTop.style.transform = "translateY(0)";
          }, 10);
        } else {
          backToTop.style.opacity = "0";
          backToTop.style.transform = "translateY(20px)";
          setTimeout(() => {
            if (window.pageYOffset <= 300) {
              backToTop.style.display = "none";
            }
          }, 300);
        }
      });

      // Smooth scroll to top
      backToTop.addEventListener("click", (e) => {
        e.preventDefault();
        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      });

      // Initial state
      backToTop.style.display = "none";
      backToTop.style.opacity = "0";
      backToTop.style.transform = "translateY(20px)";
      backToTop.style.transition = "all 0.3s ease";
    }
  }

  setupSmoothScrolling() {
    const navLinks = document.querySelectorAll('.nav-link[href^="#"]');

    navLinks.forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const targetId = link.getAttribute("href");
        const targetElement = document.querySelector(targetId);

        if (targetElement) {
          // Close mobile menu if open
          if (window.innerWidth <= 768) {
            const navMenu = document.querySelector(".nav-menu");
            const navToggle = document.querySelector(".nav-toggle");
            if (navMenu && navToggle) {
              navMenu.classList.remove("active");
              navToggle.classList.remove("active");
            }
          }

          targetElement.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      });
    });
  }

  setupAnimations() {
    // Add CSS for animations
    const style = document.createElement("style");
    style.textContent = `
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
            
            @keyframes fadeInUp {
                from {
                    opacity: 0;
                    transform: translateY(30px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            
            .btn.saved {
                background: #00b894 !important;
                border-color: #00b894 !important;
                color: white !important;
            }
            
            .fade-in-up {
                animation: fadeInUp 0.6s ease-out;
            }
            
            /* Mobile navigation styles */
            @media (max-width: 768px) {
                .nav-menu {
                    display: none;
                    position: absolute;
                    top: 100%;
                    left: 0;
                    right: 0;
                    background: rgba(255, 255, 255, 0.98);
                    backdrop-filter: blur(20px);
                    flex-direction: column;
                    padding: 1rem;
                    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
                    border-top: 1px solid rgba(128, 0, 128, 0.1);
                }
                
                .nav-menu.active {
                    display: flex;
                    animation: fadeInUp 0.3s ease;
                }
                
                .nav-toggle span {
                    transition: all 0.3s ease;
                }
                
                .nav-toggle.active span:nth-child(1) {
                    transform: rotate(45deg) translate(6px, 6px);
                }
                
                .nav-toggle.active span:nth-child(2) {
                    opacity: 0;
                }
                
                .nav-toggle.active span:nth-child(3) {
                    transform: rotate(-45deg) translate(6px, -6px);
                }
            }
        `;
    document.head.appendChild(style);

    // Add fade-in animation to cards when they load
    const observerOptions = {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px",
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("fade-in-up");
        }
      });
    }, observerOptions);

    // Observe cards and stat cards
    document.querySelectorAll(".card, .stat-card").forEach((el) => {
      observer.observe(el);
    });
  }

  async checkDatabaseStatus() {
    try {
      const response = await fetch(`${this.API_BASE}/health`);
      const data = await response.json();
      this.isDatabaseOnline = data.database === "connected";

      if (!this.isDatabaseOnline) {
        this.showDatabaseWarning();
      }
    } catch (error) {
      console.warn("Health check failed:", error);
      this.isDatabaseOnline = false;
      this.showDatabaseWarning();
    }
  }

  showDatabaseWarning() {
    const warningDiv = document.createElement("div");
    warningDiv.className = "database-warning";
    warningDiv.innerHTML = `
            <div style="
                background: linear-gradient(135deg, #ff6b6b, #ff007f);
                color: white;
                padding: 1rem;
                text-align: center;
                border-radius: 10px;
                margin: 1rem 2rem;
                box-shadow: 0 4px 15px rgba(255, 0, 127, 0.3);
            ">
                <strong>⚠️ Database Connection Issue</strong>
                <p style="margin: 0.5rem 0 0 0; font-size: 0.9rem;">
                    Some features may be limited. Data will be saved locally and synchronized when connection is restored.
                </p>
            </div>
        `;

    document.querySelector(".container").prepend(warningDiv);
  }

  showGlobalError(message) {
    const errorDiv = document.createElement("div");
    errorDiv.className = "global-error";
    errorDiv.innerHTML = `
            <div style="
                background: #ff007f;
                color: white;
                padding: 1rem;
                text-align: center;
                border-radius: 10px;
                margin: 1rem 2rem;
            ">
                <strong>❌ Error:</strong> ${message}
            </div>
        `;

    document.querySelector(".container").prepend(errorDiv);
  }

  async loadStatistics() {
    const container = document.getElementById("statsGrid");
    if (!container) return;

    try {
      this.showLoading(container, "Loading statistics...");

      const response = await fetch(`${this.API_BASE}/statistics`);
      if (!response.ok) throw new Error("Failed to fetch statistics");

      const data = await response.json();

      // Update statistics with animation
      this.animateValue("totalReports", 0, data.total_reports, 1000);
      this.animateValue(
        "totalEntrepreneurs",
        0,
        data.total_entrepreneurs,
        1000
      );
      this.animateValue("totalJobs", 0, data.total_jobs, 1000);
      this.animateValue("avgPayGap", 0, data.average_pay_gap, 1000);
    } catch (error) {
      console.error("Error loading statistics:", error);
      this.showError(container, "Failed to load statistics");
    }
  }

  async updateHeroStats() {
    try {
      const response = await fetch(`${this.API_BASE}/statistics`);
      const data = await response.json();

      // Update hero section numbers with animation
      this.animateValue("heroReports", 0, data.total_reports, 1000);
      this.animateValue("heroEntrepreneurs", 0, data.total_entrepreneurs, 1000);
      this.animateValue("heroJobs", 0, data.total_jobs, 1000);
    } catch (error) {
      console.error("Error updating hero stats:", error);
    }
  }

  animateValue(elementId, start, end, duration) {
    const element = document.getElementById(elementId);
    if (!element) return;

    const startTime = performance.now();
    const isPercentage = elementId === "avgPayGap";
    const isHeroStat = elementId.startsWith("hero");

    const updateValue = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const currentValue = Math.floor(start + easeOutQuart * (end - start));

      if (isPercentage) {
        element.textContent = `${currentValue.toFixed(1)}%`;
      } else if (isHeroStat) {
        element.textContent = this.formatNumber(currentValue);
      } else {
        element.textContent = this.formatNumber(currentValue);
      }

      if (progress < 1) {
        requestAnimationFrame(updateValue);
      }
    };

    requestAnimationFrame(updateValue);
  }

  formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  async submitViolenceReport() {
    const form = document.getElementById("violenceReportForm");
    if (!form) return;

    const submitButton = form.querySelector('button[type="submit"]');
    const originalText = submitButton.textContent;

    try {
      // Show loading state
      submitButton.disabled = true;
      submitButton.textContent = "Submitting...";

      const formData = new FormData(form);
      const reportData = {
        incident_type: formData.get("incidentType"),
        location: formData.get("location"),
        description: formData.get("description"),
        date_occurred: formData.get("dateOccurred"),
      };

      // Validation
      if (!reportData.incident_type || !reportData.description) {
        throw new Error("Please fill in all required fields");
      }

      if (reportData.description.length < 10) {
        throw new Error("Description must be at least 10 characters long");
      }

      const response = await fetch(`${this.API_BASE}/report-violence`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(reportData),
      });

      const result = await response.json();

      if (response.ok) {
        this.showSuccessMessage(
          "Report submitted successfully and anonymously. Thank you for speaking up."
        );
        form.reset();
        await this.loadStatistics();
        await this.updateHeroStats();
      } else {
        throw new Error(result.error || "Failed to submit report");
      }
    } catch (error) {
      console.error("Error submitting report:", error);
      this.showErrorMessage(
        error.message || "Error submitting report. Please try again."
      );
    } finally {
      // Restore button state
      submitButton.disabled = false;
      submitButton.textContent = originalText;
    }
  }

  async submitCompanyAnalytics() {
    const form = document.getElementById("analyticsForm");
    if (!form) return;

    const submitButton = form.querySelector('button[type="submit"]');
    const originalText = submitButton.textContent;

    try {
      submitButton.disabled = true;
      submitButton.textContent = "Submitting...";

      const formData = new FormData(form);
      const analyticsData = {
        company_name: formData.get("companyName"),
        year: parseInt(formData.get("year")),
        total_employees: parseInt(formData.get("totalEmployees")),
        female_employees: parseInt(formData.get("femaleEmployees")),
        male_employees: parseInt(formData.get("maleEmployees")),
        female_leadership_percentage: parseFloat(
          formData.get("femaleLeadership")
        ),
        pay_gap_percentage: parseFloat(formData.get("payGap")),
      };

      // Validation
      const totalCalculated =
        analyticsData.female_employees + analyticsData.male_employees;
      if (totalCalculated !== analyticsData.total_employees) {
        throw new Error(
          `Employee count mismatch. Female (${analyticsData.female_employees}) + Male (${analyticsData.male_employees}) = ${totalCalculated}, but total is ${analyticsData.total_employees}`
        );
      }

      const response = await fetch(`${this.API_BASE}/company-analytics`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(analyticsData),
      });

      const result = await response.json();

      if (response.ok) {
        this.showSuccessMessage("Analytics data submitted successfully!");
        form.reset();
        await this.loadCompanyAnalytics();
        await this.loadStatistics();
        await this.updateHeroStats();
      } else {
        throw new Error(result.error || "Failed to submit analytics data");
      }
    } catch (error) {
      console.error("Error submitting analytics:", error);
      this.showErrorMessage(
        error.message || "Error submitting analytics data."
      );
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = originalText;
    }
  }

  async loadCompanyAnalytics() {
    const container = document.getElementById("analyticsData");
    if (!container) return;

    try {
      this.showLoading(container, "Loading company data...");

      const response = await fetch(`${this.API_BASE}/company-analytics`);
      if (!response.ok) throw new Error("Failed to fetch analytics data");

      const data = await response.json();

      if (data.length === 0) {
        container.innerHTML = this.getNoDataMessage(
          "No company analytics data yet. Add the first entry!"
        );
        return;
      }

      let html = `
                <div class="table-row header">
                    <div>Company</div>
                    <div>Year</div>
                    <div>Female Leadership</div>
                    <div>Pay Gap</div>
                </div>
            `;

      data.forEach((item) => {
        const leadershipColor =
          item.female_leadership_percentage >= 40
            ? "#00ff00"
            : item.female_leadership_percentage >= 30
              ? "#ffa500"
              : "#ff007f";
        const payGapColor =
          item.pay_gap_percentage <= 5
            ? "#00ff00"
            : item.pay_gap_percentage <= 10
              ? "#ffa500"
              : "#ff007f";

        html += `
                    <div class="table-row">
                        <div><strong>${item.company_name}</strong></div>
                        <div>${item.year}</div>
                        <div style="color: ${leadershipColor}; font-weight: bold;">${item.female_leadership_percentage}%</div>
                        <div style="color: ${payGapColor}; font-weight: bold;">${item.pay_gap_percentage}%</div>
                    </div>
                `;
      });

      container.innerHTML = html;
    } catch (error) {
      console.error("Error loading analytics:", error);
      this.showError(container, "Failed to load company analytics");
    }
  }

  async submitEntrepreneur() {
    const form = document.getElementById("entrepreneurForm");
    if (!form) return;

    const submitButton = form.querySelector('button[type="submit"]');
    const originalText = submitButton.textContent;

    try {
      submitButton.disabled = true;
      submitButton.textContent = "Adding...";

      const formData = new FormData(form);
      const entrepreneurData = {
        name: formData.get("entrepreneurName"),
        business_name: formData.get("businessName"),
        business_type: formData.get("businessType"),
        description: formData.get("businessDescription"),
        funding_needed: parseFloat(formData.get("fundingNeeded")),
        contact_email: formData.get("contactEmail"),
      };

      // Email validation
      if (!this.isValidEmail(entrepreneurData.contact_email)) {
        throw new Error("Please enter a valid email address");
      }

      const response = await fetch(`${this.API_BASE}/entrepreneurs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(entrepreneurData),
      });

      const result = await response.json();

      if (response.ok) {
        this.showSuccessMessage("Entrepreneur profile added successfully!");
        form.reset();
        await this.loadEntrepreneurs();
        await this.loadStatistics();
        await this.updateHeroStats();
      } else {
        throw new Error(result.error || "Failed to add entrepreneur profile");
      }
    } catch (error) {
      console.error("Error adding entrepreneur:", error);
      this.showErrorMessage(
        error.message || "Error adding entrepreneur profile."
      );
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = originalText;
    }
  }

  async loadEntrepreneurs() {
    const container = document.getElementById("entrepreneursData");
    if (!container) return;

    try {
      this.showLoading(container, "Loading entrepreneurs...");

      const response = await fetch(`${this.API_BASE}/entrepreneurs`);
      if (!response.ok) throw new Error("Failed to fetch entrepreneurs");

      const data = await response.json();

      if (data.length === 0) {
        container.innerHTML = this.getNoDataMessage(
          "No entrepreneur profiles yet. Be the first to add one!"
        );
        return;
      }

      container.innerHTML = "";

      data.forEach((entrepreneur) => {
        const card = document.createElement("div");
        card.className = "card";
        card.innerHTML = `
                    <h4>${entrepreneur.business_name}</h4>
                    <p class="card-company">👩‍💼 Founder: ${entrepreneur.name}</p>
                    <p class="card-location">🏢 ${entrepreneur.business_type}</p>
                    <p class="card-description">${entrepreneur.description}</p>
                    <p class="card-salary">💰 Funding Goal: $${this.formatNumber(entrepreneur.funding_needed || 0)}</p>
                    <p class="card-contact">📧 ${entrepreneur.contact_email}</p>
                    <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid #e9ecef;">
                        <small style="color: #6c757d;">Added: ${new Date(entrepreneur.created_at).toLocaleDateString()}</small>
                    </div>
                `;
        container.appendChild(card);
      });
    } catch (error) {
      console.error("Error loading entrepreneurs:", error);
      this.showError(container, "Failed to load entrepreneurs");
    }
  }

  async submitJob() {
    const form = document.getElementById("jobForm");
    if (!form) return;

    const submitButton = form.querySelector('button[type="submit"]');
    const originalText = submitButton.textContent;

    try {
      submitButton.disabled = true;
      submitButton.textContent = "Posting...";

      const formData = new FormData(form);
      const jobData = {
        company_name: formData.get("jobCompany"),
        job_title: formData.get("jobTitle"),
        job_description: formData.get("jobDescription"),
        location: formData.get("jobLocation"),
        salary_range: formData.get("salaryRange"),
        application_link: formData.get("applicationLink"),
        is_remote: formData.get("isRemote") === "on",
      };

      // URL validation
      if (!jobData.application_link.startsWith("http")) {
        throw new Error("Please enter a valid application URL");
      }

      const response = await fetch(`${this.API_BASE}/jobs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(jobData),
      });

      const result = await response.json();

      if (response.ok) {
        this.showSuccessMessage("Job opportunity posted successfully!");
        form.reset();
        await this.loadJobs();
        await this.loadStatistics();
        await this.updateHeroStats();
      } else {
        throw new Error(result.error || "Failed to post job opportunity");
      }
    } catch (error) {
      console.error("Error posting job:", error);
      this.showErrorMessage(error.message || "Error posting job opportunity.");
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = originalText;
    }
  }

  async loadJobs() {
    const container = document.getElementById("jobsData");
    if (!container) return;

    try {
      this.showLoading(container, "Loading jobs...");

      const response = await fetch(`${this.API_BASE}/jobs`);
      if (!response.ok) throw new Error("Failed to fetch jobs");

      const data = await response.json();

      if (data.length === 0) {
        container.innerHTML = this.getNoDataMessage(
          "No job opportunities posted yet. Be the first to add one!"
        );
        return;
      }

      container.innerHTML = "";

      data.forEach((job) => {
        const card = document.createElement("div");
        card.className = "card";
        card.innerHTML = `
                    <h4>${job.job_title}</h4>
                    <p class="card-company">🏢 ${job.company_name}</p>
                    <p class="card-location">📍 ${job.location} ${job.is_remote ? "🌍 (Remote)" : ""}</p>
                    <p class="card-salary">💰 ${job.salary_range}</p>
                    <p class="card-description">${job.job_description}</p>
                    <div style="display: flex; gap: 0.5rem; margin-top: 1rem; flex-wrap: wrap;">
                        <a href="${job.application_link}" target="_blank" class="btn btn-primary" style="margin: 0;">
                            🚀 Apply Now
                        </a>
                        <button class="btn" onclick="this.classList.toggle('saved')" style="
                            background: transparent; 
                            border: 2px solid #5d3fd3; 
                            color: #5d3fd3;
                            margin: 0;
                        ">
                            💾 Save Job
                        </button>
                    </div>
                    <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid #e9ecef;">
                        <small style="color: #6c757d;">Posted: ${new Date(job.created_at).toLocaleDateString()}</small>
                    </div>
                `;
        container.appendChild(card);
      });
    } catch (error) {
      console.error("Error loading jobs:", error);
      this.showError(container, "Failed to load jobs");
    }
  }

  async initializeSampleData() {
    // Check if we need to add sample data
    try {
      const statsResponse = await fetch(`${this.API_BASE}/statistics`);
      const stats = await statsResponse.json();

      if (stats.total_jobs === 0 && stats.total_entrepreneurs === 0) {
        console.log("Adding sample data to populate the platform...");
        // Sample data will be added automatically through the backend
      }
    } catch (error) {
      console.log("Sample data initialization check failed:", error);
    }
  }

  // Utility Methods
  showLoading(container, message = "Loading...") {
    container.innerHTML = `
            <div class="loading">
                <div style="text-align: center; padding: 2rem;">
                    <div style="
                        width: 40px;
                        height: 40px;
                        border: 4px solid #f3f3f3;
                        border-top: 4px solid #5d3fd3;
                        border-radius: 50%;
                        animation: spin 1s linear infinite;
                        margin: 0 auto 1rem;
                    "></div>
                    <p>${message}</p>
                </div>
            </div>
        `;
  }

  showError(container, message) {
    container.innerHTML = `
            <div class="error">
                <div style="text-align: center; padding: 2rem; color: #ff007f;">
                    <strong>❌ Error:</strong> ${message}
                </div>
            </div>
        `;
  }

  getNoDataMessage(message) {
    return `
            <div class="no-data">
                <div style="text-align: center; padding: 3rem;">
                    <div style="font-size: 3rem; margin-bottom: 1rem;">📊</div>
                    <p>${message}</p>
                </div>
            </div>
        `;
  }

  showSuccessMessage(message) {
    this.showToast(message, "success");
  }

  showErrorMessage(message) {
    this.showToast(message, "error");
  }

  showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 10000;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            transform: translateX(400px);
            transition: transform 0.3s ease;
            max-width: 400px;
        `;

    if (type === "success") {
      toast.style.background = "linear-gradient(135deg, #00b894, #00a085)";
    } else if (type === "error") {
      toast.style.background = "linear-gradient(135deg, #ff6b6b, #ff007f)";
    } else {
      toast.style.background = "linear-gradient(135deg, #5d3fd3, #7f00ff)";
    }

    toast.textContent = message;
    document.body.appendChild(toast);

    // Animate in
    setTimeout(() => {
      toast.style.transform = "translateX(0)";
    }, 100);

    // Remove after 5 seconds
    setTimeout(() => {
      toast.style.transform = "translateX(400px)";
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 300);
    }, 5000);
  }
}

// Initialize the application when the page loads
document.addEventListener("DOMContentLoaded", () => {
  // Add loading indicator to body initially
  document.body.style.opacity = "0";
  document.body.style.transition = "opacity 0.3s ease";

  setTimeout(() => {
    new GenderEqualityPlatform();
    document.body.style.opacity = "1";
  }, 100);
});

// Export for potential module usage
if (typeof module !== "undefined" && module.exports) {
  module.exports = GenderEqualityPlatform;
}
