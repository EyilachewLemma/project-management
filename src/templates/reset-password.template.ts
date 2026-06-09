
export const resetPasswordTemplate = (
  name: string,
  resetUrl: string
) => {
  return `
    <h2>Hello ${name}</h2>

    <p>
      We received a password reset request.
    </p>

    <p>
      Click the button below to reset your password.
    </p>

    <a
      href="${resetUrl}"
      style="
        display:inline-block;
        padding:12px 20px;
        background:#dc2626;
        color:white;
        text-decoration:none;
        border-radius:6px;
      "
    >
      Reset Password
    </a>

    <p>
      If you did not request this,
      please ignore this email.
    </p>
  `;
};