const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
menuToggle?.addEventListener("click", () => mainNav.classList.toggle("open"));
mainNav?.querySelectorAll("a").forEach(a => a.addEventListener("click", () => mainNav.classList.remove("open")));

document.getElementById("year").textContent = new Date().getFullYear();
const dateInput = document.getElementById("preferredDate");
if (dateInput) dateInput.min = new Date().toISOString().slice(0, 10);

const form = document.getElementById("bookingForm");
const message = document.getElementById("formMessage");
form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.textContent = "Sending your request…";
  message.className = "form-message";
  const data = Object.fromEntries(new FormData(form).entries());
  try {
    const response = await fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not send your request.");
    form.reset();
    dateInput.min = new Date().toISOString().slice(0, 10);
    message.textContent = "Thank you. Your appointment request has been received. The team will contact you to confirm a time.";
    message.classList.add("success");
  } catch (error) {
    message.textContent = error.message || "Something went wrong. Please try again.";
    message.classList.add("error");
  }
});
