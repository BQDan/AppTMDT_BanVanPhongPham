
import { useState, useEffect } from "react";

export default function BackToTop() {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setVisible(window.scrollY > 300);
        };

        window.addEventListener("scroll", handleScroll);
        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    if (!visible) return null;

    return (
        <button
            type="button"
            aria-label="Về đầu trang"
            onClick={() => window.scrollTo({
                top: 0,
                behavior: "smooth"
            })}
            style={{
                position: "fixed",
                bottom: "25px",
                right: "25px",
                width: "45px",
                height: "45px",
                borderRadius: "50%",
                background: "#174c86",
                color: "white",
                border: "none",
                fontSize: "24px",
                cursor: "pointer",
                zIndex: 999
            }}
        >
            ↑
        </button>
    );
}