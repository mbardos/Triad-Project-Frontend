'use client';

import React, {useState, useEffect, createContext} from 'react';
import { useRouter } from 'next/navigation';

const UserContext = createContext({});

interface User {
    email: string
}

export default function AuthorizeView( props: {children: React.ReactNode})
{
    const [authorized, setAuthorized] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(true);
    let emptyUser: User = { email: ""}

    const [user, setUser] = useState(emptyUser);

    const router = useRouter();


    useEffect(() => {
        let retryCount = 1;
        let maxRetries = 10;
        let delay: number = 1000;

        function wait(delay: number) {
            return new Promise((resolve) => setTimeout(resolve, delay))
        }

        async function fetchWithRetry(getEmailUrl: string, options: any) {
            try {
                let response = await fetch(getEmailUrl, options);

                if (response.status == 200) {
                    console.log("Authorized");

                    let j: any = await response.json();

                    console.log("UserEmail: ", j.email);

                    setUser({email: j.email});
                    setAuthorized(true);
                    return response;
                } else if (response.status == 401){
                    console.log("Unauthorized");
                    return response;
                } else{
                    throw new Error("" + response.status);
                }
            } catch (error) {
                retryCount++;

                if (retryCount > maxRetries){
                    throw error
                } else {
                    await wait (delay);
                    return fetchWithRetry(getEmailUrl, options);
                }
            }
        }

        const getEmailApiEndpoint = process.env.NEXT_PUBLIC_GET_USER_EMAIL_API_ENDPOINT;

        if(!getEmailApiEndpoint){
            console.log("Ping API endpoint not configured");
            return;
        }

        fetchWithRetry(getEmailApiEndpoint,{
            method: "GET",
            credentials: 'include'
        }).catch((error) => {
            console.log(error.message)
        }).finally(() => {
            setLoading(false);
        });
    }, []);

    if (loading){
        return (
            <>
                <p>Loading...</p>
            </>
        )
    }
    else{
        if (authorized && !loading) {
            return (
                <>
                    <UserContext.Provider value={user}>{props.children}</UserContext.Provider>
                </>
            )
        } else {
            return (
                <>
                     <div className="p-6">
                        <button
                        onClick={() => router.push('/login')}
                        className="mb-6 text-indigo-600 hover:text-indigo-800 hover:underline font-semibold text-sm"
                        >
                        ← Return to Login Page
                        </button>
                    </div>           
                </>
            )
        }
    }
}