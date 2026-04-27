'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import LoginInput from "./Components/LoginInput";
import LoginButton from "./Components/LoginButton";

export default function Login() {
    const [email, setEmail] = useState<string>("");
    const [password, setPassword] = useState<string>("");

    const [error, setError] = useState<string>("");
    const router = useRouter();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const {name, value} = e.target;
        if (name === "email") setEmail(value);
        if (name === "password") setPassword(value);
    };

    const handleRegisterClick = () => {
        router.push('/register/');
    }
    
    const handleSubmitClick = () =>{
    }

    const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!email || !password) {
            setError("Please fill in all fields");
        } else {
            setError("");

            const loginUrl = process.env.NEXT_PUBLIC_LOGIN_API_ENDPOINT+ "?useCookies=true";

            if (!loginUrl){
                console.log("Login API not configured.");
                setError("Login API not configured.");
                return;
            }

            fetch(loginUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: 'include',
                body: JSON.stringify({
                    email: email,
                    password: password
                }),
            })
            
                .then((data) => {
                    if (data.ok) {
                        setError("Successful Login.");
                        window.location.href = '/board';
                    }
                    else {
                        setError("Error Logging In.");
                    }
                })
                .catch((error) => {
                    console.error(error);
                    setError("Error Logging In.");
                });
        }
        
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
                <h1 className="text-3xl font-bold mb-8 text-center text-gray-900">Login</h1>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <LoginInput inputType="Email" inputValue={email} onChange={handleChange} />
                    <LoginInput inputType="Password" inputValue={password} onChange={handleChange} />
                    <div className="flex flex-col gap-4">
                        <LoginButton buttonType="Login" onRegisterClick={handleSubmitClick} />
                        <LoginButton buttonType="Register" onRegisterClick={handleRegisterClick} />
                    </div>
                </form>
                {error && <p className="mt-4 text-sm text-red-600 text-center">{error}</p>}
            </div>
        </div>
    )
}