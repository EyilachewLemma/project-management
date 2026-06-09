export const verifyEmailTemplate = (name: string,verificationUrl: string) => {
  return `
    <h2>Welcome ${name}</h2>

    <p>
      Thank you for registering.
    </p>

    <p>
      Please verify your email by clicking the button below.
    </p>

    <a
      href="${verificationUrl}"
      style="
        display:inline-block;
        padding:12px 20px;
        background:#2563eb;
        color:white;
        text-decoration:none;
        border-radius:6px;
      "
    >
      Verify Email
    </a>

    <p>
      If you did not create this account,
      please ignore this email.
    </p>
  `;
};