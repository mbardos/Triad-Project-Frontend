'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import RegisterInput from "./Components/RegisterInput"
import RegisterButton from "./Components/RegisterButton"

export default function Login() {
    const [email, setEmail] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [confirmPassword, setConfirmPassword] = useState<string>("");

    const [error, setError] = useState<string>("");
    const router = useRouter();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const {name, value} = e.target;
        if (name === "email") setEmail(value);
        if (name === "password") setPassword(value);
        if (name === "confirmPassword") setConfirmPassword(value);
    };

    const handleLoginClick = () => {
        router.push('/login/');
    }

    const handleRegisterClick = () => {

    }

    const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!email || !password || !confirmPassword) {
            setError("Please fill in all fields");
        } else if (password !== confirmPassword) {
            setError("Passwords do not match.");
        } else {
            setError("");

            var loginUrl = process.env.NEXT_PUBLIC_REGISTER_API_ENDPOINT;

            if (!loginUrl){
                console.log("Register API not configured.");
                setError("Register API not configured.");
                return;
            }

            fetch(loginUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                }),
            })
            
                .then((data) => {
                    console.log(data)
                    if (data.ok) {
                        setError("Successful register.");
                        window.location.href = '/login';
                    }
                    else {
                        setError("Error Registering.");
                    }
                })
                .catch((error) => {
                    console.error(error);
                    setError("Error Registering.");
                });
        }
        
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
                <h1 className="text-3xl font-bold mb-8 text-center text-gray-900">Register</h1>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <RegisterInput inputType="Email" inputValue={email} onChange={handleChange} />
                    <RegisterInput inputType="Password" inputValue={password} onChange={handleChange} />
                    <RegisterInput inputType="confirmPassword" inputValue={confirmPassword} onChange={handleChange} />
                    <div className="flex flex-col gap-4">
                        <RegisterButton buttonType="Register" onLoginClick={handleRegisterClick} />
                        <RegisterButton buttonType="Login" onLoginClick={handleLoginClick} />
                    </div>
                </form>
                {error && <p className="mt-4 text-sm text-red-600 text-center">{error}</p>}
            </div>
        </div>
    )
}