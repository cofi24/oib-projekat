import { useState } from "react";
import { register,Role } from "../api/auth";
import "../styles/register.css";

export const RegisterPage = ({ onSwitch }: { onSwitch: () => void }) => {
  const [form, setForm] = useState({
    username: "",
    email: "",
    firstName: "",
    lastName: "",
    password: "",
    role: "" ,
    profileImage: null as string | null,
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleChange(e: any) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleRegister() {
  setError("");
  setSuccess("");

  if (!form.role) {
    setError("Please select a role");
    return;
  }

  try {
    await register({
      username: form.username,
      email: form.email,
      firstName: form.firstName,
      lastName: form.lastName,
      password: form.password,
      role: form.role as Role, 
      profileImage: form.profileImage,
    });

    setSuccess("Registracija uspešna!");
  } catch (err: any) {
    setError(err.response?.data?.message || "Greška pri registraciji");
  }
}

function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
  const file = e.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onloadend = () => {
    setForm((prev) => ({
      ...prev,
      profileImage: reader.result as string,
    }));
  };

  reader.readAsDataURL(file);
}


  return (
    <div className="auth-bg">
      <div className="auth-card">
        <h2 className="auth-title">Authentication</h2>

        <div className="auth-tabs">
          <button onClick={onSwitch}>Login</button>
          <button className="active">Register</button>
        </div>

        <input name="username" placeholder="Username" onChange={handleChange} />
        <input name="email" placeholder="Email" onChange={handleChange} />
        <input name="firstName" placeholder="First name" onChange={handleChange} />
        <input name="lastName" placeholder="Last name" onChange={handleChange} />
        <input
          type="password"
          name="password"
          placeholder="Password"
          onChange={handleChange}
        />

        <select name="role" value={form.role} onChange={handleChange} >
          <option value="" disabled hidden> Select role </option>
          <option value="SELLER">Seller</option>
          <option value="SALES_MANAGER">Sales Manager</option>
          <option value="ADMIN">Admin</option>
        </select>
        <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            />
            {form.profileImage && (
            <img
                src={form.profileImage}
                alt="Preview"
                style={{
                width: 80,
                height: 80,
                borderRadius: "50%",
                objectFit: "cover",
                marginBottom: 10,
                }}
            />
            )}

        <button className="primary-btn" onClick={handleRegister}>
          Register
        </button>

        {error && <p className="error">{error}</p>}
        {success && <p className="success">{success}</p>}
      </div>
    </div>
  );
};
