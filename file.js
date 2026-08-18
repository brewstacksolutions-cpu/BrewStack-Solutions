document.addEventListener("DOMContentLoaded", () => {
  // Initialize Lucide icons if present
  if (window.lucide) {
    lucide.createIcons();
  }

  // Mobile menu toggle logic
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.querySelector(".nav-links");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      navLinks.classList.toggle("active");
    });
  }

  // Contact Form Submission Handler
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");
  const submitBtn = document.getElementById("submitBtn");

  if (contactForm) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      // UI Loading State
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
      }
      
      if (formStatus) {
        formStatus.textContent = "";
        formStatus.style.color = "inherit";
      }

      // Read form input values
      const nameInput = document.getElementById("cf-name");
      const emailInput = document.getElementById("cf-email");
      const messageInput = document.getElementById("cf-message");

      const formData = {
        name: nameInput ? nameInput.value : "",
        email: emailInput ? emailInput.value : "",
        message: messageInput ? messageInput.value : ""
      };

      try {
        // Send request directly to local Express backend API endpoint
        const response = await fetch("/api/contact", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(formData)
        });

        const data = await response.json();

        if (response.ok && data.success) {
          if (formStatus) {
            formStatus.style.color = "#0ea5e9";
            formStatus.textContent = "✨ Message sent successfully!";
          }
          contactForm.reset();
        } else {
          if (formStatus) {
            formStatus.style.color = "#ef4444";
            formStatus.textContent = data.error || "Failed to send message. Please try again.";
          }
        }
      } catch (error) {
        console.error("Submission Error:", error);
        if (formStatus) {
          formStatus.style.color = "#ef4444";
          formStatus.textContent = "Server connection error. Ensure node server is running.";
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Send Message →";
        }
      }
    });
  }
});
