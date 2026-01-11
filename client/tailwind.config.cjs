/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // Answer colors (Kahoot-style)
                answer: {
                    red: '#E21B3C',
                    blue: '#1368CE',
                    yellow: '#D89E00',
                    green: '#26890C'
                },
                // Game colors
                primary: '#46178F',
                secondary: '#FF6B35',
                correct: '#26890C',
                incorrect: '#E21B3C'
            },
            animation: {
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'bounce-slow': 'bounce 2s infinite'
            }
        },
    },
    plugins: [],
}
