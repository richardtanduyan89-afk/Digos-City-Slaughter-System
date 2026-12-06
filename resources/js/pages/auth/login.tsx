import { Form, Head, Link } from '@inertiajs/react';
import { AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/login';
import { request } from '@/routes/password';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

const SLIDES = [
    {
        src: '/assets/slaughterhouse-bg.jpg',
        alt: 'Digos City Slaughterhouse Facade',
    },
    {
        src: '/assets/slaughterhouse-slide-2.jpg',
        alt: 'Digos City Slaughterhouse Assembly',
    },
    {
        src: '/assets/slaughterhouse-slide-3.jpg',
        alt: 'Digos City Slaughterhouse Personnel',
    },
    {
        src: '/assets/slaughterhouse-slide-4.jpg',
        alt: 'Digos City Slaughterhouse Oath Taking',
    },
];

export default function Login({ status, canResetPassword }: Props) {
    const [slideIdx, setSlideIdx] = useState(0);
    const [smooth, setSmooth] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const [forgotNotice, setForgotNotice] = useState(false);
    const animatingRef = useRef(false);
    const timerRef = useRef<number | null>(null);

    const startAutoSlide = () => {
        if (timerRef.current !== null) {
            window.clearInterval(timerRef.current);
        }
        timerRef.current = window.setInterval(() => {
            if (animatingRef.current) return;
            animatingRef.current = true;
            setSmooth(true);
            setSlideIdx((prev) => prev + 1);
        }, 3800);
    };

    useEffect(() => {
        startAutoSlide();
        return () => {
            if (timerRef.current !== null) {
                window.clearInterval(timerRef.current);
            }
        };
    }, []);

    const handleTransitionEnd = () => {
        if (slideIdx === SLIDES.length) {
            setSmooth(false);
            setSlideIdx(0);
        }
        animatingRef.current = false;
    };

    const handleDotClick = (targetIndex: number) => {
        animatingRef.current = false;
        setSmooth(true);
        setSlideIdx(targetIndex);
        startAutoSlide();
    };

    const activeDot = slideIdx % SLIDES.length;

    return (
        <>
            <Head title="Digos City Slaughterhouse · Log in" />

            <div className="sh-login-card">
                {/* LEFT INSET ROUNDED VISUAL CARD */}
                <div className="sh-login-visual">
                    <div
                        className="sh-visual-slider-track"
                        onTransitionEnd={handleTransitionEnd}
                        style={{
                            transition: smooth
                                ? 'transform 0.95s cubic-bezier(0.22, 1, 0.36, 1)'
                                : 'none',
                            transform: `translate3d(-${slideIdx * 20}%, 0, 0)`,
                        }}
                    >
                        {SLIDES.map((slide) => (
                            <div className="sh-visual-slide" key={slide.src}>
                                <img src={slide.src} alt={slide.alt} />
                            </div>
                        ))}
                        <div className="sh-visual-slide" aria-hidden="true">
                            <img src={SLIDES[0].src} alt="" />
                        </div>
                    </div>

                    <div className="sh-visual-atmosphere" />

                    <div className="sh-visual-top-bar">
                        <div className="sh-visual-brand">
                            <strong>Digos City Slaughterhouse</strong>
                        </div>
                    </div>

                    <div className="sh-visual-bottom-content">
                        <h2>
                            Safe meat, always
                            <br />
                            accountable &amp; verified
                        </h2>
                        <p>Tres de Mayo, Digos City, Davao del Sur</p>

                        <div className="sh-visual-dots">
                            {SLIDES.map((slide, index) => (
                                <button
                                    key={slide.src}
                                    type="button"
                                    className={`sh-visual-dot${activeDot === index ? ' active' : ''}`}
                                    onClick={() => handleDotClick(index)}
                                    aria-label={`Slide ${index + 1}`}
                                />
                            ))}
                        </div>
                    </div>
                </div>

                {/* RIGHT WHITE LOGIN FORM PANEL */}
                <div className="sh-login-form-area">
                    <div className="sh-login-form-inner">
                        <div className="sh-panel-center-main">
                            <div className="sh-brand-header">
                                <h1>Welcome back</h1>
                                <p>
                                    Sign in to access the Digos City
                                    Slaughterhouse Management System.
                                </p>
                            </div>

                            <Form
                                {...store.form()}
                                resetOnSuccess={['password']}
                            >
                                {({ processing, errors }) => {
                                    const firstError =
                                        errors.email || errors.password;

                                    return (
                                        <>
                                            {firstError && (
                                                <div
                                                    className="sh-alert error"
                                                    role="alert"
                                                >
                                                    <AlertCircle className="h-4 w-4 shrink-0" />
                                                    <span>{firstError}</span>
                                                </div>
                                            )}

                                            {!firstError && status && (
                                                <div
                                                    className="sh-alert success"
                                                    role="status"
                                                >
                                                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                                                    <span>{status}</span>
                                                </div>
                                            )}

                                            {!firstError &&
                                                !status &&
                                                forgotNotice && (
                                                    <div
                                                        className="sh-alert success"
                                                        role="status"
                                                    >
                                                        <AlertCircle className="h-4 w-4 shrink-0" />
                                                        <span>
                                                            Please contact your
                                                            Super Admin to reset
                                                            your password.
                                                        </span>
                                                    </div>
                                                )}

                                            <div className="sh-input-group">
                                                <label htmlFor="email">
                                                    Email
                                                </label>
                                                <div className="sh-input-wrapper">
                                                    <input
                                                        id="email"
                                                        type="email"
                                                        name="email"
                                                        placeholder="Enter your email"
                                                        required
                                                        autoFocus
                                                        autoComplete="email"
                                                    />
                                                </div>
                                            </div>

                                            <div className="sh-input-group">
                                                <label htmlFor="password">
                                                    Password
                                                </label>
                                                <div className="sh-input-wrapper">
                                                    <input
                                                        id="password"
                                                        type={
                                                            showPassword
                                                                ? 'text'
                                                                : 'password'
                                                        }
                                                        name="password"
                                                        placeholder="Enter your password"
                                                        required
                                                        autoComplete="current-password"
                                                    />
                                                    <button
                                                        type="button"
                                                        className="sh-toggle-password"
                                                        onClick={() =>
                                                            setShowPassword(
                                                                (prev) => !prev,
                                                            )
                                                        }
                                                        aria-label="Show or hide password"
                                                    >
                                                        {showPassword ? (
                                                            <EyeOff className="h-5 w-5" />
                                                        ) : (
                                                            <Eye className="h-5 w-5" />
                                                        )}
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="sh-form-options">
                                                <label className="sh-checkbox-wrapper">
                                                    <input
                                                        type="checkbox"
                                                        id="remember"
                                                        name="remember"
                                                    />
                                                    <span>Remember me</span>
                                                </label>

                                                {canResetPassword ? (
                                                    <Link
                                                        href={request()}
                                                        className="sh-forgot-link"
                                                    >
                                                        Forgot password?
                                                    </Link>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        className="sh-forgot-link"
                                                        onClick={() =>
                                                            setForgotNotice(
                                                                true,
                                                            )
                                                        }
                                                    >
                                                        Forgot password?
                                                    </button>
                                                )}
                                            </div>

                                            <button
                                                type="submit"
                                                className="sh-login-btn"
                                                disabled={processing}
                                                data-test="login-button"
                                            >
                                                {processing && <Spinner />}
                                                <span>Log in</span>
                                            </button>
                                        </>
                                    );
                                }}
                            </Form>
                        </div>

                        <div className="sh-panel-bottom-meta">
                            <span>
                                Office of the City Veterinarian · Digos City
                            </span>
                            <span>LTO No. SH 646 &quot;AA&quot;</span>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
