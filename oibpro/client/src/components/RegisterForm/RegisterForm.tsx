import "./RegisterForm.css";

import { useState } from "react";
import { registerUser } from "../../api/auth";

export default function Register() {
    const [form, setForm] = useState({
        username: "",
        password: "",
        email: "",
        firstName: "",
        lastName: "",
        role: "",
    });

    const [error, setError] = useState("");

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleRegister = async () => {
        const res = await registerUser(form);

        if (res.message === "Uspešna registracija.") {
            alert("Registracija OK!");
        } else {
            setError(res.message);
        }
    };

    return (
        <div className="register-container">
            <h2>Registracija</h2>

            <input name="username" placeholder="Korisničko ime" onChange={handleChange} />
            <input name="password" placeholder="Lozinka" type="password" onChange={handleChange} />
            <input name="email" placeholder="Email" onChange={handleChange} />
            <input name="firstName" placeholder="Ime" onChange={handleChange} />
            <input name="lastName" placeholder="Prezime" onChange={handleChange} />

            <select name="role" onChange={handleChange}>
                <option value="">Izaberi ulogu...</option>
                <option value="admin">Administrator</option>
                <option value="menadzer">Menadžer prodaje</option>
                <option value="prodavac">Prodavac</option>
            </select>

            {error && <p style={{ color: "red" }}>{error}</p>}

            <button onClick={handleRegister}>Registruj se</button>
        </div>
    );
}

