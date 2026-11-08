import Demo from "@/components/Demo"
import Hero from "@/components/Hero"
import CodeBlock from "@/components/CodeBlock"
import toolPackage from "../../../package.json"
import sitePackage from "../../package.json"
import SiteFooter from "../components/SiteFooter"
import PortsSection from "../components/PortsSection"

export default function Home() {
	return (
		<main className="flex flex-col items-center px-6 py-20 gap-24">

			{/* Hero */}
			<Hero
				eyebrow="an experiment in paragraph texture"
				title={[{ text: "Explore colour," }, { text: "line by line.", italic: true, subtle: true }]}
				install="@overpunch/steadygray"
				github="https://github.com/over-punch/SteadyGray"
				tech={["TypeScript", "Canvas pixel sampling", "React + Vanilla JS"]}
			>
				<p className="text-base leading-relaxed max-w-lg">
					Compositors call it colour — the aggregate grey of a text block. steadyGray estimates each line’s raster density off-screen and applies bounded spacing changes toward a shared target. The result depends on the text, font and settings; reading benefit has not been evaluated.
				</p>
			</Hero>

			{/* Demo */}
			<section className="w-full max-w-2xl lg:max-w-5xl flex flex-col gap-4">
				<h2 className="text-xs uppercase tracking-[0.18em] font-medium text-muted">Live demo</h2>
				<div className="rounded-xl -mx-4 px-4 sm:-mx-8 sm:px-8 py-8" style={{ background: "var(--panel)", overflow: 'visible' }}>
					<Demo />
				</div>
			</section>

			{/* Explanation */}
			<section className="w-full max-w-2xl lg:max-w-5xl flex flex-col gap-6">
				<h2 className="text-xs uppercase tracking-[0.18em] font-medium text-muted">How it works</h2>
				<div className="prose-grid grid grid-cols-1 sm:grid-cols-2 gap-12 text-sm leading-relaxed">
					<div className="flex flex-col gap-3">
						<p className="font-semibold text-foreground text-base">Canvas pixel sampling</p>
						<p>Each detected line is redrawn on an off-screen Canvas using its computed font style, weight, size and family. A fixed pixel threshold gives a raster-density estimate over the text’s own width and line height. This redraw is not a measurement of the final screen output; inline styling and variable-font settings can differ.</p>
					</div>
					<div className="flex flex-col gap-3">
						<p className="font-semibold text-foreground text-base">Per-line spacing correction</p>
						<p>The average estimate across all lines, including the final line, becomes the target. Each line gets a bounded correction proportional to its deviation from that target. The React wrapper re-runs on resize and after fonts load. Each run is one pass; it does not verify that the corrected output reaches the target.</p>
					</div>
				</div>
			</section>

			<section className="w-full max-w-2xl lg:max-w-5xl text-sm leading-relaxed">
				<h2 className="font-semibold mb-3">Start with native wrapping</h2>
				<p>For rag, short last lines and hyphenation, try <code>text-wrap: pretty</code> and <code>hyphens: auto</code> with the correct language first. Browser behavior varies. Use steadyGray when you specifically want to explore per-line correction and accept its spacing and width tradeoffs.</p>
			</section>

			{/* Usage */}
			<section className="w-full max-w-2xl lg:max-w-5xl flex flex-col gap-6">
				<div className="flex items-baseline gap-4">
					<h2 className="text-xs uppercase tracking-[0.18em] font-medium text-muted">Usage</h2>
				</div>
				<div className="flex flex-col gap-8 text-sm">
					<div className="flex flex-col gap-3">
						<p className="text-muted">Drop-in component</p>
						<CodeBlock code={`import { GrayValueText } from '@overpunch/steadygray'

<GrayValueText maxAdjustment={0.05} calibrationFactor={2}>
  Your paragraph text here...
</GrayValueText>`} />
					</div>
					<div className="flex flex-col gap-3">
						<p className="text-muted">Hook</p>
						<CodeBlock code={`import { useGrayValue } from '@overpunch/steadygray'

const ref = useGrayValue({ maxAdjustment: 0.05, calibrationFactor: 2 })
<p ref={ref}>{children}</p>`} />
					</div>
					<div className="flex flex-col gap-3">
						<p className="text-muted">Vanilla JS</p>
						<CodeBlock code={`import { applyGrayValue, removeGrayValue, getCleanHTML } from '@overpunch/steadygray'

const el = document.querySelector('p')
// Call getCleanHTML BEFORE the first applyGrayValue — it strips injected spans,
// so calling it on the clean element captures the true original markup.
const original = getCleanHTML(el)
applyGrayValue(el, original, { maxAdjustment: 0.05, calibrationFactor: 2 })

// Later — restore original:
removeGrayValue(el, original)`} />
					</div>
					<div className="flex flex-col gap-3">
						<p className="text-muted">Options</p>
						<table className="w-full text-xs" aria-label="steadyGray API options">
							<caption className="sr-only">steadyGray API options reference</caption>
							<thead><tr className="text-subtle text-left"><th className="pb-2 pr-6 font-normal">Option</th><th className="pb-2 pr-6 font-normal">Default</th><th className="pb-2 font-normal">Description</th></tr></thead>
							<tbody className="text-muted zebra">
								<tr className="hover:bg-foreground/5 transition-colors"><td className="py-2 pr-6 font-mono">targetDensity</td><td className="py-2 pr-6">&apos;auto&apos;</td><td className="py-2">Target density ratio (0–1). &apos;auto&apos; uses the average of all lines.</td></tr>
								<tr className="hover:bg-foreground/5 transition-colors"><td className="py-2 pr-6 font-mono">densityMode</td><td className="py-2 pr-6">&apos;canvas&apos;</td><td className="py-2">&apos;canvas&apos; renders each line off-screen and counts ink pixels. &apos;glyph-path&apos; uses opentype.js for an outline-area estimate from a supplied font file. It requires opentype.js and a CORS-accessible font URL and does not measure final screen pixels. Falls back to &apos;canvas&apos; while the optional dependency or font is unavailable.</td></tr>
								<tr className="hover:bg-foreground/5 transition-colors"><td className="py-2 pr-6 font-mono">fontUrl</td><td className="py-2 pr-6">—</td><td className="py-2">URL of the font file for glyph-path measurement. Required when densityMode is &apos;glyph-path&apos;. Must be same-origin or CORS-enabled.</td></tr>
								<tr className="hover:bg-foreground/5 transition-colors"><td className="py-2 pr-6 font-mono">method</td><td className="py-2 pr-6">&apos;letter-spacing&apos;</td><td className="py-2">CSS property to adjust per line: &apos;letter-spacing&apos;, &apos;word-spacing&apos;, &apos;font-weight&apos;, or &apos;font-width&apos;.</td></tr>
								<tr className="hover:bg-foreground/5 transition-colors"><td className="py-2 pr-6 font-mono">maxAdjustment</td><td className="py-2 pr-6">0.05</td><td className="py-2">Max correction magnitude: 0.05 em for letter/word-spacing; method-specific defaults are 100 weight units or 30 wdth units.</td></tr>
								<tr className="hover:bg-foreground/5 transition-colors"><td className="py-2 pr-6 font-mono">tolerance</td><td className="py-2 pr-6">0.01</td><td className="py-2">Minimum calibrated adjustment to apply. At calibrationFactor 2, tolerance 0.01 skips density deviations below 0.005.</td></tr>
								<tr className="hover:bg-foreground/5 transition-colors"><td className="py-2 pr-6 font-mono">calibrationFactor</td><td className="py-2 pr-6">2.0</td><td className="py-2">Correction strength per density-unit difference. Axis methods also apply a 1000× unit scale. This is a controller coefficient, not physiological or display calibration.</td></tr>
								<tr className="hover:bg-foreground/5 transition-colors"><td className="py-2 pr-6 font-mono">lineDetection</td><td className="py-2 pr-6">&apos;bcr&apos;</td><td className="py-2">&apos;bcr&apos; reads actual browser layout — ground truth, works with any font and inline HTML. &apos;canvas&apos; uses <a href="https://github.com/chenglou/pretext" className="underline opacity-70">@chenglou/pretext</a> for arithmetic line breaking with no forced reflow on resize. Install pretext separately. Note: avoid &apos;canvas&apos; with <code className="font-mono text-xs opacity-90">system-ui</code> — canvas resolves system fonts differently on macOS and will produce incorrect line breaks.</td></tr>
								<tr className="hover:bg-foreground/5 transition-colors"><td className="py-2 pr-6 font-mono">linePreservation</td><td className="py-2 pr-6">&apos;none&apos;</td><td className="py-2">&apos;none&apos; — line widths vary with the correction. &apos;scale&apos; — scales each corrected line back to its width before the correction, so the column edge doesn&apos;t move.</td></tr>
								<tr className="hover:bg-foreground/5 transition-colors"><td className="py-2 pr-6 font-mono">mode</td><td className="py-2 pr-6">&apos;equalize&apos;</td><td className="py-2">&apos;equalize&apos; targets a shared estimated density. &apos;readability&apos; uses experimental word-length or syllable-weighted targets; reading benefit has not been evaluated.</td></tr>
								<tr className="hover:bg-foreground/5 transition-colors"><td className="py-2 pr-6 font-mono">complexity</td><td className="py-2 pr-6">&apos;word-length&apos;</td><td className="py-2">Complexity metric used in readability mode: &apos;word-length&apos; (avg chars/word, no deps), &apos;syllable&apos; (requires npm install syllable), or &apos;pos&apos; (reserved; currently falls back to &apos;word-length&apos;).</td></tr>
								<tr className="hover:bg-foreground/5 transition-colors"><td className="py-2 pr-6 font-mono">strength</td><td className="py-2 pr-6">0.5</td><td className="py-2">How aggressively to weight complex lines in readability mode. Range 0–1. At 0: same as equalize mode.</td></tr>
								<tr className="hover:bg-foreground/5 transition-colors"><td className="py-2 pr-6 font-mono">active</td><td className="py-2 pr-6">true</td><td className="py-2">Set false to skip the correction entirely and restore the element to its original HTML.</td></tr>
							</tbody>
						</table>
					</div>
				<div className="flex flex-col gap-3">
					<p className="text-muted">Additional exports</p>
					<CodeBlock code={`import { measureLineDensity, GRAY_VALUE_CLASSES } from '@overpunch/steadygray'

// Estimate a plain line off-screen (not the corrected DOM output):
const canvas = document.createElement('canvas')
const density = measureLineDensity('Sample text', '400 18px Georgia', 28, canvas)

// CSS class names injected into the DOM — useful for custom styling or selectors:
// GRAY_VALUE_CLASSES.word   → 'gv-word'  (per-word span)
// GRAY_VALUE_CLASSES.line   → 'gv-line'  (per-line wrapper span)
// GRAY_VALUE_CLASSES.probe  → 'gv-probe' (measurement probe span)
console.log(GRAY_VALUE_CLASSES)`} />
				</div>
				<div className="flex flex-col gap-3">
					<p className="text-muted">Accessibility &amp; display compatibility</p>
					<p className="text-sm leading-relaxed">
						If the browser reports <code className="font-mono text-xs opacity-90">(update: slow)</code> through <code className="font-mono text-xs opacity-90">matchMedia</code>, steadyGray restores the original markup and skips measurement and correction. Media-query support varies; this is not device identification or a validated display-specific benefit.
					</p>
				</div>
				</div>
			</section>

			<PortsSection
				npm="@overpunch/steadygray"
				bundle="steadygray"
				attr="data-steadygray"
				framerComponent="SteadyGray"
				repo="over-punch/SteadyGray"
			/>

			<SiteFooter current="steadyGray" npmVersion={toolPackage.version} siteVersion={sitePackage.version} />

		</main>
	)
}
