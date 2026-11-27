(function () {
  const contactForm = document.getElementById("contactform");
  const submitButton = document.getElementById("send-msg");
  const submitIcon = document.getElementById("send-icon");
  const status = document.getElementById("contact-status");

  if (!contactForm) {
    return;
  }

  const showStatus = (message, isError = false) => {
    if (!status) return;
    status.textContent = message;
    status.classList.remove("hidden", "text-danger", "text-muted");
    status.classList.add(isError ? "text-danger" : "text-muted");
  };

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const nameRequiredMessage = contactForm.dataset.nameRequired || "Please enter your name.";
  const emailInvalidMessage = contactForm.dataset.emailInvalid || "Please enter a valid email address.";
  const messageRequiredMessage = contactForm.dataset.messageRequired || "Please enter a message.";

  const setFieldError = (input, message) => {
    if (!input) return;

    const errorElement = document.getElementById(`${input.id}-error`);
    input.classList.add("border-danger");
    input.setAttribute("aria-invalid", "true");

    if (errorElement) {
      errorElement.textContent = message;
      errorElement.classList.remove("hidden");
    }
  };

  const clearFieldError = (input) => {
    if (!input) return;

    const errorElement = document.getElementById(`${input.id}-error`);
    input.classList.remove("border-danger");
    input.removeAttribute("aria-invalid");

    if (errorElement) {
      errorElement.textContent = "";
      errorElement.classList.add("hidden");
    }
  };

  const validateContactForm = (nameInput, emailInput, messageInput) => {
    let isValid = true;
    let firstInvalidInput = null;

    [nameInput, emailInput, messageInput].forEach((input) => {
      clearFieldError(input);
    });

    if (!nameInput?.value.trim()) {
      setFieldError(nameInput, nameRequiredMessage);
      firstInvalidInput ||= nameInput;
      isValid = false;
    }

    if (!emailInput?.value.trim() || !isValidEmail(emailInput.value.trim())) {
      setFieldError(emailInput, emailInvalidMessage);
      firstInvalidInput ||= emailInput;
      isValid = false;
    }

    if (!messageInput?.value.trim()) {
      setFieldError(messageInput, messageRequiredMessage);
      firstInvalidInput ||= messageInput;
      isValid = false;
    }

    return { isValid, firstInvalidInput };
  };

  [contactForm.querySelector("input[type='text']"), contactForm.querySelector("input[type='email']"), contactForm.querySelector("textarea")]
    .filter(Boolean)
    .forEach((input) => {
      input.addEventListener("input", () => clearFieldError(input));
    });

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const nameInput = contactForm.querySelector("input[type='text']");
    const emailInput = contactForm.querySelector("input[type='email']");
    const messageInput = contactForm.querySelector("textarea");

    const { isValid, firstInvalidInput } = validateContactForm(nameInput, emailInput, messageInput);
    if (!isValid) {
      status?.classList.add("hidden");
      firstInvalidInput?.focus();
      return;
    }

    const formAction = contactForm.dataset.formAction;
    const successMessage = contactForm.dataset.successMessage || "Thank you, your message has been sent!";
    const errorMessage = contactForm.dataset.errorMessage || "Sorry! Something went wrong.";

    if (!formAction) {
      showStatus(errorMessage, true);
      return;
    }

    submitButton.disabled = true;
    showStatus(contactForm.dataset.sendingMessage || "Sending…");
    if (submitIcon) {
      submitIcon.classList.remove("fa-paper-plane");
      submitIcon.classList.add("fa-spinner", "fa-spin");
    }

    fetch(formAction, {
      method: "POST",
      mode: "no-cors",
      body: new FormData(contactForm),
    })
      .then(() => {
        showStatus(successMessage);
        contactForm.reset();
        [nameInput, emailInput, messageInput].forEach((input) => clearFieldError(input));
      })
      .catch(() => {
        showStatus(errorMessage, true);
      })
      .finally(() => {
        submitButton.disabled = false;
        if (submitIcon) {
          submitIcon.classList.remove("fa-spinner", "fa-spin");
          submitIcon.classList.add("fa-paper-plane");
        }
      });
  });
})();
