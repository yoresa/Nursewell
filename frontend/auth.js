const apiBaseUrl = "https://vhjkpji3z2.execute-api.eu-west-2.amazonaws.com/prod";

document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const isLogin = params.get('login');
    const type = params.get('type');

    const formTitle = document.getElementById('formTitle');
    const submitBtn = document.getElementById('submitBtn');

    if (isLogin) {
        formTitle.textContent = "Login to Nursewell";
        submitBtn.textContent = "Login";
    } else if (type === "client") {
        formTitle.textContent = "Client Registration";
        submitBtn.textContent = "Register as Client";
    } else if (type === "staff") {
        formTitle.textContent = "Staff Registration";
        submitBtn.textContent = "Register as Staff";
    }

    const form = document.getElementById('authForm');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const errorMsg = document.getElementById('errorMsg');
        errorMsg.textContent = "";

        const formData = {
            email: document.querySelector('#email').value,
            password: document.querySelector('#password').value,
            type: type || (isLogin ? "login" : "unknown")
        };

        try {
            const res = await fetch(apiBaseUrl + "/auth", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });

            if (!res.ok) throw new Error("Network error");
            const result = await res.json();
            alert(JSON.stringify(result));
        } catch (err) {
            errorMsg.textContent = "Network or server error. Try again.";
        }
    });
});
