import type { Metadata } from "next"
import "./globals.css"
import localFont from "next/font/local"
import SiteHeader from "../components/SiteHeader"

// Use locally bundled Inter 300 to avoid Google Fonts CDN round-trip and eliminate layout shift
const inter = localFont({ src: "../../public/fonts/inter-300.woff", variable: "--font-sans", weight: "300" })

export const metadata: Metadata = {
	title: "steadyGray — A paragraph-texture experiment | Type Tools",
	icons: { icon: "/icon.svg", shortcut: "/icon.svg", apple: "/icon.svg" },
	description: "Explore paragraph texture with off-screen raster-density estimates and bounded per-line spacing corrections. Results depend on text, font and settings; reading benefit has not been evaluated.",
	keywords: ["steadygray", "gray value", "optical density", "paragraph color", "letter spacing", "typography", "canvas pixel sampling", "typesetting", "paragraph texture", "TypeScript", "npm", "react"],
	openGraph: {
		title: "steadyGray — A paragraph-texture experiment",
		description: "An aesthetic experiment using off-screen raster-density estimates and bounded per-line corrections. Reading benefit has not been evaluated.",
		url: "https://steadygray.com",
		siteName: "steadyGray",
		type: "website",
		images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "steadyGray — A paragraph-texture experiment" }],
	},
	twitter: {
		card: "summary_large_image",
		title: "steadyGray — A paragraph-texture experiment",
		description: "An aesthetic experiment using off-screen raster-density estimates and bounded per-line corrections. Reading benefit has not been evaluated.",
		site: "@liiift_studio",
		creator: "@liiift_studio",
	},
	metadataBase: new URL("https://steadygray.com"),
	alternates: { canonical: "https://steadygray.com" },
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
	return (
		<html lang="en" className={`h-full antialiased ${inter.variable}`}>
			<body className="min-h-full flex flex-col">
				<SiteHeader current="steadyGray" githubUrl="https://github.com/over-punch/SteadyGray" />{children}</body>
		</html>
	)
}
