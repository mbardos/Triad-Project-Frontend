'use client';

import { useRouter } from "next/navigation";

export default function LogoutLink(props: {children: React.ReactNode}) {
    const router = useRouter();

    const handleSubmit = (e:React.MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();

        const logoutApi = process.env.NEXT_PUBLIC_LOGOUT_API_ENDPOINT;

        if (!logoutApi){
            return;
        }

        fetch(logoutApi, {
            method: "POST",
            credentials: 'include', 
            headers: {
                "Content-Type": "application/json",
            },
            body: ""
        }).then((data) => {
            if (data.ok) {
                router.push("/login/")
            }
            else{   }
        }).catch((error) => {
            console.error(error);
        })
    };

    return (
        <>
            <a href="#" onClick={handleSubmit}>{props.children}</a>
        </>
    )
}