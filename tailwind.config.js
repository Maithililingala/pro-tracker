/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // Custom gym aesthetic colors if needed, though standard Tailwind colors are great.
                // We'll use slate/zinc for dark mode and emerald/violet for accents as requested.
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'], // Assuming Inter is available or falls back
            }
        },
    },
    plugins: [],
}
