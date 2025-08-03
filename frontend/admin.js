const apiBaseUrl = "https://vhjkpji3z2.execute-api.eu-west-2.amazonaws.com/prod";

// Show Password toggle
document.addEventListener("DOMContentLoaded", () => {
  const showAdminPassword = document.getElementById("showAdminPassword");
  if (showAdminPassword) {
    showAdminPassword.addEventListener("change", () => {
      const pwd = document.getElementById("adminPassword");
      pwd.type = showAdminPassword.checked ? "text" : "password";
    });
  }

  // Admin Login
  const loginForm = document.getElementById("adminLoginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("adminEmail").value;
      const password = document.getElementById("adminPassword").value;
      const errorMessage = document.getElementById("adminError");

      try {
        const res = await fetch(`${apiBaseUrl}/admin-login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password })
        });

        if (!res.ok) throw new Error("Login failed");

        const data = await res.json();
        localStorage.setItem("adminToken", data.token);
        window.location.href = "admin-dashboard.html";
      } catch (err) {
        errorMessage.textContent = "Invalid credentials or network error.";
      }
    });
  }
});

// Functions for dashboard actions
async function addJobCategory() {
  const token = localStorage.getItem("adminToken");
  const category = document.getElementById("newCategory").value;
  if (!category) return alert("Enter a category");
  
  await fetch(`${apiBaseUrl}/admin/job-categories`, {
    method: "POST",
    headers: { 
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({ category })
  });
  alert("Category added!");
}

async function updateMinRate() {
  const token = localStorage.getItem("adminToken");
  const minRate = document.getElementById("minRate").value;
  await fetch(`${apiBaseUrl}/admin/min-rate`, {
    method: "POST",
    headers: { 
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({ minRate })
  });
  alert("Minimum rate updated!");
}

async function updateTerms() {
  const token = localStorage.getItem("adminToken");
  const clientTerms = document.getElementById("clientTerms").value;
  const staffTerms = document.getElementById("staffTerms").value;
  
  await fetch(`${apiBaseUrl}/admin/terms`, {
    method: "POST",
    headers: { 
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({ clientTerms, staffTerms })
  });
  alert("Terms updated!");
}

async function updateSocialLinks() {
  const token = localStorage.getItem("adminToken");
  const links = {
    facebook: document.getElementById("facebookLink").value,
    x: document.getElementById("xLink").value,
    tiktok: document.getElementById("tiktokLink").value,
    whatsapp: document.getElementById("whatsappLink").value
  };

  await fetch(`${apiBaseUrl}/admin/social-links`, {
    method: "POST",
    headers: { 
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify(links)
  });
  alert("Social links updated!");
}

function logoutAdmin() {
  localStorage.removeItem("adminToken");
  window.location.href = "admin-login.html";
}
