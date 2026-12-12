import Image from "next/image"
import Link from "next/link"
import { Clock3, Mail, MapPin, Phone } from "lucide-react"

const exploreLinks = [
    { label: "Home", href: "/" },
    { label: "Browse Menu", href: "/menu" },
    { label: "Dashboard", href: "/dashboard" },
]

const accountLinks = [
    { label: "Sign In", href: "/sign-in" },
    { label: "Create Account", href: "/sign-up" },
    { label: "Become a Vendor", href: "/sign-up" },
]

const contactItems = [
    {
        icon: MapPin,
        label: "42 Slice Street, Dhanmondi, Dhaka 1209",
    },
    {
        icon: Phone,
        label: "+880 1700 000000",
        href: "tel:+8801700000000",
    },
    {
        icon: Mail,
        label: "hello@pizzahub.com",
        href: "mailto:hello@pizzahub.com",
    },
    {
        icon: Clock3,
        label: "Open daily, 10:00 AM – 11:00 PM",
    },
]

const socialLinks = [
    {
        label: "Facebook",
        href: "https://facebook.com",
        path: "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z",
    },
    {
        label: "Instagram",
        href: "https://instagram.com",
        path: "M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227a3.81 3.81 0 0 1-.899 1.382 3.744 3.744 0 0 1-1.38.896c-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421a3.716 3.716 0 0 1-1.379-.899 3.644 3.644 0 0 1-.9-1.38c-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 1 0 0-12.324zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405a1.441 1.441 0 0 1-2.88 0 1.44 1.44 0 0 1 2.88 0z",
    },
    {
        label: "X",
        href: "https://x.com",
        path: "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z",
    },
    {
        label: "YouTube",
        href: "https://youtube.com",
        path: "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
    },
]

const Footer = () => {
    return (
        <footer className="border-t border-white/10 bg-[#191210] text-[#f6e9dc]">
            <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
                    {/* Brand */}
                    <div>
                        <Link href="/" aria-label="PizzaHub — Home" className="inline-flex">
                            <Image
                                src="/PizzaHub Orbit Slice Logo.png"
                                alt="PizzaHub"
                                width={2172}
                                height={724}
                                className="h-auto w-40 hue-rotate-180 invert"
                            />
                        </Link>

                        <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#c9b7a6]">
                            Hand-stretched dough, fresh toppings and hot delivery. PizzaHub
                            connects you with the best local pizza vendors in your city.
                        </p>

                        <ul className="mt-5 flex items-center gap-2">
                            {socialLinks.map((social) => (
                                <li key={social.label}>
                                    <a
                                        href={social.href}
                                        target="_blank"
                                        rel="noreferrer"
                                        aria-label={social.label}
                                        className="flex size-9 items-center justify-center rounded-full bg-white/5 text-[#f6e9dc] transition-colors hover:bg-[#e8452c] hover:text-white"
                                    >
                                        <svg
                                            viewBox="0 0 24 24"
                                            aria-hidden="true"
                                            fill="currentColor"
                                            className="size-4"
                                        >
                                            <path d={social.path} />
                                        </svg>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Explore links */}
                    <div>
                        <h2 className="text-sm font-semibold tracking-[0.14em] uppercase">
                            Explore
                        </h2>
                        <ul className="mt-4 space-y-2.5 text-sm">
                            {exploreLinks.map((link) => (
                                <li key={link.label}>
                                    <Link
                                        href={link.href}
                                        className="text-[#c9b7a6] transition-colors hover:text-white"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Account links */}
                    <div>
                        <h2 className="text-sm font-semibold tracking-[0.14em] uppercase">
                            Account
                        </h2>
                        <ul className="mt-4 space-y-2.5 text-sm">
                            {accountLinks.map((link) => (
                                <li key={link.label}>
                                    <Link
                                        href={link.href}
                                        className="text-[#c9b7a6] transition-colors hover:text-white"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h2 className="text-sm font-semibold tracking-[0.14em] uppercase">
                            Contact
                        </h2>
                        <ul className="mt-4 space-y-3 text-sm">
                            {contactItems.map((item) => {
                                const Icon = item.icon

                                return (
                                    <li key={item.label} className="flex items-start gap-2.5">
                                        <Icon className="mt-0.5 size-4 shrink-0 text-[#e8452c]" />
                                        {item.href ? (
                                            <a
                                                href={item.href}
                                                className="text-[#c9b7a6] transition-colors hover:text-white"
                                            >
                                                {item.label}
                                            </a>
                                        ) : (
                                            <span className="text-[#c9b7a6]">{item.label}</span>
                                        )}
                                    </li>
                                )
                            })}
                        </ul>
                    </div>
                </div>

                {/* Copyright */}
                <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-[#c9b7a6] sm:flex-row sm:items-center sm:justify-between">
                    <p>© {new Date().getFullYear()} PizzaHub. All rights reserved.</p>
                    <p>Fresh pizza, delivered hot. 🍕</p>
                </div>
            </div>
        </footer>
    )
}

export default Footer
