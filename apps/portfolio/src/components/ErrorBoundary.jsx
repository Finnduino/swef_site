import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        console.error("ThreeBackground Error:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            // Fallback UI - Cool Gradient if 3D fails
            return (
                <div className="fixed inset-0 z-0 bg-gradient-to-br from-brand-black via-[#1a1a1a] to-[#0d0d0d]">
                    <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_50%_50%,_#ff2a2a_0%,_transparent_50%)]" />
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
