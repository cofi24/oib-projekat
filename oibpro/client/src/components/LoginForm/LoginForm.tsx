import "./LoginForm.css";

import { useState } from "react";
import { loginUser } from "../../api/auth";

export default function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const handleLogin = async () => {
        const res = await loginUser({ username, password });

        if (res.message === "Uspešna prijava.") {
            console.log("Ulogovan!");
            localStorage.setItem("token", res.token);
            // ovde može redirect ka glavnom ekranu
        } else {
            setError(res.message);
        }
    };

    return (
        <div className="login-container">
            <h2>Prijava</h2>

            <input
                type="text"
                placeholder="Korisničko ime"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
            />

            <input
                type="password"
                placeholder="Lozinka"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />

            {error && <p style={{ color: "red" }}>{error}</p>}

            <button onClick={handleLogin}>Prijavi se</button>
        </div>
    );
}
